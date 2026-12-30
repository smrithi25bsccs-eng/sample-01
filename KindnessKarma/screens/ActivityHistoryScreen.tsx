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
import { supabase } from '../utils/supabase';
import { borderRadius, colors, spacing, typography } from '../utils/theme';
import type { LoggedKindnessActivity } from './LogKindnessScreen';

const LOGGED_ACTIVITIES_KEY = '@kindnesskarma:logged_activities';

export type HistoryFilter = 'Daily' | 'Weekly' | 'Monthly';

const HISTORY_FILTERS: HistoryFilter[] = ['Daily', 'Weekly', 'Monthly'];

export interface ActivityHistoryScreenProps {
  onBack?: () => void;
}

function parseDateKey(dateStr: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return new Date(year, month, day);
}

function isWithinFilter(dateStr: string, filter: HistoryFilter): boolean {
  const target = parseDateKey(dateStr);
  if (!target) return false;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor(
    (today.getTime() - target.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (filter === 'Daily') {
    return diffDays === 0;
  }
  if (filter === 'Weekly') {
    return diffDays >= 0 && diffDays < 7;
  }
  return diffDays >= 0 && diffDays < 30;
}

export default function ActivityHistoryScreen({
  onBack,
}: ActivityHistoryScreenProps) {
  const { user } = useAuth();
  const [activities, setActivities] = useState<LoggedKindnessActivity[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<HistoryFilter>('Weekly');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const storageKey = `${LOGGED_ACTIVITIES_KEY}:${user?.id ?? 'guest'}`;

    const loadActivities = async () => {
      setIsLoading(true);
      setLoadError(null);
      try {
        if (supabase && user?.id) {
          const { data, error } = await supabase
            .from('kindness_activities')
            .select(
              'id, title, description, category, activity_date, approx_latitude, approx_longitude, created_at'
            )
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

          if (!error && data && isMounted) {
            const mapped: LoggedKindnessActivity[] = data.map((row) => ({
              id: String(row.id),
              title: row.title,
              description: row.description,
              category: row.category,
              date: row.activity_date,
              createdAt: row.created_at,
              ...(typeof row.approx_latitude === 'number' &&
              typeof row.approx_longitude === 'number'
                ? {
                    location: {
                      latitude: row.approx_latitude,
                      longitude: row.approx_longitude,
                    },
                  }
                : {}),
            }));
            setActivities(mapped);
            await AsyncStorage.setItem(storageKey, JSON.stringify(mapped));
            return;
          }
          if (error) {
            setLoadError('Unable to sync with server. Showing offline history.');
          }
        }

        const raw = await AsyncStorage.getItem(storageKey);
        if (!raw || !isMounted) return;
        const parsed = JSON.parse(raw) as LoggedKindnessActivity[];
        if (Array.isArray(parsed)) {
          setActivities(parsed);
        }
      } catch {
        if (isMounted) {
          setLoadError('Unable to load activity history.');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadActivities();

    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  const filteredActivities = useMemo(
    () =>
      activities.filter((activity) =>
        isWithinFilter(activity.date, selectedFilter)
      ),
    [activities, selectedFilter]
  );

  const totalEarnedPoints = filteredActivities.length * DEFAULT_ACTIVITY_POINTS;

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
              testID="history-back-button"
            >
              <Text style={styles.backText}>← Back</Text>
            </Pressable>
          )}

          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              Activity History
            </Text>
            <Text style={styles.subtitle}>
              Review your completed kindness acts and earned points
            </Text>
          </View>

          <View style={styles.filterRow} testID="history-filter-row">
            {HISTORY_FILTERS.map((filter) => {
              const isSelected = selectedFilter === filter;
              return (
                <Pressable
                  key={filter}
                  onPress={() => setSelectedFilter(filter)}
                  style={[
                    styles.filterChip,
                    isSelected && styles.filterChipSelected,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  testID={`history-filter-${filter}`}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      isSelected && styles.filterChipTextSelected,
                    ]}
                  >
                    {filter}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.summaryCard} testID="history-summary-card">
            <Text style={styles.summaryText}>
              {filteredActivities.length}{' '}
              {filteredActivities.length === 1 ? 'activity' : 'activities'} • +
              {totalEarnedPoints} Karma Pts
            </Text>
          </View>

          {filteredActivities.length === 0 ? (
            <View style={styles.emptyCard} testID="history-empty-state">
              <Text style={styles.emptyTitle}>No activities yet</Text>
              <Text style={styles.emptySubtitle}>
                Log a kindness act to see it appear in your{' '}
                {selectedFilter.toLowerCase()} history.
              </Text>
            </View>
          ) : (
            <View style={styles.list}>
              {filteredActivities.map((activity) => (
                <View
                  key={activity.id}
                  style={styles.activityCard}
                  testID={`history-item-${activity.id}`}
                >
                  <View style={styles.activityHeader}>
                    <Text style={styles.activityTitle}>{activity.title}</Text>
                    <View style={styles.pointsPill}>
                      <Text style={styles.pointsPillText}>
                        +{DEFAULT_ACTIVITY_POINTS} pts
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.activityDescription}>
                    {activity.description}
                  </Text>

                  <View style={styles.activityMeta}>
                    <Text style={styles.metaTag}>{activity.category}</Text>
                    <Text style={styles.metaDate}>{activity.date}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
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
    flexDirection: 'row',
    gap: spacing.xs,
  },
  filterChip: {
    flex: 1,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    alignItems: 'center',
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
  summaryCard: {
    backgroundColor: '#EFEAFF',
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  summaryText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: colors.purple,
    textAlign: 'center',
  },
  emptyCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: spacing.xs,
  },
  emptyTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.text,
  },
  emptySubtitle: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: typography.lineHeights.normal,
  },
  list: {
    gap: spacing.sm,
  },
  activityCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  activityTitle: {
    flex: 1,
    fontSize: typography.fontSizes.md,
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
  activityDescription: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
    lineHeight: typography.lineHeights.normal,
  },
  activityMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  metaTag: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
    color: colors.purple,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  metaDate: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
  },
});
