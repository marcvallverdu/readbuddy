import type { ReadingSession } from "./types";

// ── Timer logic ───────────────────────────────────────────────────────────────

export function createSession(bookId: string | null): ReadingSession {
  return {
    bookId,
    startTime: Date.now(),
    accumulatedSeconds: 0,
    isPaused: false,
  };
}

export function pauseSession(session: ReadingSession): ReadingSession {
  if (session.isPaused) return session;
  const elapsed = Math.floor((Date.now() - session.startTime) / 1000);
  return {
    ...session,
    isPaused: true,
    pausedAt: Date.now(),
    accumulatedSeconds: session.accumulatedSeconds + elapsed,
  };
}

export function resumeSession(session: ReadingSession): ReadingSession {
  if (!session.isPaused) return session;
  return {
    ...session,
    isPaused: false,
    startTime: Date.now(),
    pausedAt: undefined,
  };
}

export function getElapsedSeconds(session: ReadingSession): number {
  if (session.isPaused) {
    return session.accumulatedSeconds;
  }
  const sinceLast = Math.floor((Date.now() - session.startTime) / 1000);
  return session.accumulatedSeconds + sinceLast;
}

export function formatTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

// ── Date helpers ──────────────────────────────────────────────────────────────

export function todayString(): string {
  return new Date().toISOString().split("T")[0];
}

export function daysBetween(dateA: string, dateB: string): number {
  const a = new Date(dateA).getTime();
  const b = new Date(dateB).getTime();
  return Math.abs(Math.round((b - a) / (1000 * 60 * 60 * 24)));
}

export function isYesterday(dateStr: string): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return dateStr === yesterday.toISOString().split("T")[0];
}

export function isToday(dateStr: string): boolean {
  return dateStr === todayString();
}

// ── Weekly chart data ─────────────────────────────────────────────────────────

export function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split("T")[0]);
  }
  return days;
}

export function dayAbbrev(dateStr: string): string {
  const d = new Date(dateStr);
  return ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"][d.getDay()];
}
