import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import type { Book } from "../lib/types";
import { progressPercent, pagesLeft, isCompleted } from "../lib/books";
import { GENRE_EMOJI, GENRE_LABELS } from "../lib/books";
import { Colors, Radius, Spacing, Typography } from "../lib/theme";

interface Props {
  book: Book;
  onPress: () => void;
  onLongPress?: () => void;
}

export default function BookCard({ book, onPress, onLongPress }: Props) {
  const progress = progressPercent(book);
  const done = isCompleted(book);
  const left = pagesLeft(book);

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.85}
    >
      {/* Book spine */}
      <View style={[styles.spine, { backgroundColor: book.coverColor }]}>
        <Text style={styles.spineText} numberOfLines={3}>
          {book.title}
        </Text>
      </View>

      {/* Book content */}
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.genreTag}>
            <Text style={styles.genreEmoji}>{GENRE_EMOJI[book.genre]}</Text>
            <Text style={styles.genreLabel}>{GENRE_LABELS[book.genre]}</Text>
          </View>
          {done && <Text style={styles.completedBadge}>✅ Done</Text>}
        </View>

        <Text style={styles.title} numberOfLines={2}>{book.title}</Text>
        <Text style={styles.author} numberOfLines={1}>by {book.author}</Text>

        {/* Progress bar */}
        <View style={styles.progressSection}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progress}%` as `${number}%`,
                  backgroundColor: done ? Colors.forestGreen : Colors.warmAmber,
                },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {done
              ? "Completed! 🎉"
              : `${progress}% · ${left} pages left`}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    marginBottom: Spacing.sm,
    overflow: "hidden",
    shadowColor: Colors.deepBrown,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  spine: {
    width: 36,
    paddingVertical: Spacing.md,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  spineText: {
    color: Colors.cream,
    fontSize: 9,
    fontWeight: "700",
    textAlign: "center",
    writingDirection: "ltr",
    transform: [{ rotate: "180deg" }],
    letterSpacing: 0.5,
  },
  content: {
    flex: 1,
    padding: Spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  genreTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  genreEmoji: {
    fontSize: 12,
  },
  genreLabel: {
    ...Typography.micro,
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  completedBadge: {
    ...Typography.micro,
    color: Colors.forestGreen,
    fontWeight: "700",
  },
  title: {
    ...Typography.bodyMed,
    color: Colors.text,
    marginBottom: 2,
  },
  author: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  progressSection: {
    gap: 4,
  },
  progressBar: {
    height: 5,
    backgroundColor: Colors.border,
    borderRadius: Radius.pill,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: Radius.pill,
  },
  progressText: {
    ...Typography.micro,
    color: Colors.textMuted,
  },
});
