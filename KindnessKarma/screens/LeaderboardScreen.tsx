import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import FadeInView from '../components/FadeInView';
import { useAuth } from '../context/AuthContext';
import { useKarma } from '../context/KarmaContext';
import { supabase } from '../utils/supabase';
import { borderRadius, colors, spacing, typography } from '../utils/theme';
import type { LoggedKindnessActivity } from './LogKindnessScreen';

const LOGGED_ACTIVITIES_KEY = '@kindnesskarma:logged_activities';

type LeaderboardPeriod = 'daily' | 'weekly' | 'monthly';

interface LeaderboardEntry {
  id: string;
  username: string;
  points: number;
  isCurrentUser?: boolean;
}

interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
}

const COMMUNITY_LEADERBOARD_SEED: Record<
  LeaderboardPeriod,
  LeaderboardEntry[]
> = {
  daily: [
    { id: 'lb-d-1', username: 'Maya', points: 90 },
    { id: 'lb-d-2', username: 'Aarav', points: 65 },
    { id: 'lb-d-3', username: 'Sofia', points: 40 },
    { id: 'lb-d-4', username: 'Liam', points: 25 },
  ],
  weekly: [
    { id: 'lb-w-1', username: 'Noah', points: 340 },
    { id: 'lb-w-2', username: 'Maya', points: 290 },
    { id: 'lb-w-3', username: 'Priya', points: 240 },
    { id: 'lb-w-4', username: 'Aarav', points: 185 },
  ],
  monthly: [
    { id: 'lb-m-1', username: 'Noah', points: 1280 },
    { id: 'lb-m-2', username: 'Priya', points: 1120 },
    { id: 'lb-m-3', username: 'Maya', points: 960 },
    { id: 'lb-m-4', username: 'Liam', points: 740 },
  ],
};

export interface LeaderboardScreenProps {
  onBack?: () => void;
}

