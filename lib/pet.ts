import type { Genre, OwlAccessory, OwlMood, PetState } from "./types";

// ── XP & Levels ─────────────────────────────────────────────────────────────

export const XP_PER_MINUTE = 10;
export const XP_PER_PAGE = 5;
export const WISDOM_PER_MINUTE = 1;

export const LEVEL_THRESHOLDS = [
  0,    // Level 1
  100,  // Level 2
  250,  // Level 3
  500,  // Level 4
  900,  // Level 5
  1400, // Level 6
  2100, // Level 7
  3000, // Level 8
  4200, // Level 9
  6000, // Level 10
];

export const LEVEL_NAMES = [
  "Bookworm Hatchling",
  "Curious Chick",
  "Little Reader",
  "Page Turner",
  "Story Seeker",
  "Chapter Champion",
  "Literary Sage",
  "Wisdom Keeper",
  "Grand Scholar",
  "Legendary Owl",
];

export function getLevel(xp: number): number {
  let level = 1;
  for (let i = 1; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) level = i + 1;
  }
  return Math.min(level, 10);
}

export function getXpForNextLevel(xp: number): { current: number; needed: number; level: number } {
  const level = getLevel(xp);
  if (level >= 10) return { current: xp, needed: xp, level: 10 };
  const currentThreshold = LEVEL_THRESHOLDS[level - 1];
  const nextThreshold = LEVEL_THRESHOLDS[level];
  return {
    current: xp - currentThreshold,
    needed: nextThreshold - currentThreshold,
    level,
  };
}

// ── Mood ─────────────────────────────────────────────────────────────────────

export function getMood(
  isReading: boolean,
  daysSinceLastRead: number,
  todayMinutes: number,
  dailyGoal: number
): OwlMood {
  if (isReading) return "reading";
  if (daysSinceLastRead >= 3) return "sad";
  if (daysSinceLastRead >= 1) return "sleepy";
  if (todayMinutes >= dailyGoal) return "excited";
  return "happy";
}

export function getMoodEmoji(mood: OwlMood): string {
  switch (mood) {
    case "reading": return "📖";
    case "happy": return "😊";
    case "sleepy": return "😴";
    case "sad": return "😢";
    case "excited": return "🤩";
  }
}

export function getMoodLabel(mood: OwlMood): string {
  switch (mood) {
    case "reading": return "Deeply absorbed!";
    case "happy": return "Happy and well-read!";
    case "sleepy": return "Getting drowsy…";
    case "sad": return "Missing reading time…";
    case "excited": return "Goal smashed! 🎉";
  }
}

// ── Genre Accessories ────────────────────────────────────────────────────────

export const GENRE_ACCESSORIES: Record<Genre, OwlAccessory> = {
  mystery: "detective-hat",
  "sci-fi": "space-helmet",
  romance: "bow-tie",
  fantasy: "wizard-hat",
  biography: "monocle",
  history: "crown",
  "self-help": "glasses",
  "non-fiction": "scarf",
  fiction: "none",
  other: "none",
};

export const ACCESSORY_LABEL: Record<OwlAccessory, string> = {
  "none": "No accessory",
  "detective-hat": "🕵️ Detective Hat",
  "space-helmet": "🚀 Space Helmet",
  "bow-tie": "🎀 Bow Tie",
  "wizard-hat": "🧙 Wizard Hat",
  "crown": "👑 Crown",
  "glasses": "🤓 Glasses",
  "monocle": "🧐 Monocle",
  "scarf": "🧣 Cosy Scarf",
};

// ── Default state ─────────────────────────────────────────────────────────────

export const DEFAULT_PET_STATE: PetState = {
  name: "Hoot",
  xp: 0,
  level: 1,
  mood: "happy",
  lastSeenDate: new Date().toISOString().split("T")[0],
  wisdomPoints: 0,
  collectedFacts: [],
};
