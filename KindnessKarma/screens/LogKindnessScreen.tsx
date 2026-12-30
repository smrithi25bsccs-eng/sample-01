import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AppInput from '../components/AppInput';
import { useAuth } from '../context/AuthContext';
import {
  DEFAULT_ACTIVITY_POINTS,
  useKarma,
} from '../context/KarmaContext';
import {
  CHALLENGE_CATEGORIES,
  type ChallengeCategory,
} from '../utils/challenges';
import { borderRadius, colors, spacing, typography } from '../utils/theme';

const LOGGED_ACTIVITIES_KEY = '@kindnesskarma:logged_activities';

export interface LoggedKindnessActivity {
  id: string;
  title: string;
  description: string;
  category: ChallengeCategory;
  date: string;
  createdAt: string;
}

export interface LogKindnessScreenProps {
  onBack?: () => void;
  onSaved?: (activity: LoggedKindnessActivity) => void;
}

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function LogKindnessScreen({
  onBack,
  onSaved,
}: LogKindnessScreenProps) {
  const { user } = useAuth();
  const { awardActivityPoints } = useKarma();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ChallengeCategory>('Helping Others');
  const [date, setDate] = useState(getTodayDateString());
  const [errors, setErrors] = useState<{
    title?: string;
    description?: string;
    date?: string;
  }>({});
  const [isSaving, setIsSaving] = useState(false);

  const validate = () => {
    const nextErrors: {
      title?: string;
      description?: string;
      date?: string;
    } = {};

    if (!title.trim()) {
      nextErrors.title = 'Activity title is required.';
    }
    if (!description.trim()) {
      nextErrors.description = 'Description is required.';
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
      nextErrors.date = 'Use YYYY-MM-DD format.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setIsSaving(true);
    const newActivity: LoggedKindnessActivity = {
      id: `${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      category,
      date: date.trim(),
      createdAt: new Date().toISOString(),
    };

    const storageKey = `${LOGGED_ACTIVITIES_KEY}:${user?.id ?? 'guest'}`;
    try {
      const raw = await AsyncStorage.getItem(storageKey);
      const existing: LoggedKindnessActivity[] = raw ? JSON.parse(raw) : [];
      await AsyncStorage.setItem(
        storageKey,
        JSON.stringify([newActivity, ...existing])
      );
      const awarded = await awardActivityPoints(
        newActivity.id,
        DEFAULT_ACTIVITY_POINTS
      );

      setTitle('');
      setDescription('');
      setDate(getTodayDateString());
      onSaved?.(newActivity);

      Alert.alert(
        'Kindness Logged!',
        awarded
          ? `"${newActivity.title}" saved! You earned +${DEFAULT_ACTIVITY_POINTS} Karma Points.`
          : `"${newActivity.title}" has been saved.`
      );
    } catch {
      Alert.alert('Save Failed', 'Unable to save your kindness activity.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formContainer}>
          {onBack && (
            <Pressable
              onPress={onBack}
              style={styles.backButton}
              accessibilityRole="button"
              accessibilityLabel="Back to Home"
              testID="log-kindness-back-button"
            >
              <Text style={styles.backText}>← Back</Text>
            </Pressable>
          )}

          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              Log Kindness
            </Text>
            <Text style={styles.subtitle}>
              Record a kind act you shared today
            </Text>
          </View>

          <AppInput
            label="Activity Title"
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
            }}
            placeholder="e.g., Helped a neighbor with groceries"
            error={errors.title}
            testID="log-title-input"
          />

          <AppInput
            label="Description"
            value={description}
            onChangeText={(text) => {
              setDescription(text);
              if (errors.description) {
                setErrors((prev) => ({ ...prev, description: undefined }));
              }
            }}
            placeholder="Share what happened..."
            multiline
            numberOfLines={4}
            style={styles.multilineInput}
            error={errors.description}
            testID="log-description-input"
          />

          <View style={styles.categorySection}>
            <Text style={styles.categoryLabel}>Category</Text>
            <View style={styles.categoryGrid}>
              {CHALLENGE_CATEGORIES.map((item) => {
                const isSelected = category === item;
                return (
                  <Pressable
                    key={item}
                    onPress={() => setCategory(item)}
                    style={[
                      styles.categoryChip,
                      isSelected && styles.categoryChipSelected,
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    testID={`log-category-${item}`}
                  >
                    <Text
                      style={[
                        styles.categoryChipText,
                        isSelected && styles.categoryChipTextSelected,
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <AppInput
            label="Date"
            value={date}
            onChangeText={(text) => {
              setDate(text);
              if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
            }}
            placeholder="YYYY-MM-DD"
            error={errors.date}
            testID="log-date-input"
          />

          <Pressable
            onPress={handleSave}
            disabled={isSaving}
            style={({ pressed }) => [
              styles.submitButton,
              pressed && styles.submitButtonPressed,
              isSaving && styles.submitButtonDisabled,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Save Activity"
            testID="log-save-button"
          >
            <Text style={styles.submitButtonText}>
              {isSaving ? 'Saving...' : 'Save Activity'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  formContainer: {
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
  multilineInput: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  categorySection: {
    gap: spacing.xs,
  },
  categoryLabel: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: colors.text,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  categoryChip: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
  },
  categoryChipSelected: {
    backgroundColor: colors.purple,
    borderColor: colors.purple,
  },
  categoryChipText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
  },
  categoryChipTextSelected: {
    color: colors.white,
  },
  submitButton: {
    width: '100%',
    backgroundColor: colors.purple,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
    shadowColor: colors.purple,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 4,
  },
  submitButtonPressed: {
    opacity: 0.9,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: colors.white,
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.semibold,
  },
});
