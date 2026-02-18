import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import type { WisdomFact } from "../lib/types";
import { Colors, Radius, Spacing, Typography } from "../lib/theme";

interface Props {
  fact: WisdomFact;
  isCollected?: boolean;
  onCollect?: () => void;
  wisdomPoints?: number;
}

export default function WisdomCard({ fact, isCollected, onCollect, wisdomPoints = 0 }: Props) {
  const canAfford = wisdomPoints >= fact.pointsCost;

  return (
    <View style={[styles.card, isCollected && styles.cardCollected]}>
      <View style={styles.bulbRow}>
        <Text style={styles.bulb}>{isCollected ? "💡" : "🔒"}</Text>
        <View style={styles.costBadge}>
          <Text style={styles.costText}>{fact.pointsCost} WP</Text>
        </View>
      </View>

      <Text style={[styles.factText, !isCollected && styles.factBlur]}>
        {isCollected ? fact.fact : "Keep reading to unlock this wisdom..."}
      </Text>

      {!isCollected && onCollect && (
        <TouchableOpacity
          style={[styles.unlockBtn, !canAfford && styles.unlockBtnDisabled]}
          onPress={canAfford ? onCollect : undefined}
          activeOpacity={0.8}
        >
          <Text style={styles.unlockBtnText}>
            {canAfford ? `Unlock for ${fact.pointsCost} WP` : `Need ${fact.pointsCost - wisdomPoints} more WP`}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.deepBrown,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  cardCollected: {
    borderColor: Colors.warmAmber,
    backgroundColor: "#FFFEF0",
  },
  bulbRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.sm,
  },
  bulb: {
    fontSize: 24,
  },
  costBadge: {
    backgroundColor: Colors.warmAmber,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  costText: {
    ...Typography.captionBold,
    color: Colors.deepBrown,
  },
  factText: {
    ...Typography.body,
    color: Colors.text,
    lineHeight: 24,
  },
  factBlur: {
    color: Colors.textMuted,
    fontStyle: "italic",
  },
  unlockBtn: {
    marginTop: Spacing.md,
    backgroundColor: Colors.warmAmber,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    alignItems: "center",
  },
  unlockBtnDisabled: {
    backgroundColor: Colors.border,
  },
  unlockBtnText: {
    ...Typography.bodyMed,
    color: Colors.deepBrown,
    fontWeight: "700",
  },
});
