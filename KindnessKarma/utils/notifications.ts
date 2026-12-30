import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const REMINDER_PREFS_KEY = '@kindnesskarma:reminder_prefs';

export interface ReminderPreferences {
  enabled: boolean;
  hour: number;
  minute: number;
  notificationId?: string | null;
}

const DEFAULT_PREFERENCES: ReminderPreferences = {
  enabled: false,
  hour: 9,
  minute: 0,
  notificationId: null,
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function loadReminderPreferences(): Promise<ReminderPreferences> {
  try {
    const raw = await AsyncStorage.getItem(REMINDER_PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<ReminderPreferences>;
    return {
      enabled: Boolean(parsed.enabled),
      hour: typeof parsed.hour === 'number' ? parsed.hour : 9,
      minute: typeof parsed.minute === 'number' ? parsed.minute : 0,
      notificationId: parsed.notificationId ?? null,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  if (existingStatus === 'granted') {
    return true;
  }

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleDailyKindnessReminder(
  hour: number,
  minute: number
): Promise<ReminderPreferences> {
  const granted = await requestNotificationPermission();
  if (!granted) {
    throw new Error(
      'Notification permission is required to schedule daily reminders.'
    );
  }

  await Notifications.cancelAllScheduledNotificationsAsync();

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'KindnessKarma Reminder',
      body: 'Take a moment today for a small act of kindness!',
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });

  const prefs: ReminderPreferences = {
    enabled: true,
    hour,
    minute,
    notificationId,
  };

  await AsyncStorage.setItem(REMINDER_PREFS_KEY, JSON.stringify(prefs));
  return prefs;
}

export async function disableDailyKindnessReminder(
  hour: number,
  minute: number
): Promise<ReminderPreferences> {
  await Notifications.cancelAllScheduledNotificationsAsync();

  const prefs: ReminderPreferences = {
    enabled: false,
    hour,
    minute,
    notificationId: null,
  };

  await AsyncStorage.setItem(REMINDER_PREFS_KEY, JSON.stringify(prefs));
  return prefs;
}

export function formatReminderTime(hour: number, minute: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  const displayMinute = String(minute).padStart(2, '0');
  return `${displayHour}:${displayMinute} ${period}`;
}
