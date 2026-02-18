import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router, useLocalSearchParams, useFocusEffect } from "expo-router";
import { Colors, Radius, Spacing, Typography } from "../lib/theme";
import { getJson, setJson, getString, setString, setNumber, getNumber } from "../lib/storage";
import { progressPercent, isCompleted, pagesLeft, GENRE_LABELS, GENRE_EMOJI } from "../lib/books";
import { XP_PER_PAGE } from "../lib/pet";
import { getLevel } from "../lib/pet";
import type { Book } from "../lib/types";

export default function BookDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [book, setBook] = useState<Book | null>(null);
  const [pageInput, setPageInput] = useState("");
  const [isCurrent, setIsCurrent] = useState(false);
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadBook();
    }, [id])
  );

  async function loadBook() {
    const books = await getJson<Book[]>("books", []);
    const found = books.find((b) => b.id === id) ?? null;
    setBook(found);
    if (found) setPageInput(String(found.currentPage));

    const currentId = await getString("currentBookId");
    setIsCurrent(currentId === id);
  }

  async function handleUpdatePage() {
    if (!book) return;
    const newPage = Math.max(0, Math.min(book.totalPages, parseInt(pageInput, 10) || 0));
    const diff = Math.max(0, newPage - book.currentPage);

    setSaving(true);
    try {
      const books = await getJson<Book[]>("books", []);
      const idx = books.findIndex((b) => b.id === id);
      if (idx === -1) return;

      const isNowComplete = newPage >= book.totalPages && !book.completedAt;
      books[idx] = {
        ...books[idx],
        currentPage: newPage,
        ...(isNowComplete ? { completedAt: Date.now() } : {}),
      };
      await setJson("books", books);

      // Award XP for pages read
      if (diff > 0) {
        const gainedXp = diff * XP_PER_PAGE;
        const currentXp = await getNumber("petXp", 0);
        const newXp = currentXp + gainedXp;
        await setNumber("petXp", newXp);
        await setNumber("petLevel", getLevel(newXp));
      }

      // Count completed books
      if (isNowComplete) {
        const completed = await getNumber("totalBooksCompleted", 0);
        await setNumber("totalBooksCompleted", completed + 1);
        Alert.alert(
          "🎉 Book Completed!",
          `You've finished "${book.title}"! Amazing job! Hoot is so proud of you!`,
          [{ text: "Yay! 🦉" }]
        );
      }

      setBook(books[idx]);
    } finally {
      setSaving(false);
    }
  }

  async function handleSetCurrent() {
    if (!book) return;
    await setString("currentBookId", book.id);
    setIsCurrent(true);
    Alert.alert("📖 Set as current!", `"${book.title}" is now your active book.`);
  }

  if (!book) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loadingContainer}>
          <Text>Loading…</Text>
        </View>
      </SafeAreaView>
    );
  }

  const progress = progressPercent(book);
  const done = isCompleted(book);
  const left = pagesLeft(book);

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle} numberOfLines={1}>{book.title}</Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Book header card */}
          <View style={styles.bookHeaderCard}>
            <View style={[styles.bookCover, { backgroundColor: book.coverColor }]}>
              <Text style={styles.bookCoverText} numberOfLines={5}>{book.title}</Text>
              <Text style={styles.bookCoverAuthor} numberOfLines={2}>{book.author}</Text>
            </View>
            <View style={styles.bookMeta}>
              <Text style={styles.bookTitle}>{book.title}</Text>
              <Text style={styles.bookAuthor}>by {book.author}</Text>
              <View style={styles.genreTag}>
                <Text>{GENRE_EMOJI[book.genre]}</Text>
                <Text style={styles.genreLabel}>{GENRE_LABELS[book.genre]}</Text>
              </View>
              {done && (
                <View style={styles.completedBadge}>
                  <Text style={styles.completedText}>✅ Completed!</Text>
                </View>
              )}
              {isCurrent && !done && (
                <View style={styles.currentBadge}>
                  <Text style={styles.currentText}>📖 Reading now</Text>
                </View>
              )}
            </View>
          </View>

          {/* Progress */}
          <View style={styles.card}>
            <View style={styles.progressHeader}>
              <Text style={styles.cardTitle}>Reading Progress</Text>
              <Text style={styles.progressPercent}>{progress}%</Text>
            </View>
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
            <Text style={styles.progressSubtext}>
              {book.currentPage} of {book.totalPages} pages
              {!done && ` · ${left} pages left`}
            </Text>
          </View>

          {/* Update progress */}
          {!done && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>📝 Update Progress</Text>
              <View style={styles.pageInputRow}>
                <TextInput
                  style={styles.pageInput}
                  value={pageInput}
                  onChangeText={setPageInput}
                  keyboardType="numeric"
                  maxLength={5}
                  placeholder={String(book.currentPage)}
                  placeholderTextColor={Colors.textMuted}
                />
                <Text style={styles.pageInputLabel}>/ {book.totalPages} pages</Text>
              </View>
              <TouchableOpacity
                style={[styles.updateBtn, saving && { opacity: 0.7 }]}
                onPress={handleUpdatePage}
                disabled={saving}
              >
                <Text style={styles.updateBtnText}>
                  {saving ? "Saving…" : "Update Progress"}
                </Text>
              </TouchableOpacity>
              <Text style={styles.xpHint}>
                📖 You earn {XP_PER_PAGE} XP per page read!
              </Text>
            </View>
          )}

          {/* Set as current */}
          {!isCurrent && !done && (
            <TouchableOpacity style={styles.setCurrentBtn} onPress={handleSetCurrent}>
              <Text style={styles.setCurrentText}>📖 Set as Current Book</Text>
            </TouchableOpacity>
          )}

          {/* Book info */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📋 Book Info</Text>
            <InfoRow label="Added" value={new Date(book.addedAt).toLocaleDateString()} />
            <InfoRow label="Total Pages" value={String(book.totalPages)} />
            <InfoRow label="Genre" value={`${GENRE_EMOJI[book.genre]} ${GENRE_LABELS[book.genre]}`} />
            {book.completedAt && (
              <InfoRow label="Completed" value={new Date(book.completedAt).toLocaleDateString()} />
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={infoStyles.row}>
      <Text style={infoStyles.label}>{label}</Text>
      <Text style={infoStyles.value}>{value}</Text>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderBottomWidth: 1, borderColor: Colors.border },
  label: { ...Typography.body, color: Colors.textSecondary },
  value: { ...Typography.bodyMed, color: Colors.text },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, alignItems: "center", justifyContent: "center" },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  modalTitle: { ...Typography.bodyMed, color: Colors.deepBrown, fontWeight: "700", flex: 1, textAlign: "center" },
  backText: { ...Typography.body, color: Colors.textSecondary, width: 60 },
  scroll: { padding: Spacing.lg, paddingBottom: 100 },
  bookHeaderCard: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bookCover: {
    width: 90,
    minHeight: 130,
    borderRadius: 6,
    padding: 8,
    justifyContent: "flex-start",
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  bookCoverText: { color: "rgba(255,255,255,0.9)", fontSize: 9, fontWeight: "700", lineHeight: 13, marginBottom: 6 },
  bookCoverAuthor: { color: "rgba(255,255,255,0.7)", fontSize: 8, lineHeight: 11 },
  bookMeta: { flex: 1, justifyContent: "center", gap: 4 },
  bookTitle: { ...Typography.bodyMed, color: Colors.deepBrown, fontWeight: "700" },
  bookAuthor: { ...Typography.caption, color: Colors.textMuted },
  genreTag: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 },
  genreLabel: { ...Typography.captionBold, color: Colors.textSecondary },
  completedBadge: { backgroundColor: Colors.forestGreen + "20", paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.pill, alignSelf: "flex-start", marginTop: 4 },
  completedText: { ...Typography.captionBold, color: Colors.forestGreen },
  currentBadge: { backgroundColor: Colors.warmAmber + "20", paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.pill, alignSelf: "flex-start", marginTop: 4 },
  currentText: { ...Typography.captionBold, color: Colors.deepBrown },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardTitle: { ...Typography.bodyMed, color: Colors.deepBrown, fontWeight: "700", marginBottom: Spacing.sm },
  progressHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.sm },
  progressPercent: { ...Typography.title, color: Colors.warmAmber, fontWeight: "800" },
  progressBar: { height: 10, backgroundColor: Colors.border, borderRadius: Radius.pill, overflow: "hidden", marginBottom: 6 },
  progressFill: { height: "100%", borderRadius: Radius.pill },
  progressSubtext: { ...Typography.caption, color: Colors.textMuted },
  pageInputRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm, marginBottom: Spacing.md },
  pageInput: {
    flex: 1,
    backgroundColor: Colors.background,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    ...Typography.title,
    color: Colors.deepBrown,
    textAlign: "center",
  },
  pageInputLabel: { ...Typography.body, color: Colors.textSecondary },
  updateBtn: {
    backgroundColor: Colors.deepBrown,
    paddingVertical: 14,
    borderRadius: Radius.md,
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  updateBtnText: { ...Typography.bodyMed, color: Colors.cream, fontWeight: "700" },
  xpHint: { ...Typography.caption, color: Colors.textMuted, textAlign: "center" },
  setCurrentBtn: {
    backgroundColor: Colors.warmAmber + "20",
    borderWidth: 1,
    borderColor: Colors.warmAmber,
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  setCurrentText: { ...Typography.bodyMed, color: Colors.deepBrown, fontWeight: "700" },
});