export default function LeaderboardScreen({ onBack }: LeaderboardScreenProps) {
  const { user } = useAuth();
  const { karmaPoints, currentStreak } = useKarma();
  const [period, setPeriod] = useState<LeaderboardPeriod>('daily');
  const [activities, setActivities] = useState<LoggedKindnessActivity[]>([]);

  useEffect(() => {
    let isMounted = true;
    const storageKey = `${LOGGED_ACTIVITIES_KEY}:${user?.id ?? 'guest'}`;

    const loadActivities = async () => {
      try {
        if (supabase && user?.id) {
          const { data, error } = await supabase
            .from('kindness_activities')
            .select('id, title, description, category, activity_date, created_at')
            .eq('user_id', user.id);

          if (!error && data && isMounted) {
            setActivities(
              data.map((row) => ({
                id: String(row.id),
                title: row.title,
                description: row.description,
                category: row.category,
                date: row.activity_date,
                createdAt: row.created_at,
              }))
            );
            return;
          }
        }

        const raw = await AsyncStorage.getItem(storageKey);
        if (!raw || !isMounted) return;
        const parsed = JSON.parse(raw) as LoggedKindnessActivity[];
        if (Array.isArray(parsed)) {
          setActivities(parsed);
        }
      } catch {
        // Ignore storage read errors
      }
    };

    loadActivities();

    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  const rankedEntries = useMemo(() => {
    const currentUserEntry: LeaderboardEntry = {
      id: `user-${user?.id ?? 'guest'}`,
      username: user?.name?.trim() || 'You',
      points: karmaPoints,
      isCurrentUser: true,
    };

    return [...COMMUNITY_LEADERBOARD_SEED[period], currentUserEntry].sort(
      (a, b) => b.points - a.points
    );
  }, [karmaPoints, period, user?.id, user?.name]);

  const badges = useMemo<AchievementBadge[]>(() => {
    const helpingCount = activities.filter(
      (item) => item.category === 'Helping Others'
    ).length;
    const natureCount = activities.filter(
      (item) => item.category === 'Nature'
    ).length;

    return [
      {
        id: 'first-kindness',
        title: 'First Kindness Act',
        description: 'Log your first kindness activity',
        unlocked: activities.length >= 1,
      },
      {
        id: 'helping-hero',
        title: 'Helping Hero',
        description: 'Complete 3 Helping Others activities',
        unlocked: helpingCount >= 3,
      },
      {
        id: 'nature-saver',
        title: 'Nature Saver',
        description: 'Complete 3 Nature activities',
        unlocked: natureCount >= 3,
      },
      {
        id: 'seven-day-streak',
        title: '7-Day Streak',
        description: 'Maintain a 7-day kindness streak',
        unlocked: currentStreak >= 7,
      },
    ];
  }, [activities, currentStreak]);

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {onBack && (
            <Pressable
              onPress={onBack}
              style={styles.backButton}
              accessibilityRole="button"
              accessibilityLabel="Back to Home"
              testID="leaderboard-back-button"
            >
              <Text style={styles.backText}>← Back</Text>
            </Pressable>
          )}

          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              Karma Leaderboard
            </Text>
            <Text style={styles.subtitle}>
              See top kindness contributors and your achievement badges
            </Text>
          </View>

          <View style={styles.periodTabs} testID="leaderboard-period-tabs">
            {(['daily', 'weekly', 'monthly'] as const).map((tab) => {
              const isSelected = period === tab;
              return (
                <Pressable
                  key={tab}
                  onPress={() => setPeriod(tab)}
                  style={[
                    styles.periodTab,
                    isSelected && styles.periodTabSelected,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  testID={`leaderboard-tab-${tab}`}
                >
                  <Text
                    style={[
                      styles.periodTabText,
                      isSelected && styles.periodTabTextSelected,
                    ]}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <FadeInView>
            <View style={styles.leaderboardCard}>
            {rankedEntries.map((entry, index) => (
              <View
                key={entry.id}
                style={[
                  styles.rankRow,
                  entry.isCurrentUser && styles.rankRowCurrentUser,
                ]}
                testID={`leaderboard-row-${entry.id}`}
              >
                <View style={styles.rankLeft}>
                  <Text style={styles.rankNumber}>#{index + 1}</Text>
                  <Text style={styles.rankName}>
                    {entry.username}
                    {entry.isCurrentUser ? ' (You)' : ''}
                  </Text>
                </View>
                <Text style={styles.rankPoints}>{entry.points} pts</Text>
              </View>
            ))}
          </View>
          </FadeInView>

          <View style={styles.badgesSection}>
            <Text style={styles.sectionTitle}>Achievement Badges</Text>
            <View style={styles.badgesGrid}>
              {badges.map((badge) => (
                <View
                  key={badge.id}
                  style={[
                    styles.badgeCard,
                    badge.unlocked
                      ? styles.badgeCardUnlocked
                      : styles.badgeCardLocked,
                  ]}
                  testID={`badge-${badge.id}`}
                >
                  <Text style={styles.badgeStatus}>
                    {badge.unlocked ? 'Unlocked' : 'Locked'}
                  </Text>
                  <Text style={styles.badgeTitle}>{badge.title}</Text>
                  <Text style={styles.badgeDescription}>
                    {badge.description}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const topSafePadding =
  Platform.OS === 'android'
    ? (RNStatusBar.currentHeight ?? spacing.lg)
    : spacing.xxl;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: topSafePadding + spacing.md,
    paddingBottom: spacing.xl,
  },
  container: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    gap: spacing.md,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: spacing.xs,
  },
  backText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: colors.purple,
  },
  header: {
    gap: spacing.xs,
  },
  title: {
    fontSize: typography.fontSizes.xxl,
    fontWeight: typography.fontWeights.bold,
    color: colors.text,
  },
  subtitle: {
    fontSize: typography.fontSizes.md,
    color: colors.textSecondary,
    lineHeight: typography.lineHeights.normal,
  },
  periodTabs: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: borderRadius.full,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  periodTab: {
    flex: 1,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    alignItems: 'center',
  },
  periodTabSelected: {
    backgroundColor: colors.purple,
  },
  periodTabText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
  },
  periodTabTextSelected: {
    color: colors.white,
  },
  leaderboardCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  rankRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.md,
  },
  rankRowCurrentUser: {
    backgroundColor: '#EFEAFF',
  },
  rankLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rankNumber: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.purple,
    width: 28,
  },
  rankName: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: colors.text,
  },
  rankPoints: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.green,
  },
  badgesSection: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.text,
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  badgeCard: {
    width: '48%',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    gap: 4,
  },
  badgeCardUnlocked: {
    backgroundColor: colors.white,
    borderColor: colors.purple,
  },
  badgeCardLocked: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    opacity: 0.65,
  },
  badgeStatus: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.bold,
    color: colors.purple,
  },
  badgeTitle: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.text,
  },
  badgeDescription: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    lineHeight: typography.lineHeights.normal,
  },
});
