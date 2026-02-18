import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
} from "react-native";
import { useFocusEffect, router } from "expo-router";
import * as Haptics from "expo-haptics";
import { Colors, Radius, Spacing, Typography } from "../../lib/theme";
import {
  getNumber,
  setNumber,
  getString,
  setString,
  getJson,
  setJson,
  getBool,
  setJson as saveJson,
} from "../../lib/storage";
import { getLevel, getXpForNextLevel, getMood, getMoodLabel, XP_PER_MINUTE, WISDOM_PER_MINUTE } from "../../lib/pet";
import {
  createSession,
  pauseSession,
  resumeSession,
  getElapsedSeconds,
  formatTime,
  formatMinutes,
  todayString,
  isToday,
  isYesterday,
  getLast7Days,
} from "../../lib/timer";
import type { ReadingSession, Book, WeeklyEntry } from "../../lib/types";
import OwlMascot from "../../components/OwlMascot";
import TimerRing from "../../components/TimerRing";
import StreakBadge from "../../components/StreakBadge";
import { GENRE_ACCESSORIES } from "../../lib/pet";

export default function ReadTab() {
  const [owlName, setOwlName] = useState("Hoot");
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);

  const [session, setSession] = useState<ReadingSession | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [currentBook, setCurrentBook] = useState<Book | null>(null);

  const [dailyGoal, setDailyGoal] = useState(30);
  const [todayMinutes, setTodayMinutes] = useState(0);
  const [streak, setStreak] = useState(0);
  const [xp, setXp] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionSecondsRef = useRef(0);

  // ── Load state on focus ─────────────────────────────────────────────────────

  useFocusEffect(
    useCallback(() => {
      loadState();
    }, [])
  );

  async function loadState() {
    const done = await getBool("onboardingComplete", false);
    setOnboardingDone(done);
    if (!done) {
      router.replace("/onboarding");
      return;
    }

    const name = (await getString("owlName")) ?? "Hoot";
    setOwlName(name);

    const goal = await getNumber("dailyGoalMinutes", 30);
    setDailyGoal(goal);

    // Reset today's minutes if it's a new day
    const today = todayString();
    const savedDate = await getString("todayDate");
    if (savedDate !== today) {
      await setNumber("todayMinutes", 0);
      await setString("todayDate", today);
      setTodayMinutes(0);
    } else {
      const mins = await getNumber("todayMinutes", 0);
      setTodayMinutes(mins);
    }

    const s = await getNumber("currentStreak", 0);
    setStreak(s);

    const petXp = await getNumber("petXp", 0);
    setXp(petXp);

    // Load active book
    const bookId = await getString("currentBookId");
    if (bookId) {
      const books = await getJson<Book[]>("books", []);
      const found = books.find((b) => b.id === bookId) ?? null;
      setCurrentBook(found);
    }
  }

  // ── Timer tick ──────────────────────────────────────────────────────────────

  useEffect(() => {
    if (session && !session.isPaused) {
      intervalRef.current = setInterval(() => {
        const secs = getElapsedSeconds(session);
        setElapsed(secs);
        sessionSecondsRef.current = secs;
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [session]);

  // ── Timer controls ──────────────────────────────────────────────────────────

  function handleTimerPress() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (!session) {
      // Start new session
      const s = createSession(currentBook?.id ?? null);
      setSession(s);
      setElapsed(0);
    } else if (!session.isPaused) {
      // Pause
      const paused = pauseSession(session);
      setSession(paused);
      setElapsed(getElapsedSeconds(paused));
    } else {
      // Resume
      const resumed = resumeSession(session);
      setSession(resumed);
    }
  }

  async function handleStop() {
    if (!session) return;

    const finalSeconds = getElapsedSeconds(session);
    const minutesRead = Math.floor(finalSeconds / 60);

    if (minutesRead < 1) {
      Alert.alert(
        "Too short!",
        "Read for at least 1 minute to earn XP for Hoot!",
        [{ text: "Keep reading", onPress: () => {} }, { text: "Stop anyway", onPress: () => setSession(null) }]
      );
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Update today minutes
    const newTodayMins = todayMinutes + minutesRead;
    setTodayMinutes(newTodayMins);
    await setNumber("todayMinutes", newTodayMins);
    await setString("todayDate", todayString());

    // Update total
    const total = await getNumber("totalMinutesRead", 0);
    await setNumber("totalMinutesRead", total + minutesRead);

    // Update XP & wisdom
    const gainedXp = minutesRead * XP_PER_MINUTE;
    const gainedWisdom = minutesRead * WISDOM_PER_MINUTE;
    const newXp = xp + gainedXp;
    setXp(newXp);
    await setNumber("petXp", newXp);
    await setNumber("petLevel", getLevel(newXp));
    const currentWisdom = await getNumber("wisdomPoints", 0);
    await setNumber("wisdomPoints", currentWisdom + gainedWisdom);

    // Update streak
    const lastRead = (await getString("lastReadDate")) ?? "";
    const today = todayString();
    if (!isToday(lastRead)) {
      const newStreak = isYesterday(lastRead) ? streak + 1 : 1;
      const longest = await getNumber("longestStreak", 0);
      setStreak(newStreak);
      await setNumber("currentStreak", newStreak);
      if (newStreak > longest) await setNumber("longestStreak", newStreak);
    }
    await setString("lastReadDate", today);

    // Update weekly chart
    const weekly = await getJson<WeeklyEntry[]>("weeklyData", []);
    const last7 = getLast7Days();
    const updated = last7.map((d) => {
      const existing = weekly.find((w) => w.date === d);
      if (d === today) {
        return { date: d, minutes: (existing?.minutes ?? 0) + minutesRead };
      }
      return existing ?? { date: d, minutes: 0 };
    });
    await setJson("weeklyData", updated);

    setSession(null);
    setElapsed(0);

    Alert.alert(
      "Great session! 🦉",
      `You read for ${formatMinutes(minutesRead)}!\n+${gainedXp} XP for ${owlName}!\n+${gainedWisdom} Wisdom Points!`,
      [{ text: "Nice! 🎉" }]
    );
  }

  // ── Derived state ───────────────────────────────────────────────────────────

  if (onboardingDone === null) return null;

  const isRunning = !!session && !session.isPaused;
  const isActive = !!session;
  const level = getLevel(xp);
  const { current: xpCurrent, needed: xpNeeded } = getXpForNextLevel(xp);
  const mood = getMood(isRunning, 0, todayMinutes, dailyGoal);
  const goalSeconds = dailyGoal * 60;
  const todaySeconds = todayMinutes * 60;
  const accessory = currentBook ? GENRE_ACCESSORIES[currentBook.genre] : "none";

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {isRunning ? "Reading time! 📖" : "Ready to read?"}
            </Text>
            <Text style={styles.owlName}>{owlName} the Owl</Text>
          </View>
          <StreakBadge streak={streak} size="sm" />
        </View>

        {/* Owl + Timer section */}
        <View style={styles.timerSection}>
          <OwlMascot mood={mood} accessory={accessory} size={110} animate />

          <Text style={styles.moodLabel}>{getMoodLabel(mood)}</Text>

          {/* Timer ring */}
          <TimerRing
            elapsedSeconds={elapsed}
            goalSeconds={goalSeconds}
            isRunning={isRunning}
            size={220}
          />

          {/* Today's progress */}
          {!isActive && (
            <View style={styles.todayRow}>
              <Text style={styles.todayText}>
                Today: {formatMinutes(todayMinutes)} / {formatMinutes(dailyGoal)}
              </Text>
              {todayMinutes >= dailyGoal && <Text style={styles.goalReached}>🎯 Goal reached!</Text>}
            </View>
          )}

          {/* Timer controls */}
          <View style={styles.controls}>
            <TouchableOpacity
              style={[styles.mainBtn, isRunning && styles.mainBtnPause]}
              onPress={handleTimerPress}
              activeOpacity={0.85}
            >
              <Text style={styles.mainBtnText}>
                {!isActive ? "▶  Start Reading" : isRunning ? "⏸  Pause" : "▶  Resume"}
              </Text>
            </TouchableOpacity>

            {isActive && (
              <TouchableOpacity style={styles.stopBtn} onPress={handleStop}>
                <Text style={styles.stopBtnText}>⏹  Done</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Current book */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📖 Currently Reading</Text>
          {currentBook ? (
            <TouchableOpacity
              onPress={() => router.push({ pathname: "/book-detail", params: { id: currentBook.id } })}
              style={styles.currentBookRow}
            >
              <View style={[styles.bookSpine, { backgroundColor: currentBook.coverColor }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.bookTitle}>{currentBook.title}</Text>
                <Text style={styles.bookAuthor}>by {currentBook.author}</Text>
              </View>
              <Text style={styles.bookProgress}>
                {Math.round((currentBook.currentPage / currentBook.totalPages) * 100)}%
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.addBookBtn} onPress={() => router.push("/add-book")}>
              <Text style={styles.addBookText}>+ Add a book to read</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Pet XP bar */}
        <View style={styles.card}>
          <View style={styles.xpRow}>
            <Text style={styles.cardTitle}>🦉 Level {level}</Text>
            <Text style={styles.xpText}>{xpCurrent}/{xpNeeded} XP</Text>
          </View>
          <View style={styles.xpBar}>
            <View
              style={[
                styles.xpFill,
                { width: `${Math.round((xpCurrent / xpNeeded) * 100)}%` as `${number}%` },
              ]}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, paddingTop: Spacing.md, paddingBottom: 100 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.lg,
  },
  greeting: { ...Typography.caption, color: Colors.textMuted, textTransform: "uppercase", letterSpacing: 0.5 },
  owlName: { ...Typography.title, color: Colors.deepBrown },
  timerSection: { alignItems: "center", marginBottom: Spacing.lg },
  moodLabel: { ...Typography.body, color: Colors.textSecondary, marginTop: 4, marginBottom: Spacing.md },
  todayRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: Spacing.md },
  todayText: { ...Typography.bodyMed, color: Colors.textSecondary },
  goalReached: { ...Typography.bodyMed, color: Colors.forestGreen },
  controls: { gap: Spacing.sm, width: "100%", marginTop: Spacing.md },
  mainBtn: {
    backgroundColor: Colors.deepBrown,
    paddingVertical: 18,
    borderRadius: Radius.md,
    alignItems: "center",
  },
  mainBtnPause: { backgroundColor: Colors.warmAmber },
  mainBtnText: { ...Typography.subtitle, color: Colors.cream, fontWeight: "800" },
  stopBtn: {
    backgroundColor: Colors.surface,
    paddingVertical: 14,
    borderRadius: Radius.md,
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colors.border,
  },
  stopBtnText: { ...Typography.bodyMed, color: Colors.textSecondary },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardTitle: { ...Typography.bodyMed, color: Colors.deepBrown, marginBottom: Spacing.sm, fontWeight: "700" },
  currentBookRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  bookSpine: { width: 6, height: 50, borderRadius: 3 },
  bookTitle: { ...Typography.bodyMed, color: Colors.text },
  bookAuthor: { ...Typography.caption, color: Colors.textMuted },
  bookProgress: { ...Typography.title, color: Colors.warmAmber, fontWeight: "800" },
  addBookBtn: {
    paddingVertical: Spacing.md,
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: "dashed",
    borderRadius: Radius.md,
  },
  addBookText: { ...Typography.bodyMed, color: Colors.textMuted },
  xpRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  xpText: { ...Typography.caption, color: Colors.textMuted },
  xpBar: { height: 8, backgroundColor: Colors.border, borderRadius: Radius.pill, overflow: "hidden" },
  xpFill: { height: "100%", backgroundColor: Colors.warmAmber, borderRadius: Radius.pill },
});
