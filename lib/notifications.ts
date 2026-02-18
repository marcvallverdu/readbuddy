import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// ── Setup ─────────────────────────────────────────────────────────────────────

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestPermissions(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === "granted") return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

// ── Daily reading reminder ────────────────────────────────────────────────────

export async function scheduleReadingReminder(
  hour: number,
  minute: number
): Promise<string> {
  // Cancel existing
  await cancelReadingReminder();

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Time to read, friend! 🦉",
      body: "Hoot is waiting for you. Even 10 minutes counts!",
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });

  return id;
}

export async function cancelReadingReminder(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

// ── Streak reminder ───────────────────────────────────────────────────────────

export async function sendStreakCongrats(streakDays: number): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `🔥 ${streakDays}-day streak!`,
      body: `Hoot is SO proud of you! Keep the reading habit going!`,
      sound: true,
    },
    trigger: null,
  });
}

// ── Pet loneliness reminder ───────────────────────────────────────────────────

export async function sendPetLonelyReminder(): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Hoot misses you… 🥺",
      body: "Your owl is getting lonely. Come read together!",
      sound: true,
    },
    trigger: null,
  });
}

export async function getAllScheduled() {
  return Notifications.getAllScheduledNotificationsAsync();
}
