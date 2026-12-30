import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../utils/supabase';

const KARMA_STORAGE_KEY = '@kindnesskarma:karma';
export const DEFAULT_ACTIVITY_POINTS = 20;

interface StoredKarmaState {
  karmaPoints: number;
  completedDate: string;
  completedChallengeIds: string[];
  rewardedActivityIds: string[];
  currentStreak: number;
  lastActivityDate: string | null;
}

interface KarmaContextValue {
  karmaPoints: number;
  currentStreak: number;
  isSyncing: boolean;
  syncError: string | null;
  isChallengeCompleted: (challengeId: string) => boolean;
  isChallengeUnlocked: (requiredKarma: number) => boolean;
  awardChallengePoints: (challengeId: string, points: number) => Promise<boolean>;
  awardActivityPoints: (activityId: string, points?: number) => Promise<boolean>;
}

function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTodayKey(): string {
  return formatDateKey(new Date());
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return formatDateKey(d);
}

const KarmaContext = createContext<KarmaContextValue | undefined>(undefined);

export function KarmaProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const todayKey = useMemo(() => getTodayKey(), []);
  const yesterdayKey = useMemo(() => getYesterdayKey(), []);
  const storageKey = `${KARMA_STORAGE_KEY}:${user?.id ?? 'guest'}`;

  const [karmaPoints, setKarmaPoints] = useState(0);
  const [completedChallengeIds, setCompletedChallengeIds] = useState<string[]>([]);
  const [rewardedActivityIds, setRewardedActivityIds] = useState<string[]>([]);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [lastActivityDate, setLastActivityDate] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadKarma = async () => {
      setIsSyncing(true);
      setSyncError(null);
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        if (raw && isMounted) {
          const parsed = JSON.parse(raw) as Partial<StoredKarmaState>;
          setKarmaPoints(
            typeof parsed.karmaPoints === 'number' ? parsed.karmaPoints : 0
          );
          setCompletedChallengeIds(
            parsed.completedDate === todayKey &&
              Array.isArray(parsed.completedChallengeIds)
              ? parsed.completedChallengeIds
              : []
          );
          setRewardedActivityIds(
            Array.isArray(parsed.rewardedActivityIds)
              ? parsed.rewardedActivityIds
              : []
          );

          const storedLastDate =
            typeof parsed.lastActivityDate === 'string'
              ? parsed.lastActivityDate
              : null;
          const storedStreak =
            typeof parsed.currentStreak === 'number' ? parsed.currentStreak : 0;
          const isStreakActive =
            storedLastDate === todayKey || storedLastDate === yesterdayKey;

          setLastActivityDate(storedLastDate);
          setCurrentStreak(isStreakActive ? storedStreak : 0);
        } else if (isMounted) {
          setKarmaPoints(0);
          setCompletedChallengeIds([]);
          setRewardedActivityIds([]);
          setCurrentStreak(0);
          setLastActivityDate(null);
        }

        if (supabase && user?.id) {
          const { data, error } = await supabase
            .from('karma_stats')
            .select('karma_points, current_streak, last_activity_date')
            .eq('user_id', user.id)
            .maybeSingle();

          if (error) throw error;
          if (data && isMounted) {
            const remotePoints =
              typeof data.karma_points === 'number' ? data.karma_points : 0;
            const remoteLastDate =
              typeof data.last_activity_date === 'string'
                ? data.last_activity_date
                : null;
            const remoteStreak =
              typeof data.current_streak === 'number'
                ? data.current_streak
                : 0;
            const isRemoteStreakActive =
              remoteLastDate === todayKey || remoteLastDate === yesterdayKey;

            setKarmaPoints(remotePoints);
            setLastActivityDate(remoteLastDate);
            setCurrentStreak(isRemoteStreakActive ? remoteStreak : 0);
          }
        }
      } catch {
        if (isMounted) {
          setSyncError('Unable to sync karma with server. Using offline data.');
        }
      } finally {
        if (isMounted) setIsSyncing(false);
      }
    };

    loadKarma();

    return () => {
      isMounted = false;
    };
  }, [storageKey, todayKey, yesterdayKey]);

  const persistState = useCallback(
    async (next: StoredKarmaState) => {
      try {
        await AsyncStorage.setItem(storageKey, JSON.stringify(next));
        if (supabase && user?.id) {
          const { error } = await supabase.from('karma_stats').upsert({
            user_id: user.id,
            karma_points: next.karmaPoints,
            current_streak: next.currentStreak,
            last_activity_date: next.lastActivityDate,
            updated_at: new Date().toISOString(),
          });
          if (error) {
            setSyncError('Saved locally; server sync will retry later.');
          } else {
            setSyncError(null);
          }
        }
      } catch {
        setSyncError('Saved locally; server sync failed.');
      }
    },
    [storageKey, user?.id]
  );

  const computeNextStreak = useCallback((): number => {
    if (lastActivityDate === todayKey) {
      return Math.max(currentStreak, 1);
    }
    if (lastActivityDate === yesterdayKey) {
      return currentStreak + 1;
    }
    return 1;
  }, [currentStreak, lastActivityDate, todayKey, yesterdayKey]);

  const isChallengeCompleted = useCallback(
    (challengeId: string) => completedChallengeIds.includes(challengeId),
    [completedChallengeIds]
  );

  const isChallengeUnlocked = useCallback(
    (requiredKarma: number) => karmaPoints >= requiredKarma,
    [karmaPoints]
  );

  const awardChallengePoints = useCallback(
    async (challengeId: string, points: number): Promise<boolean> => {
      if (!challengeId || points <= 0) return false;
      if (completedChallengeIds.includes(challengeId)) {
        return false;
      }

      const nextPoints = karmaPoints + points;
      const nextChallengeIds = [...completedChallengeIds, challengeId];
      const nextStreak = computeNextStreak();

      setKarmaPoints(nextPoints);
      setCompletedChallengeIds(nextChallengeIds);
      setCurrentStreak(nextStreak);
      setLastActivityDate(todayKey);

      await persistState({
        karmaPoints: nextPoints,
        completedDate: todayKey,
        completedChallengeIds: nextChallengeIds,
        rewardedActivityIds,
        currentStreak: nextStreak,
        lastActivityDate: todayKey,
      });

      return true;
    },
    [
      completedChallengeIds,
      computeNextStreak,
      karmaPoints,
      persistState,
      rewardedActivityIds,
      todayKey,
    ]
  );

  const awardActivityPoints = useCallback(
    async (
      activityId: string,
      points: number = DEFAULT_ACTIVITY_POINTS
    ): Promise<boolean> => {
      if (!activityId || points <= 0) return false;
      if (rewardedActivityIds.includes(activityId)) {
        return false;
      }

      const nextPoints = karmaPoints + points;
      const nextActivityIds = [...rewardedActivityIds, activityId];
      const nextStreak = computeNextStreak();

      setKarmaPoints(nextPoints);
      setRewardedActivityIds(nextActivityIds);
      setCurrentStreak(nextStreak);
      setLastActivityDate(todayKey);

      await persistState({
        karmaPoints: nextPoints,
        completedDate: todayKey,
        completedChallengeIds,
        rewardedActivityIds: nextActivityIds,
        currentStreak: nextStreak,
        lastActivityDate: todayKey,
      });

      return true;
    },
    [
      completedChallengeIds,
      computeNextStreak,
      karmaPoints,
      persistState,
      rewardedActivityIds,
      todayKey,
    ]
  );

  return (
    <KarmaContext.Provider
      value={{
        karmaPoints,
        currentStreak,
        isSyncing,
        syncError,
        isChallengeCompleted,
        isChallengeUnlocked,
        awardChallengePoints,
        awardActivityPoints,
      }}
    >
      {children}
    </KarmaContext.Provider>
  );
}

export function useKarma(): KarmaContextValue {
  const context = useContext(KarmaContext);
  if (!context) {
    throw new Error('useKarma must be used within a KarmaProvider');
  }
  return context;
}
