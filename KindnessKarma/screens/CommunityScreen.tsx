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
import { useAuth } from '../context/AuthContext';
import { DEFAULT_ACTIVITY_POINTS } from '../context/KarmaContext';
import {
  CHALLENGE_CATEGORIES,
  type ChallengeCategory,
} from '../utils/challenges';
import { borderRadius, colors, spacing, typography } from '../utils/theme';
import type { LoggedKindnessActivity } from './LogKindnessScreen';

const LOGGED_ACTIVITIES_KEY = '@kindnesskarma:logged_activities';

export interface CommunityActivity {
  id: string;
  username: string;
  title: string;
  description: string;
  category: ChallengeCategory;
  karmaPoints: number;
}

const COMMUNITY_POSTS: CommunityActivity[] = [
  {
    id: 'comm-1',
    username: 'Aarav',
    title: 'Helped Carry Groceries',
    description:
      'Carried heavy grocery bags up two flights of stairs for an elderly neighbor.',
    category: 'Helping Others',
    karmaPoints: 25,
  },
  {
    id: 'comm-2',
    username: 'Maya',
    title: 'Neighborhood Park Cleanup',
    description:
      'Collected two bags of plastic bottles and wrappers along the morning walking trail.',
    category: 'Nature',
    karmaPoints: 30,
  },
  {
    id: 'comm-3',
    username: 'Liam',
    title: 'Thank-You Note for Bus Driver',
    description:
      'Handed a handwritten thank-you card to our regular morning bus driver.',
    category: 'Gratitude',
    karmaPoints: 15,
  },
  {
    id: 'comm-4',
    username: 'Sofia',
    title: 'Fresh Water Bowl for Strays',
    description:
      'Set out a shaded bowl of clean water outside our gate for neighborhood dogs and birds.',
    category: 'Animals',
    karmaPoints: 20,
  },
  {
    id: 'comm-5',
    username: 'Noah',
    title: 'Donated Books to Community Library',
    description:
      'Dropped off 12 gently used novels and children’s books at the local community center.',
    category: 'Community',
    karmaPoints: 40,
  },
  {
    id: 'comm-6',
    username: 'Priya',
    title: 'Surprise Coffee for a Friend',
    description:
      'Brought my friend’s favorite iced latte before her big presentation.',
    category: 'Friendship',
    karmaPoints: 20,
  },
];

export interface CommunityScreenProps {
  onBack?: () => void;
}

export default function CommunityScreen({ onBack }: CommunityScreenProps) {
  const { user } = useAuth();
  const [userActivities, setUserActivities] = useState<CommunityActivity[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<
    ChallengeCategory | 'All'
  >('All');

  useEffect(() => {
    let isMounted = true;
    const storageKey = `${LOGGED_ACTIVITIES_KEY}:${user?.id ?? 'guest'}`;

    const loadUserActivities = async () => {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        if (!raw || !isMounted) return;
        const parsed = JSON.parse(raw) as LoggedKindnessActivity[];
        if (!Array.isArray(parsed)) return;

        const mapped: CommunityActivity[] = parsed.map((item) => ({
          id: `user-${item.id}`,
          username: user?.name?.trim() || 'You',
          title: item.title,
          description: item.description,
          category: item.category,
          karmaPoints: DEFAULT_ACTIVITY_POINTS,
        }));
        setUserActivities(mapped);
      } catch {
        // Ignore storage read errors
      }
    };

    loadUserActivities();

    return () => {
      isMounted = false;
    };
  }, [user?.id, user?.name]);

  const allActivities = useMemo(
    () => [...userActivities, ...COMMUNITY_POSTS],
    [userActivities]
  );

  const filteredActivities = useMemo(() => {
    if (selectedCategory === 'All') return allActivities;
    return allActivities.filter((item) => item.category === selectedCategory);
  }, [allActivities, selectedCategory]);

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
              testID="community-back-button"
            >
              <Text style={styles.backText}>← Back</Text>
            </Pressable>
          )}

          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              Community Kindness
            </Text>
            <Text style={styles.subtitle}>
              See how others are spreading kindness every day
            </Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
            testID="community-filter-row"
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
                  testID={`community-filter-${category}`}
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

          <View style={styles.feedList}>
            {filteredActivities.map((item) => (
              <View
                key={item.id}
                style={styles.postCard}
                testID={`community-post-${item.id}`}
              >
                <View style={styles.postHeader}>
                  <View style={styles.userRow}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {item.username.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <Text style={styles.username}>{item.username}</Text>
                  </View>

                  <View style={styles.pointsPill}>
                    <Text style={styles.pointsPillText}>
                      +{item.karmaPoints} pts
                    </Text>
                  </View>
                </View>

                <Text style={styles.postTitle}>{item.title}</Text>
                <Text style={styles.postDescription}>{item.description}</Text>

                <View style={styles.postFooter}>
                  <Text style={styles.categoryTag}>{item.category}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const topSafePadding =
  Platform.OS === 'android' ? (RNStatusBar.currentHeight ?? spacing.lg) : spacing.xxl;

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
  feedList: {
    gap: spacing.sm,
  },
  postCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: borderRadius.full,
    backgroundColor: '#EFEAFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.bold,
    color: colors.purple,
  },
  username: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.bold,
    color: colors.text,
  },
  pointsPill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  pointsPillText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.bold,
    color: colors.green,
  },
  postTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.text,
    marginTop: spacing.xs,
  },
  postDescription: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
    lineHeight: typography.lineHeights.normal,
  },
  postFooter: {
    flexDirection: 'row',
    marginTop: spacing.xs,
  },
  categoryTag: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
    color: colors.purple,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
});
