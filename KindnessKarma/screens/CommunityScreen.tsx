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
import MapView, { Marker } from 'react-native-maps';
import EmptyState from '../components/EmptyState';
import FadeInView from '../components/FadeInView';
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
  location: {
    latitude: number;
    longitude: number;
  };
}

const DEFAULT_MAP_REGION = {
  latitude: 37.7749,
  longitude: -122.4194,
  latitudeDelta: 0.045,
  longitudeDelta: 0.045,
};

export const CATEGORY_COLORS: Record<ChallengeCategory, string> = {
  'Helping Others': '#7C3AED',
  Nature: '#16A34A',
  Gratitude: '#D97706',
  Animals: '#EA580C',
  Community: '#2563EB',
  Friendship: '#DB2777',
};

const COMMUNITY_POSTS: CommunityActivity[] = [
  {
    id: 'comm-1',
    username: 'Aarav',
    title: 'Helped Carry Groceries',
    description:
      'Carried heavy grocery bags up two flights of stairs for an elderly neighbor.',
    category: 'Helping Others',
    karmaPoints: 25,
    location: { latitude: 37.7785, longitude: -122.4242 },
  },
  {
    id: 'comm-2',
    username: 'Maya',
    title: 'Neighborhood Park Cleanup',
    description:
      'Collected two bags of plastic bottles and wrappers along the morning walking trail.',
    category: 'Nature',
    karmaPoints: 30,
    location: { latitude: 37.7694, longitude: -122.4268 },
  },
  {
    id: 'comm-3',
    username: 'Liam',
    title: 'Thank-You Note for Bus Driver',
    description:
      'Handed a handwritten thank-you card to our regular morning bus driver.',
    category: 'Gratitude',
    karmaPoints: 15,
    location: { latitude: 37.7812, longitude: -122.4125 },
  },
  {
    id: 'comm-4',
    username: 'Sofia',
    title: 'Fresh Water Bowl for Strays',
    description:
      'Set out a shaded bowl of clean water outside our gate for neighborhood dogs and birds.',
    category: 'Animals',
    karmaPoints: 20,
    location: { latitude: 37.7662, longitude: -122.4148 },
  },
  {
    id: 'comm-5',
    username: 'Noah',
    title: 'Donated Books to Community Library',
    description:
      'Dropped off 12 gently used novels and children’s books at the local community center.',
    category: 'Community',
    karmaPoints: 40,
    location: { latitude: 37.7745, longitude: -122.4085 },
  },
  {
    id: 'comm-6',
    username: 'Priya',
    title: 'Surprise Coffee for a Friend',
    description:
      'Brought my friend’s favorite iced latte before her big presentation.',
    category: 'Friendship',
    karmaPoints: 20,
    location: { latitude: 37.7728, longitude: -122.4315 },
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

        const mapped: CommunityActivity[] = parsed.map((item, index) => ({
          id: `user-${item.id}`,
          username: user?.name?.trim() || 'You',
          title: item.title,
          description: item.description,
          category: item.category,
          karmaPoints: DEFAULT_ACTIVITY_POINTS,
          location: item.location ?? {
            latitude: DEFAULT_MAP_REGION.latitude + (index % 3) * 0.0025,
            longitude: DEFAULT_MAP_REGION.longitude - (index % 2) * 0.0025,
          },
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

          <View style={styles.mapCard} testID="community-map-card">
            {Platform.OS === 'web' ? (
              <View style={styles.mapWebFallback}>
                <Text style={styles.mapWebFallbackText}>
                  Map view is available on iOS and Android devices (
                  {filteredActivities.length} activities)
                </Text>
              </View>
            ) : (
              <MapView
                style={styles.map}
                initialRegion={DEFAULT_MAP_REGION}
                testID="community-map"
              >
                {filteredActivities.map((item) => (
                  <Marker
                    key={item.id}
                    coordinate={item.location}
                    title={item.title}
                    description={`${item.username} • ${item.category} (+${item.karmaPoints} pts)`}
                    pinColor={CATEGORY_COLORS[item.category]}
                    testID={`community-marker-${item.id}`}
                  />
                ))}
              </MapView>
            )}
          </View>

          <View style={styles.feedList}>
            {filteredActivities.length === 0 ? (
              <EmptyState
                icon="🌱"
                title="No activities in this category yet"
                description="Try another category filter or log your own act of kindness!"
                testID="community-empty-state"
              />
            ) : (
              filteredActivities.map((item, index) => (
                <FadeInView key={item.id} delay={Math.min(index * 40, 200)}>
                  <View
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
                </FadeInView>
              ))
            )}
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
  mapCard: {
    height: 220,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  mapWebFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  mapWebFallbackText: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
    textAlign: 'center',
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
