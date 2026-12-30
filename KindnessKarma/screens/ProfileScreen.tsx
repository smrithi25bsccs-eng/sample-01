import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AppInput from '../components/AppInput';
import FadeInView from '../components/FadeInView';
import { useAuth } from '../context/AuthContext';
import { useKarma } from '../context/KarmaContext';
import { supabase } from '../utils/supabase';
import { KINDNESS_CHALLENGES } from '../utils/challenges';
import { borderRadius, colors, spacing, typography } from '../utils/theme';

const LOGGED_ACTIVITIES_KEY = '@kindnesskarma:logged_activities';

export interface ProfileScreenProps {
  onBack?: () => void;
}

export default function ProfileScreen({ onBack }: ProfileScreenProps) {
  const { user, updateProfile, logout } = useAuth();
  const { karmaPoints, currentStreak, isChallengeCompleted } = useKarma();

  const [activityCount, setActivityCount] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name ?? '');
  const [avatarInput, setAvatarInput] = useState(user?.avatarUrl ?? '');
  const [nameError, setNameError] = useState<string | undefined>();
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setNameInput(user?.name ?? '');
    setAvatarInput(user?.avatarUrl ?? '');
  }, [user?.name, user?.avatarUrl]);

  useEffect(() => {
    let isMounted = true;
    const storageKey = `${LOGGED_ACTIVITIES_KEY}:${user?.id ?? 'guest'}`;

    const loadActivityCount = async () => {
      try {
        if (supabase && user?.id) {
          const { count, error } = await supabase
            .from('kindness_activities')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', user.id);

          if (!error && typeof count === 'number' && isMounted) {
            setActivityCount(count);
            return;
          }
        }

        const raw = await AsyncStorage.getItem(storageKey);
        if (!raw || !isMounted) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setActivityCount(parsed.length);
        }
      } catch {
        // Ignore storage read errors
      }
    };

    loadActivityCount();

    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  const completedChallengesCount = useMemo(
    () =>
      KINDNESS_CHALLENGES.filter((challenge) =>
        isChallengeCompleted(challenge.id)
      ).length,
    [isChallengeCompleted]
  );

  const handleSaveProfile = async () => {
    if (!nameInput.trim()) {
      setNameError('Username is required.');
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile({
        name: nameInput.trim(),
        avatarUrl: avatarInput.trim() || undefined,
      });
      setIsEditing(false);
      setNameError(undefined);
    } catch (error) {
      Alert.alert(
        'Update Failed',
        error instanceof Error ? error.message : 'Unable to update profile.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setNameInput(user?.name ?? '');
    setAvatarInput(user?.avatarUrl ?? '');
    setNameError(undefined);
    setIsEditing(false);
  };

  const displayName = user?.name?.trim() || 'Kindness Member';
  const initial = displayName.charAt(0).toUpperCase();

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
              testID="profile-back-button"
            >
              <Text style={styles.backText}>← Back</Text>
            </Pressable>
          )}

          <FadeInView>
            <View style={styles.profileCard}>
            {user?.avatarUrl ? (
              <Image
                source={{ uri: user.avatarUrl }}
                style={styles.avatarImage}
                testID="profile-avatar-image"
              />
            ) : (
              <View style={styles.avatarFallback} testID="profile-avatar-fallback">
                <Text style={styles.avatarFallbackText}>{initial}</Text>
              </View>
            )}

            <Text style={styles.username} testID="profile-username">
              {displayName}
            </Text>
            {user?.email && <Text style={styles.email}>{user.email}</Text>}

            {!isEditing && (
              <Pressable
                onPress={() => setIsEditing(true)}
                style={styles.editButton}
                accessibilityRole="button"
                testID="profile-edit-button"
              >
                <Text style={styles.editButtonText}>Edit Profile</Text>
              </Pressable>
            )}
            </View>
          </FadeInView>

          {isEditing && (
            <View style={styles.editCard} testID="profile-edit-form">
              <Text style={styles.sectionTitle}>Edit Profile</Text>
              <AppInput
                label="Username"
                value={nameInput}
                onChangeText={(text) => {
                  setNameInput(text);
                  if (nameError) setNameError(undefined);
                }}
                placeholder="Enter your username"
                error={nameError}
                testID="profile-name-input"
              />
              <AppInput
                label="Profile Picture URL"
                value={avatarInput}
                onChangeText={setAvatarInput}
                placeholder="https://example.com/avatar.jpg"
                autoCapitalize="none"
                testID="profile-avatar-input"
              />
              <View style={styles.editActions}>
                <Pressable
                  onPress={handleCancelEdit}
                  style={styles.cancelButton}
                  accessibilityRole="button"
                  testID="profile-cancel-button"
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={handleSaveProfile}
                  disabled={isSaving}
                  style={[
                    styles.saveButton,
                    isSaving && styles.saveButtonDisabled,
                  ]}
                  accessibilityRole="button"
                  testID="profile-save-button"
                >
                  <Text style={styles.saveButtonText}>
                    {isSaving ? 'Saving...' : 'Save'}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}

          <View style={styles.statsGrid}>
            <View style={styles.statCard} testID="profile-stat-karma">
              <Text style={styles.statValue}>{karmaPoints}</Text>
              <Text style={styles.statLabel}>Karma Points</Text>
            </View>
            <View style={styles.statCard} testID="profile-stat-challenges">
              <Text style={styles.statValue}>{completedChallengesCount}</Text>
              <Text style={styles.statLabel}>Completed Challenges</Text>
            </View>
            <View style={styles.statCard} testID="profile-stat-streak">
              <Text style={styles.statValue}>{currentStreak}</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </View>
            <View style={styles.statCard} testID="profile-stat-activities">
              <Text style={styles.statValue}>{activityCount}</Text>
              <Text style={styles.statLabel}>Activities Logged</Text>
            </View>
          </View>

          <Pressable
            onPress={logout}
            style={styles.logoutButton}
            accessibilityRole="button"
            testID="profile-logout-button"
          >
            <Text style={styles.logoutButtonText}>Sign Out</Text>
          </Pressable>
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
  profileCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: spacing.xs,
  },
  avatarImage: {
    width: 84,
    height: 84,
    borderRadius: borderRadius.full,
    marginBottom: spacing.xs,
  },
  avatarFallback: {
    width: 84,
    height: 84,
    borderRadius: borderRadius.full,
    backgroundColor: '#EFEAFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  avatarFallbackText: {
    fontSize: typography.fontSizes.xxl,
    fontWeight: typography.fontWeights.bold,
    color: colors.purple,
  },
  username: {
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
    color: colors.text,
  },
  email: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
  },
  editButton: {
    marginTop: spacing.sm,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.purple,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
  },
  editButtonText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: colors.purple,
  },
  editCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.text,
  },
  editActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
  },
  saveButton: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: borderRadius.md,
    backgroundColor: colors.purple,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: colors.white,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statCard: {
    width: '48%',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: typography.fontSizes.xxl,
    fontWeight: typography.fontWeights.bold,
    color: colors.purple,
  },
  statLabel: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  logoutButton: {
    marginTop: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: 'center',
  },
  logoutButtonText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: '#DC2626',
  },
});
