import React, { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import {
  disableDailyKindnessReminder,
  formatReminderTime,
  loadReminderPreferences,
  scheduleDailyKindnessReminder,
} from '../utils/notifications';
import { borderRadius, colors, spacing, typography } from '../utils/theme';

export interface RemindersScreenProps {
  onBack?: () => void;
}

const PRESET_TIMES = [
  { label: '8:00 AM', hour: 8, minute: 0 },
  { label: '12:30 PM', hour: 12, minute: 30 },
  { label: '6:00 PM', hour: 18, minute: 0 },
  { label: '9:00 PM', hour: 21, minute: 0 },
];

export default function RemindersScreen({ onBack }: RemindersScreenProps) {
  const [enabled, setEnabled] = useState(false);
  const [hour, setHour] = useState(9);
  const [minute, setMinute] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      const prefs = await loadReminderPreferences();
      if (!isMounted) return;
      setEnabled(prefs.enabled);
      setHour(prefs.hour);
      setMinute(prefs.minute);
    };

    init();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleToggle = async (nextEnabled: boolean) => {
    setIsSaving(true);
    try {
      if (nextEnabled) {
        const prefs = await scheduleDailyKindnessReminder(hour, minute);
        setEnabled(prefs.enabled);
        Alert.alert(
          'Reminder Enabled',
          `Daily kindness reminder set for ${formatReminderTime(hour, minute)}.`
        );
      } else {
        const prefs = await disableDailyKindnessReminder(hour, minute);
        setEnabled(prefs.enabled);
        Alert.alert('Reminder Disabled', 'Daily kindness reminders turned off.');
      }
    } catch (error) {
      Alert.alert(
        'Permission Needed',
        error instanceof Error
          ? error.message
          : 'Unable to update reminder settings.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveTime = async () => {
    setIsSaving(true);
    try {
      const prefs = await scheduleDailyKindnessReminder(hour, minute);
      setEnabled(prefs.enabled);
      Alert.alert(
        'Reminder Updated',
        `Daily kindness reminder scheduled for ${formatReminderTime(hour, minute)}.`
      );
    } catch (error) {
      Alert.alert(
        'Unable to Schedule',
        error instanceof Error
          ? error.message
          : 'Unable to schedule daily reminder.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const adjustHour = (delta: number) => {
    setHour((prev) => (prev + delta + 24) % 24);
  };

  const adjustMinute = (delta: number) => {
    setMinute((prev) => (prev + delta + 60) % 60);
  };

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
              testID="reminders-back-button"
            >
              <Text style={styles.backText}>← Back</Text>
            </Pressable>
          )}

          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              Daily Reminders
            </Text>
            <Text style={styles.subtitle}>
              Get a gentle nudge every day to share a small act of kindness
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Text style={styles.cardTitle}>Daily Kindness Reminder</Text>
                <Text style={styles.cardSubtitle}>
                  {enabled
                    ? `Active at ${formatReminderTime(hour, minute)}`
                    : 'Currently turned off'}
                </Text>
              </View>
              <Switch
                value={enabled}
                onValueChange={handleToggle}
                disabled={isSaving}
                trackColor={{ false: colors.border, true: colors.purple }}
                thumbColor={colors.white}
                testID="reminder-toggle-switch"
              />
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Customise Reminder Time</Text>
            <Text style={styles.selectedTime} testID="reminder-time-display">
              {formatReminderTime(hour, minute)}
            </Text>

            <View style={styles.stepperRow}>
              <View style={styles.stepperGroup}>
                <Text style={styles.stepperLabel}>Hour</Text>
                <View style={styles.stepperControls}>
                  <Pressable
                    onPress={() => adjustHour(-1)}
                    style={styles.stepperButton}
                    testID="hour-decrease-button"
                  >
                    <Text style={styles.stepperButtonText}>−</Text>
                  </Pressable>
                  <Text style={styles.stepperValue}>
                    {String(hour).padStart(2, '0')}
                  </Text>
                  <Pressable
                    onPress={() => adjustHour(1)}
                    style={styles.stepperButton}
                    testID="hour-increase-button"
                  >
                    <Text style={styles.stepperButtonText}>+</Text>
                  </Pressable>
                </View>
              </View>

              <View style={styles.stepperGroup}>
                <Text style={styles.stepperLabel}>Minute</Text>
                <View style={styles.stepperControls}>
                  <Pressable
                    onPress={() => adjustMinute(-5)}
                    style={styles.stepperButton}
                    testID="minute-decrease-button"
                  >
                    <Text style={styles.stepperButtonText}>−</Text>
                  </Pressable>
                  <Text style={styles.stepperValue}>
                    {String(minute).padStart(2, '0')}
                  </Text>
                  <Pressable
                    onPress={() => adjustMinute(5)}
                    style={styles.stepperButton}
                    testID="minute-increase-button"
                  >
                    <Text style={styles.stepperButtonText}>+</Text>
                  </Pressable>
                </View>
              </View>
            </View>

            <View style={styles.presetRow}>
              {PRESET_TIMES.map((preset) => {
                const isSelected =
                  hour === preset.hour && minute === preset.minute;
                return (
                  <Pressable
                    key={preset.label}
                    onPress={() => {
                      setHour(preset.hour);
                      setMinute(preset.minute);
                    }}
                    style={[
                      styles.presetChip,
                      isSelected && styles.presetChipSelected,
                    ]}
                    testID={`preset-${preset.hour}-${preset.minute}`}
                  >
                    <Text
                      style={[
                        styles.presetChipText,
                        isSelected && styles.presetChipTextSelected,
                      ]}
                    >
                      {preset.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={handleSaveTime}
              disabled={isSaving}
              style={({ pressed }) => [
                styles.saveButton,
                pressed && styles.saveButtonPressed,
                isSaving && styles.saveButtonDisabled,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Save Reminder Time"
              testID="save-reminder-button"
            >
              <Text style={styles.saveButtonText}>
                {isSaving ? 'Saving...' : 'Save & Enable Reminder'}
              </Text>
            </Pressable>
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
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  toggleInfo: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.text,
  },
  cardSubtitle: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
  },
  selectedTime: {
    fontSize: typography.fontSizes.xxl,
    fontWeight: typography.fontWeights.bold,
    color: colors.purple,
    textAlign: 'center',
  },
  stepperRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: spacing.md,
  },
  stepperGroup: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  stepperLabel: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stepperButton: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperButtonText: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.purple,
  },
  stepperValue: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.text,
    minWidth: 28,
    textAlign: 'center',
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    justifyContent: 'center',
  },
  presetChip: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
  },
  presetChipSelected: {
    backgroundColor: colors.purple,
    borderColor: colors.purple,
  },
  presetChipText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
  },
  presetChipTextSelected: {
    color: colors.white,
  },
  saveButton: {
    width: '100%',
    backgroundColor: colors.purple,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonPressed: {
    opacity: 0.9,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: colors.white,
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.semibold,
  },
});
