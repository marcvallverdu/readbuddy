import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useFocusEffect, router } from "expo-router";
import { Colors, Radius, Spacing, Typography } from "../../lib/theme";
import { getNumber, getString, setString, getJson } from "../../lib/storage";
import {
  getLevel,
  getXpForNextLevel,
  getMood,
  getMoodLabel,
  getMoodEmoji,
  LEVEL_NAMES,
  ACCESSORY_LABEL,
  LEVEL_THRESHOLDS,
} from "../../lib/pet";
import { formatMinutes, todayString } from "../../lib/timer";
import OwlMascot from "../../components/OwlMascot";
import StreakBadge from "../../components/StreakBadge";
import type { Book, WeeklyEntry } from "../../lib/types";
import { GENRE_ACCESSORIES } from "../../lib/pet";
import { getRandomUnlockedFact } from "../../lib/wisdom";

export default function HootTab() {
  const [owlName, setOwlNameState] = useState("Hoot");
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [wisdomPoints, setWisdomPoints] = useState(0);
  const [collectedFacts, setCollectedFacts] = useState<string[]>([]);
  const [todayMinutes, setTodayMinutes] = useState(0);
  const [dailyGoal, setDailyGoal] = useState(30);
  const [daysSinceRead, setDaysSinceRead] = useState(0);
  const [currentBook, setCurrentBook] = useState<Book | null>(null);
  const [randomFact, setRandomFact] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadState();
    }, [])
  );

  async function loadState() {
    const name = (await getString("owlName")) ?? "Hoot";
    setOwlNameState(name);

    const petXp = await getNumber("petXp", 0);
    setXp(petXp);

    const s = await getNumber("currentStreak", 0);
    setStreak(s);

    const wp = await getNumber("wisdomPoints", 0);
    setWisdomPoints(wp);

    const facts = await getJson<string[]>("collectedFacts", []);
    setCollectedFacts(facts);

    const goal = await getNumber("dailyGoalMinutes", 30);
    setDailyGoal(goal);

    const savedDate = await getString("todayDate");
    const today = todayString();
    const mins = savedDate === today ? await getNumber("todayMinutes", 0) : 0;
    setTodayMinutes(mins);

    const lastRead = (await getString("lastReadDate")) ?? "";
    if (lastRead) {
      const diff = Math.floor(
        (Date.now() - new Date(lastRead).getTime()) / (1000 * 60 * 60 * 24)
      );
      setDaysSinceRead(diff);
    } else {
      setDaysSinceRead(99);
    }

    const bookId = await getString("currentBookId");
    if (bookId) {
      const books = await getJson<Book[]>("books", []);
      setCurrentBook(books.find((b) => b.id === bookId) ?? null);
    }

    const fact = getRandomUnlockedFact(facts);
    setRandomFact(fact?.fact ?? null);
  }

  function handleRenameOwl() {
    Alert.prompt(
      "Rename your owl",
      `Current name: ${owlName}`,
      async (name) => {
        if (!name?.trim()) return;
        const trimmed = name.trim().slice(0, 20);
        await setString("owlName", trimmed);
        setOwlNameState(trimmed);
      },
      "plain-text",
      owlName
    );
  }

  const level = getLevel(xp);
  const { current: xpCurrent, needed: xpNeeded } = getXpForNextLevel(xp);
  const xpPercent = Math.round((xpCurrent / xpNeeded) * 100);
  const mood = getMood(false, daysSinceRead, todayMinutes, dailyGoal);
  const levelName = LEVEL_NAMES[level - 1];
  const accessory = currentBook ? GENRE_ACCESSORIES[currentBook.genre] : "none";
  const nextLevelXp = level < 10 ? LEVEL_THRESHOLDS[level] : null;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerSub}>Your Companion</Text>
            <Text style={styles.headerTitle}>🦉 {owlName}</Text>
          </View>
          <TouchableOpacity style={styles.renameBtn} onPress={handleRenameOwl}>
            <Text style={styles.renameBtnText}>✏️ Rename</Text>
          </TouchableOpacity>
        </View>

        {/* Owl showcase */}
        <View style={styles.owlCard}>
          <OwlMascot mood={mood} accessory={accessory} size={150} animate />
          <Text style={styles.moodEmoji}>{getMoodEmoji(mood)}</Text>
          <Text style={styles.moodLabel}>{getMoodLabel(mood)}</Text>
          {accessory !== "none" && (
            <View style={styles.accessoryBadge}>
              <Text style={styles.accessoryText}>{ACCESSORY_LABEL[accessory]}</Text>
            </View>
          )}
        </View>

        {/* Level & XP */}
        <View style={styles.card}>
          <View style={styles.levelRow}>
            <View>
              <Text style={styles.levelNum}>Level {level}</Text>
              <Text style={styles.levelName}>{levelName}</Text>
            </View>
            <Text style={styles.xpBig}>{xp.toLocaleString()} XP</Text>
          </View>
          <View style={styles.xpBarWrap}>
            <View style={styles.xpBar}>
              <View style={[styles.xpFill, { width: `${xpPercent}%` as `${number}%` }]} />
            </View>
            <Text style={styles.xpCaption}>
              {xpCurrent}/{xpNeeded} XP to Level {Math.min(level + 1, 10)}
            </Text>
          </View>
        </View>

        {/* Stats grid */}
        <View style={styles.statsGrid}>
          <StatBox label="Day Streak" value={`${streak}🔥`} />
          <StatBox label="Wisdom Points" value={`${wisdomPoints}💡`} />
          <StatBox label="Facts Collected" value={`${collectedFacts.length}📚`} />
          <StatBox label="Today" value={`${todayMinutes}m 📖`} />
        </View>

        {/* Streak */}
        <View style={styles.streakSection}>
          <StreakBadge streak={streak} size="lg" />
        </View>

        {/* Random fact */}
        {randomFact && (
          <View style={styles.factCard}>
            <Text style={styles.factTitle}>💡 Wisdom from your collection</Text>
            <Text style={styles.factText}>{randomFact}</Text>
          </View>
        )}

        {/* Wisdom button */}
        <TouchableOpacity
          style={styles.wisdomBtn}
          onPress={() => router.push("/wisdom")}
          activeOpacity={0.85}
        >
          <Text style={styles.wisdomBtnEmoji}>💡</Text>
          <View>
            <Text style={styles.wisdomBtnTitle}>Wisdom Collection</Text>
            <Text style={styles.wisdomBtnSub}>{wisdomPoints} points · {collectedFacts.length} facts unlocked</Text>
          </View>
          <Text style={styles.wisdomBtnArrow}>→</Text>
        </TouchableOpacity>

        {/* Level roadmap */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🗺️ Level Journey</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.levelList}>
              {LEVEL_NAMES.map((name, i) => {
                const lvl = i + 1;
                const done = lvl < level;
                const active = lvl === level;
                return (
                  <View key={lvl} style={[styles.levelItem, active && styles.levelItemActive, done && styles.levelItemDone]}>
                    <Text style={[styles.levelItemNum, active && { color: Colors.cream }, done && { color: Colors.cream }]}>
                      {lvl}
                    </Text>
                    <Text style={[styles.levelItemName, active && { color: Colors.cream }, done && { color: Colors.cream }]} numberOfLines={2}>
                      {name}
                    </Text>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <View style={statStyles.box}>
      <Text style={statStyles.value}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  box: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  value: { ...Typography.title, color: Colors.deepBrown, marginBottom: 4 },
  label: { ...Typography.micro, color: Colors.textMuted, textAlign: "center" },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, paddingTop: Spacing.md, paddingBottom: 100 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: Spacing.lg },
  headerSub: { ...Typography.caption, color: Colors.textMuted, textTransform: "uppercase", letterSpacing: 0.5 },
  headerTitle: { ...Typography.displayM, color: Colors.deepBrown },
  renameBtn: { backgroundColor: Colors.surface, paddingHorizontal: 12, paddingVertical: 8, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border },
  renameBtnText: { ...Typography.caption, color: Colors.textSecondary, fontWeight: "600" },
  owlCard: {
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  moodEmoji: { fontSize: 32, marginTop: Spacing.md },
  moodLabel: { ...Typography.bodyMed, color: Colors.textSecondary, marginTop: 4 },
  accessoryBadge: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.warmAmber + "30",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.warmAmber + "60",
  },
  accessoryText: { ...Typography.captionBold, color: Colors.deepBrown },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardTitle: { ...Typography.bodyMed, color: Colors.deepBrown, marginBottom: Spacing.sm, fontWeight: "700" },
  levelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: Spacing.sm },
  levelNum: { ...Typography.displayM, color: Colors.deepBrown },
  levelName: { ...Typography.caption, color: Colors.textMuted },
  xpBig: { ...Typography.subtitle, color: Colors.warmAmber },
  xpBarWrap: { gap: 4 },
  xpBar: { height: 10, backgroundColor: Colors.border, borderRadius: Radius.pill, overflow: "hidden" },
  xpFill: { height: "100%", backgroundColor: Colors.warmAmber, borderRadius: Radius.pill },
  xpCaption: { ...Typography.micro, color: Colors.textMuted },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm, marginBottom: Spacing.sm },
  streakSection: { alignItems: "center", marginBottom: Spacing.md },
  factCard: {
    backgroundColor: "#FFFEF0",
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.softGold,
  },
  factTitle: { ...Typography.captionBold, color: Colors.textMuted, marginBottom: Spacing.sm },
  factText: { ...Typography.body, color: Colors.text, lineHeight: 24, fontStyle: "italic" },
  wisdomBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.deepBrown,
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  wisdomBtnEmoji: { fontSize: 28 },
  wisdomBtnTitle: { ...Typography.bodyMed, color: Colors.cream, fontWeight: "700" },
  wisdomBtnSub: { ...Typography.caption, color: Colors.warmAmber },
  wisdomBtnArrow: { ...Typography.title, color: Colors.warmAmber, marginLeft: "auto" },
  levelList: { flexDirection: "row", gap: 8 },
  levelItem: {
    width: 80,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
    backgroundColor: Colors.border,
    alignItems: "center",
  },
  levelItemActive: { backgroundColor: Colors.warmAmber },
  levelItemDone: { backgroundColor: Colors.forestGreen },
  levelItemNum: { ...Typography.captionBold, color: Colors.textSecondary },
  levelItemName: { ...Typography.micro, color: Colors.textSecondary, textAlign: "center", marginTop: 2 },
});
