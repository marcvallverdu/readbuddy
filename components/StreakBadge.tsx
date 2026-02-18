import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors, Radius, Typography } from "../lib/theme";

interface Props {
  streak: number;
  size?: "sm" | "md" | "lg";
}

function getStreakEmoji(streak: number): string {
  if (streak >= 30) return "🏆";
  if (streak >= 14) return "⚡";
  if (streak >= 7) return "🔥";
  if (streak >= 3) return "✨";
  return "📅";
}

function getStreakLabel(streak: number): string {
  if (streak === 0) return "Start your streak!";
  if (streak === 1) return "Day 1 — keep it up!";
  if (streak >= 30) return `${streak} days — Legendary!`;
  if (streak >= 14) return `${streak} days — On fire!`;
  if (streak >= 7) return `${streak} days — Great habit!`;
  return `${streak} day${streak !== 1 ? "s" : ""} streak`;
}

export default function StreakBadge({ streak, size = "md" }: Props) {
  const isLg = size === "lg";
  const isSm = size === "sm";

  return (
    <View style={[styles.badge, isSm && styles.badgeSm, isLg && styles.badgeLg]}>
      <Text style={[styles.emoji, isSm && { fontSize: 14 }, isLg && { fontSize: 28 }]}>
        {getStreakEmoji(streak)}
      </Text>
      <Text style={[styles.label, isSm && Typography.micro, isLg && Typography.subtitle]}>
        {getStreakLabel(streak)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.warmAmber + "30",
    borderRadius: Radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.warmAmber + "60",
  },
  badgeSm: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeLg: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  emoji: {
    fontSize: 18,
  },
  label: {
    ...Typography.bodyMed,
    color: Colors.deepBrown,
  },
});
