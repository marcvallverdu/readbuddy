import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { Colors, Radius, Spacing, Typography } from "../../lib/theme";
import { getNumber, getString, getJson } from "../../lib/storage";
import { formatMinutes, getLast7Days, dayAbbrev, todayString } from "../../lib/timer";
import { getLevel, LEVEL_NAMES } from "../../lib/pet";
import type { WeeklyEntry } from "../../lib/types";
import StreakBadge from "../../components/StreakBadge";

export default function StatsTab() {
  const [totalMinutes, setTotalMinutes] = useState(0);
  const [totalBooks, setTotalBooks] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);
  const [todayMinutes, setTodayMinutes] = useState(0);
  const [dailyGoal, setDailyGoal] = useState(30);
  const [weeklyData, setWeeklyData] = useState<WeeklyEntry[]>([]);
  const [xp, setXp] = useState(0);
  const [wisdomPoints, setWisdomPoints] = useState(0);
  const [collectedFacts, setCollectedFacts] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  async function loadStats() {
    const total = await getNumber("totalMinutesRead", 0);
    setTotalMinutes(total);

    const books = await getNumber("totalBooksCompleted", 0);
    setTotalBooks(books);

    const cs = await getNumber("currentStreak", 0);
    setCurrentStreak(cs);

    const ls = await getNumber("longestStreak", 0);
    setLongestStreak(ls);

    const goal = await getNumber("dailyGoalMinutes", 30);
    setDailyGoal(goal);

    const savedDate = await getString("todayDate");
    const today = todayString();
    const mins = savedDate === today ? await getNumber("todayMinutes", 0) : 0;
    setTodayMinutes(mins);

    const petXp = await getNumber("petXp", 0);
    setXp(petXp);

    const wp = await getNumber("wisdomPoints", 0);
    setWisdomPoints(wp);

    const facts = await getJson<string[]>("collectedFacts", []);
    setCollectedFacts(facts.length);

    const raw = await getJson<WeeklyEntry[]>("weeklyData", []);
    const days = getLast7Days();
    const filled = days.map((d) => raw.find((w) => w.date === d) ?? { date: d, minutes: 0 });
    setWeeklyData(filled);
  }

  const level = getLevel(xp);
  const levelName = LEVEL_NAMES[level - 1];
  const maxWeekly = Math.max(...weeklyData.map((d) => d.minutes), dailyGoal, 1);
  const weekTotal = weeklyData.reduce((acc, d) => acc + d.minutes, 0);
  const weekAvg = Math.round(weekTotal / 7);
  const todayProgress = Math.min(1, todayMinutes / dailyGoal);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={styles.headerSub}>Your Reading</Text>
        <Text style={styles.headerTitle}>📊 Stats</Text>

        {/* Today's progress */}
        <View style={styles.todayCard}>
          <View style={styles.todayHeader}>
            <Text style={styles.todayLabel}>Today's Progress</Text>
            <Text style={styles.todayValue}>
              {todayMinutes}m / {dailyGoal}m
            </Text>
          </View>
          <View style={styles.bigProgressBar}>
            <View
              style={[
                styles.bigProgressFill,
                {
                  width: `${Math.round(todayProgress * 100)}%` as `${number}%`,
                  backgroundColor:
                    todayProgress >= 1 ? Colors.forestGreen : Colors.warmAmber,
                },
              ]}
            />
          </View>
          {todayProgress >= 1 && (
            <Text style={styles.goalReached}>🎯 Daily goal reached! Great job!</Text>
          )}
        </View>

        {/* Streak */}
        <View style={styles.streakSection}>
          <StreakBadge streak={currentStreak} size="lg" />
        </View>

        {/* Key stats grid */}
        <View style={styles.grid}>
          <StatCard emoji="⏱️" label="Total Reading Time" value={formatMinutes(totalMinutes)} />
          <StatCard emoji="📚" label="Books Completed" value={`${totalBooks}`} />
          <StatCard emoji="🔥" label="Current Streak" value={`${currentStreak} days`} />
          <StatCard emoji="🏆" label="Longest Streak" value={`${longestStreak} days`} />
          <StatCard emoji="⭐" label="Owl Level" value={`${level} — ${levelName}`} />
          <StatCard emoji="💡" label="Wisdom Points" value={`${wisdomPoints} pts`} />
          <StatCard emoji="🎓" label="Facts Unlocked" value={`${collectedFacts}`} />
          <StatCard emoji="📖" label="This Week" value={formatMinutes(weekTotal)} />
        </View>

        {/* Weekly chart */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>📅 Last 7 Days</Text>
          <View style={styles.chart}>
            {weeklyData.map((day) => {
              const barH = Math.max(4, Math.round((day.minutes / maxWeekly) * 120));
              const isGoalMet = day.minutes >= dailyGoal;
              const isToday = day.date === todayString();
              return (
                <View key={day.date} style={styles.barColumn}>
                  <Text style={styles.barMinutes}>
                    {day.minutes > 0 ? `${day.minutes}m` : ""}
                  </Text>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: barH,
                        backgroundColor: isGoalMet
                          ? Colors.forestGreen
                          : isToday
                          ? Colors.warmAmber
                          : Colors.border,
                      },
                    ]}
                  />
                  <Text style={[styles.barLabel, isToday && styles.barLabelToday]}>
                    {dayAbbrev(day.date)}
                  </Text>
                </View>
              );
            })}
          </View>
          <View style={styles.chartLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: Colors.forestGreen }]} />
              <Text style={styles.legendText}>Goal met</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: Colors.warmAmber }]} />
              <Text style={styles.legendText}>Today</Text>
            </View>
            <Text style={styles.weekAvg}>Avg: {weekAvg}m/day</Text>
          </View>
        </View>

        {/* Reading pace */}
        {totalMinutes > 0 && (
          <View style={styles.paceCard}>
            <Text style={styles.paceTitle}>📖 Reading Insights</Text>
            <Text style={styles.paceStat}>
              At your current pace, you read approximately{" "}
              <Text style={styles.paceHighlight}>{formatMinutes(weekAvg * 30)}</Text> per month.
            </Text>
            {totalBooks > 0 && (
              <Text style={styles.paceStat}>
                Average time per book:{" "}
                <Text style={styles.paceHighlight}>
                  {formatMinutes(Math.round(totalMinutes / totalBooks))}
                </Text>
              </Text>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({
  emoji,
  label,
  value,
}: {
  emoji: string;
  label: string;
  value: string;
}) {
  return (
    <View style={statStyles.card}>
      <Text style={statStyles.emoji}>{emoji}</Text>
      <Text style={statStyles.value} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: "46%",
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 4,
  },
  emoji: { fontSize: 24 },
  value: { ...Typography.subtitle, color: Colors.deepBrown, fontWeight: "700", textAlign: "center" },
  label: { ...Typography.micro, color: Colors.textMuted, textAlign: "center" },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, paddingTop: Spacing.md, paddingBottom: 100 },
  headerSub: { ...Typography.caption, color: Colors.textMuted, textTransform: "uppercase", letterSpacing: 0.5 },
  headerTitle: { ...Typography.displayM, color: Colors.deepBrown, marginBottom: Spacing.lg },
  todayCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  todayHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.sm },
  todayLabel: { ...Typography.bodyMed, color: Colors.deepBrown },
  todayValue: { ...Typography.subtitle, color: Colors.warmAmber },
  bigProgressBar: { height: 12, backgroundColor: Colors.border, borderRadius: Radius.pill, overflow: "hidden" },
  bigProgressFill: { height: "100%", borderRadius: Radius.pill },
  goalReached: { ...Typography.captionBold, color: Colors.forestGreen, marginTop: Spacing.sm },
  streakSection: { alignItems: "center", marginBottom: Spacing.md },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm, marginBottom: Spacing.md },
  chartCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chartTitle: { ...Typography.bodyMed, color: Colors.deepBrown, fontWeight: "700", marginBottom: Spacing.md },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 140,
    paddingBottom: 24,
  },
  barColumn: { flex: 1, alignItems: "center", gap: 4, justifyContent: "flex-end" },
  barMinutes: { ...Typography.micro, color: Colors.textMuted, fontSize: 9 },
  bar: { width: "70%", borderRadius: 4, minHeight: 4 },
  barLabel: { ...Typography.micro, color: Colors.textMuted },
  barLabelToday: { color: Colors.warmAmber, fontWeight: "700" },
  chartLegend: { flexDirection: "row", alignItems: "center", gap: Spacing.md, marginTop: Spacing.sm },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { ...Typography.micro, color: Colors.textMuted },
  paceCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  paceTitle: { ...Typography.bodyMed, color: Colors.deepBrown, fontWeight: "700", marginBottom: Spacing.sm },
  paceStat: { ...Typography.body, color: Colors.textSecondary, lineHeight: 24, marginBottom: Spacing.xs },
  paceHighlight: { color: Colors.warmAmber, fontWeight: "700" },
  weekAvg: { ...Typography.micro, color: Colors.textMuted, marginLeft: "auto" },
});
