import AsyncStorage from "@react-native-async-storage/async-storage";

export const KEYS = {
  // Onboarding
  onboardingComplete: "readbuddy:onboardingComplete",
  owlName: "readbuddy:owlName",

  // Pet / XP
  petXp: "readbuddy:petXp",
  petLevel: "readbuddy:petLevel",
  petLastSeenDate: "readbuddy:petLastSeenDate",
  wisdomPoints: "readbuddy:wisdomPoints",
  collectedFacts: "readbuddy:collectedFacts",

  // Reading streaks & goals
  currentStreak: "readbuddy:currentStreak",
  longestStreak: "readbuddy:longestStreak",
  lastReadDate: "readbuddy:lastReadDate",
  dailyGoalMinutes: "readbuddy:dailyGoalMinutes",
  todayMinutes: "readbuddy:todayMinutes",
  todayDate: "readbuddy:todayDate",

  // Stats
  totalMinutesRead: "readbuddy:totalMinutesRead",
  totalBooksCompleted: "readbuddy:totalBooksCompleted",
  weeklyData: "readbuddy:weeklyData",

  // Books
  books: "readbuddy:books",
  currentBookId: "readbuddy:currentBookId",

  // Timer
  activeSession: "readbuddy:activeSession",

  // Notifications
  reminderEnabled: "readbuddy:reminderEnabled",
  reminderTime: "readbuddy:reminderTime",
  reminderNotificationId: "readbuddy:reminderNotificationId",
} as const;

export type StorageKey = keyof typeof KEYS;

const safeJsonParse = <T>(value: string | null, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

export const getNumber = async (key: StorageKey, fallback = 0): Promise<number> => {
  const value = await AsyncStorage.getItem(KEYS[key]);
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const setNumber = async (key: StorageKey, value: number): Promise<void> => {
  await AsyncStorage.setItem(KEYS[key], value.toString());
};

export const getString = async (key: StorageKey): Promise<string | null> =>
  AsyncStorage.getItem(KEYS[key]);

export const setString = async (key: StorageKey, value: string): Promise<void> => {
  await AsyncStorage.setItem(KEYS[key], value);
};

export const getBool = async (key: StorageKey, fallback = false): Promise<boolean> => {
  const value = await AsyncStorage.getItem(KEYS[key]);
  if (value === null) return fallback;
  return value === "true";
};

export const setBool = async (key: StorageKey, value: boolean): Promise<void> => {
  await AsyncStorage.setItem(KEYS[key], value.toString());
};

export const getJson = async <T>(key: StorageKey, fallback: T): Promise<T> => {
  const value = await AsyncStorage.getItem(KEYS[key]);
  return safeJsonParse<T>(value, fallback);
};

export const setJson = async <T>(key: StorageKey, value: T): Promise<void> => {
  await AsyncStorage.setItem(KEYS[key], JSON.stringify(value));
};

export const removeKey = async (key: StorageKey): Promise<void> => {
  await AsyncStorage.removeItem(KEYS[key]);
};

export const resetAll = async (): Promise<void> => {
  await AsyncStorage.multiRemove(Object.values(KEYS));
};
