// ── Book types ──────────────────────────────────────────────────────────────

export type Genre =
  | "fiction"
  | "non-fiction"
  | "mystery"
  | "sci-fi"
  | "romance"
  | "fantasy"
  | "biography"
  | "history"
  | "self-help"
  | "other";

export interface Book {
  id: string;
  title: string;
  author: string;
  genre: Genre;
  totalPages: number;
  currentPage: number;
  coverColor: string; // hex
  addedAt: number; // timestamp
  completedAt?: number;
  notes?: string;
}

// ── Pet types ────────────────────────────────────────────────────────────────

export type OwlMood = "reading" | "happy" | "sleepy" | "sad" | "excited";

export type OwlAccessory =
  | "none"
  | "detective-hat"
  | "space-helmet"
  | "bow-tie"
  | "wizard-hat"
  | "crown"
  | "glasses"
  | "monocle"
  | "scarf";

export interface PetState {
  name: string;
  xp: number;
  level: number; // 1–10
  mood: OwlMood;
  lastSeenDate: string; // ISO date
  wisdomPoints: number;
  collectedFacts: string[];
}

// ── Reading session ──────────────────────────────────────────────────────────

export interface ReadingSession {
  bookId: string | null;
  startTime: number; // timestamp
  accumulatedSeconds: number;
  isPaused: boolean;
  pausedAt?: number;
}

// ── Stats ────────────────────────────────────────────────────────────────────

export interface WeeklyEntry {
  date: string; // "YYYY-MM-DD"
  minutes: number;
}

export interface AppStats {
  currentStreak: number;
  longestStreak: number;
  totalMinutesRead: number;
  totalBooksCompleted: number;
  todayMinutes: number;
  dailyGoalMinutes: number;
  weeklyData: WeeklyEntry[];
}

// ── Wisdom ───────────────────────────────────────────────────────────────────

export interface WisdomFact {
  id: string;
  fact: string;
  genre?: Genre;
  pointsCost: number;
}
