import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  type ImageStyle,
  Platform,
  Pressable,
  ScrollView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import {
  CHALLENGE_CATEGORIES,
  type ChallengeCategory,
  KINDNESS_CHALLENGES,
} from '../utils/challenges';
import { borderRadius, colors, spacing, typography } from '../utils/theme';

const KARMA_PROGRESS_KEY = '@kindnesskarma:progress';
const challengeIllustration = require('../assets/welcome-illustration.png');

interface DailyQuote {
  text: string;
  author: string;
}

const DAILY_QUOTES: DailyQuote[] = [
  {
    text: 'No act of kindness, no matter how small, is ever wasted.',
    author: 'Aesop',
  },
  {
    text: 'Kindness is a language which the deaf can hear and the blind can see.',
    author: 'Mark Twain',
  },
  {
    text: 'Carry out a random act of kindness, with no expectation of reward.',
    author: 'Princess Diana',
  },
  {
    text: 'A single act of kindness throws out roots in all directions.',
    author: 'Amelia Earhart',
  },
  {
    text: 'Be the reason someone smiles today.',
    author: 'KindnessKarma',
  },
];

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getTodayKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getDayIndex(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export interface HomeScreenProps {
  onLogKindness?: () => void;
}

export default function HomeScreen({ onLogKindness }: HomeScreenProps) {
  const { user, logout } = useAuth();
  const [karmaPoints, setKarmaPoints] = useState(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<
    ChallengeCategory | 'All'
  >('All');

  const todayKey = useMemo(() => getTodayKey(), []);
  const dayIndex = useMemo(() => getDayIndex(), []);
  const dailyQuote = DAILY_QUOTES[dayIndex % DAILY_QUOTES.length];
  const filteredChallenges = useMemo(() => {
    if (selectedCategory === 'All') return KINDNESS_CHALLENGES;
    return KINDNESS_CHALLENGES.filter((c) => c.category === selectedCategory);
  }, [selectedCategory]);
  const todaysChallenge =
    filteredChallenges[dayIndex % filteredChallenges.length];
  const isCompleted = completedIds.includes(todaysChallenge.id);
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Friend';

  useEffect(() => {
    let isMounted = true;
    const storageKey = `${KARMA_PROGRESS_KEY}:${user?.id ?? 'guest'}`;

    const loadProgress = async () => {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        if (!raw || !isMounted) return;
        const parsed = JSON.parse(raw) as {
          karmaPoints?: number;
          completedDate?: string;
          completedIds?: string[];
        };
        if (typeof parsed.karmaPoints === 'number') {
          setKarmaPoints(parsed.karmaPoints);
        }
        if (parsed.completedDate === todayKey && Array.isArray(parsed.completedIds)) {
          setCompletedIds(parsed.completedIds);
        } else {
          setCompletedIds([]);
        }
      } catch {
        // Ignore storage read errors and start with default progress
      }
    };

    loadProgress();

    return () => {
      isMounted = false;
    };
  }, [todayKey, user?.id]);

  const handleCompleteChallenge = async () => {
    if (completedIds.includes(todaysChallenge.id)) {
      Alert.alert(
        'Already Completed',
        'You have already completed this challenge today!'
      );
      return;
    }

    const updatedPoints = karmaPoints + todaysChallenge.karmaPoints;
    const updatedCompletedIds = [...completedIds, todaysChallenge.id];
    setKarmaPoints(updatedPoints);
    setCompletedIds(updatedCompletedIds);

    const storageKey = `${KARMA_PROGRESS_KEY}:${user?.id ?? 'guest'}`;
    try {
      await AsyncStorage.setItem(
        storageKey,
        JSON.stringify({
          karmaPoints: updatedPoints,
          completedDate: todayKey,
          completedIds: updatedCompletedIds,
        })
      );
    } catch {
      // Keep optimistic UI state if persistence fails
    }

    Alert.alert(
      'Challenge Completed!',
      `You earned +${todaysChallenge.karmaPoints} Karma Points for "${todaysChallenge.title}".`
    );
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <View style={styles.brandPill}>
            <Text style={styles.brandPillText}>KindnessKarma</Text>
          </View>

          <View style={styles.topBarActions}>
            {onLogKindness && (
              <Pressable
                onPress={onLogKindness}
                style={({ pressed }) => [
                  styles.logChip,
                  pressed && styles.logoutChipPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Log Kindness"
                testID="log-kindness-button"
              >
                <Text style={styles.logChipText}>+ Log Kindness</Text>
              </Pressable>
            )}

            <Pressable
              onPress={handleLogout}
              disabled={isLoggingOut}
              style={({ pressed }) => [
                styles.logoutChip,
                pressed && styles.logoutChipPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Logout"
              testID="logout-button"
            >
              <Text style={styles.logoutChipText}>
                {isLoggingOut ? 'Signing out...' : 'Logout'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.greetingSection}>
          <Text style={styles.greetingTitle} accessibilityRole="header">
            {getTimeGreeting()}, {firstName}!
          </Text>
          <Text style={styles.greetingSubtitle}>
            Ready for a small act of kindness today?
          </Text>
        </View>

        <View style={styles.karmaCard} testID="karma-points-card">
          <View style={styles.karmaHeader}>
            <Text style={styles.karmaLabel}>Your Karma Points</Text>
            <View style={styles.karmaBadge}>
              <Text style={styles.karmaBadgeText}>★ Impact</Text>
            </View>
          </View>
          <Text style={styles.karmaValue} testID="karma-points-value">
            {karmaPoints}
          </Text>
          <Text style={styles.karmaCaption}>
            Earn points by completing daily kindness challenges
          </Text>
        </View>

        <View style={styles.quoteCard} testID="daily-quote-card">
          <Text style={styles.sectionEyebrow}>DAILY KINDNESS QUOTE</Text>
          <Text style={styles.quoteText}>&ldquo;{dailyQuote.text}&rdquo;</Text>
          <Text style={styles.quoteAuthor}>— {dailyQuote.author}</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
          testID="category-filter-row"
        >
          {(['All', ...CHALLENGE_CATEGORIES] as const).map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <Pressable
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={[
                  styles.filterChip,
                  isSelected && styles.filterChipSelected,
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                testID={`category-filter-${category}`}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    isSelected && styles.filterChipTextSelected,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.challengeCard} testID="todays-challenge-card">
          <View style={styles.challengeHeader}>
            <Text style={styles.sectionEyebrow}>TODAY&apos;S CHALLENGE</Text>
            <View
              style={[
                styles.statusBadge,
                isCompleted ? styles.statusCompleted : styles.statusPending,
              ]}
              testID="completion-status-badge"
            >
              <Text
                style={[
                  styles.statusText,
                  isCompleted
                    ? styles.statusTextCompleted
                    : styles.statusTextPending,
                ]}
              >
                {isCompleted ? 'Completed' : 'Pending'}
              </Text>
            </View>
          </View>

          <View style={styles.challengeIllustrationWrapper}>
            <Image
              source={challengeIllustration}
              style={challengeIllustrationStyle}
              resizeMode="contain"
              accessibilityLabel="Daily kindness challenge illustration"
            />
          </View>

          <Text style={styles.challengeTitle}>{todaysChallenge.title}</Text>
          <Text style={styles.challengeDescription}>
            {todaysChallenge.description}
          </Text>

          <View style={styles.metaRow}>
            <Text style={styles.metaTag}>{todaysChallenge.category}</Text>
            <Text style={styles.metaTag}>{todaysChallenge.difficulty}</Text>
          </View>

          <View style={styles.challengeFooter}>
            <View style={styles.pointsPill}>
              <Text style={styles.pointsPillText}>
                +{todaysChallenge.karmaPoints} Karma Pts
              </Text>
            </View>

            <Pressable
              onPress={handleCompleteChallenge}
              disabled={isCompleted}
              style={({ pressed }) => [
                styles.completeButton,
                isCompleted && styles.completeButtonDone,
                pressed && !isCompleted && styles.completeButtonPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={
                isCompleted ? 'Challenge Completed' : 'Complete Challenge'
              }
              testID="complete-challenge-button"
            >
              <Text style={styles.completeButtonText}>
                {isCompleted ? 'Challenge Completed ✓' : 'Complete Challenge'}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const challengeIllustrationStyle: ImageStyle = {
  width: '100%',
  height: '100%',
};

const topSafePadding =
  Platform.OS === 'android' ? (RNStatusBar.currentHeight ?? spacing.lg) : spacing.xxl;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: topSafePadding + spacing.sm,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  logChip: {
    backgroundColor: colors.purple,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
  },
  logChipText: {
    color: colors.white,
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
  },
  brandPill: {
    backgroundColor: '#EFEAFF',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
  },
  brandPillText: {
    color: colors.purple,
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.bold,
  },
  logoutChip: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
  },
  logoutChipPressed: {
    opacity: 0.75,
  },
  logoutChipText: {
    color: colors.textSecondary,
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
  },
  greetingSection: {
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  greetingTitle: {
    fontSize: typography.fontSizes.xxl,
    fontWeight: typography.fontWeights.bold,
    color: colors.text,
  },
  greetingSubtitle: {
    fontSize: typography.fontSizes.md,
    color: colors.textSecondary,
    lineHeight: typography.lineHeights.normal,
  },
  karmaCard: {
    backgroundColor: colors.purple,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    gap: spacing.xs,
    shadowColor: colors.purple,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 4,
  },
  karmaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  karmaLabel: {
    color: colors.white,
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    opacity: 0.9,
  },
  karmaBadge: {
    backgroundColor: colors.yellow,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  karmaBadgeText: {
    color: colors.text,
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.bold,
  },
  karmaValue: {
    color: colors.white,
    fontSize: typography.fontSizes.display,
    fontWeight: typography.fontWeights.bold,
    marginTop: spacing.xs,
  },
  karmaCaption: {
    color: colors.white,
    fontSize: typography.fontSizes.xs,
    opacity: 0.85,
  },
  quoteCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderLeftColor: colors.pink,
    gap: spacing.xs,
  },
  sectionEyebrow: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.bold,
    color: colors.textSecondary,
    letterSpacing: 0.6,
  },
  quoteText: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.medium,
    color: colors.text,
    lineHeight: typography.lineHeights.relaxed,
  },
  quoteAuthor: {
    fontSize: typography.fontSizes.sm,
    color: colors.pink,
    fontWeight: typography.fontWeights.semibold,
  },
  filterRow: {
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  filterChip: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
  },
  filterChipSelected: {
    backgroundColor: colors.purple,
    borderColor: colors.purple,
  },
  filterChipText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
  },
  filterChipTextSelected: {
    color: colors.white,
  },
  challengeCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  challengeIllustrationWrapper: {
    width: '100%',
    height: 150,
    backgroundColor: '#F6F4FF',
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  statusPending: {
    backgroundColor: '#FFF4D6',
  },
  statusCompleted: {
    backgroundColor: '#DCFCE7',
  },
  statusText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.bold,
  },
  statusTextPending: {
    color: '#92400E',
  },
  statusTextCompleted: {
    color: colors.green,
  },
  challengeTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.text,
  },
  challengeDescription: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
    lineHeight: typography.lineHeights.normal,
  },
  metaRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  metaTag: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  challengeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: spacing.sm,
  },
  pointsPill: {
    backgroundColor: '#EFEAFF',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
  },
  pointsPillText: {
    color: colors.purple,
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.bold,
  },
  completeButton: {
    backgroundColor: colors.green,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: borderRadius.md,
  },
  completeButtonDone: {
    backgroundColor: colors.green,
    opacity: 0.75,
  },
  completeButtonPressed: {
    opacity: 0.9,
  },
  completeButtonText: {
    color: colors.white,
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
  },
});
