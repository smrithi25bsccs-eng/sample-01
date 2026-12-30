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

const KARMA_STORAGE_KEY = '@kindnesskarma:karma';
export const DEFAULT_ACTIVITY_POINTS = 20;

interface StoredKarmaState {
  karmaPoints: number;
  completedDate: string;
  completedChallengeIds: string[];
  rewardedActivityIds: string[];
}

interface KarmaContextValue {
  karmaPoints: number;
  isChallengeCompleted: (challengeId: string) => boolean;
  awardChallengePoints: (challengeId: string, points: number) => Promise<boolean>;
  awardActivityPoints: (activityId: string, points?: number) => Promise<boolean>;
}

function getTodayKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const KarmaContext = createContext<KarmaContextValue | undefined>(undefined);

export function KarmaProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const todayKey = useMemo(() => getTodayKey(), []);
  const storageKey = `${KARMA_STORAGE_KEY}:${user?.id ?? 'guest'}`;

  const [karmaPoints, setKarmaPoints] = useState(0);
  const [completedChallengeIds, setCompletedChallengeIds] = useState<string[]>([]);
  const [rewardedActivityIds, setRewardedActivityIds] = useState<string[]>([]);

  useEffect(() => {
    let isMounted = true;

    const loadKarma = async () => {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        if (!raw || !isMounted) {
          if (isMounted) {
            setKarmaPoints(0);
            setCompletedChallengeIds([]);
            setRewardedActivityIds([]);
          }
          return;
        }
        const parsed = JSON.parse(raw) as Partial<StoredKarmaState>;
        setKarmaPoints(typeof parsed.karmaPoints === 'number' ? parsed.karmaPoints : 0);
        setCompletedChallengeIds(
          parsed.completedDate === todayKey && Array.isArray(parsed.completedChallengeIds)
            ? parsed.completedChallengeIds
            : []
        );
        setRewardedActivityIds(
          Array.isArray(parsed.rewardedActivityIds) ? parsed.rewardedActivityIds : []
        );
      } catch {
        // Ignore storage read errors
      }
    };

    loadKarma();

    return () => {
      isMounted = false;
    };
  }, [storageKey, todayKey]);

  const persistState = useCallback(
    async (next: StoredKarmaState) => {
      try {
        await AsyncStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Keep optimistic state if persistence fails
      }
    },
    [storageKey]
  );

  const isChallengeCompleted = useCallback(
    (challengeId: string) => completedChallengeIds.includes(challengeId),
    [completedChallengeIds]
  );

  const awardChallengePoints = useCallback(
    async (challengeId: string, points: number): Promise<boolean> => {
      if (!challengeId || points <= 0) return false;
      if (completedChallengeIds.includes(challengeId)) {
        return false;
      }

      const nextPoints = karmaPoints + points;
      const nextChallengeIds = [...completedChallengeIds, challengeId];
      setKarmaPoints(nextPoints);
      setCompletedChallengeIds(nextChallengeIds);

      await persistState({
        karmaPoints: nextPoints,
        completedDate: todayKey,
        completedChallengeIds: nextChallengeIds,
        rewardedActivityIds,
      });

      return true;
    },
    [
      completedChallengeIds,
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
      setKarmaPoints(nextPoints);
      setRewardedActivityIds(nextActivityIds);

      await persistState({
        karmaPoints: nextPoints,
        completedDate: todayKey,
        completedChallengeIds,
        rewardedActivityIds: nextActivityIds,
      });

      return true;
    },
    [
      completedChallengeIds,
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
        isChallengeCompleted,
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
