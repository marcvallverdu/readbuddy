import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { Colors, Radius, Spacing, Typography } from "../lib/theme";
import { getJson, setJson, getString, setString } from "../lib/storage";
import { createBook, GENRE_LABELS, GENRE_EMOJI, COVER_COLORS } from "../lib/books";
import type { Genre, Book } from "../lib/types";

const GENRES: Genre[] = [
  "fiction", "non-fiction", "mystery", "sci-fi", "romance",
  "fantasy", "biography", "history", "self-help", "other",
];

export default function AddBookScreen() {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [genre, setGenre] = useState<Genre>("fiction");
  const [pages, setPages] = useState("");
  const [coverColor, setCoverColor] = useState(COVER_COLORS[0]);
  const [setAsCurrent, setSetAsCurrent] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!title.trim()) {
      Alert.alert("Missing title", "Please enter the book title.");
      return;
    }
    if (!author.trim()) {
      Alert.alert("Missing author", "Please enter the author's name.");
      return;
    }
    const totalPages = parseInt(pages, 10) || 200;

    setSaving(true);
    try {
      const book = createBook(title, author, genre, totalPages);
      book.coverColor = coverColor;

      const books = await getJson<Book[]>("books", []);
      books.unshift(book);
      await setJson("books", books);

      if (setAsCurrent) {
        await setString("currentBookId", book.id);
      }

      router.back();
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Failed to save book. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Add a Book</Text>
          <TouchableOpacity onPress={handleSave} disabled={saving}>
            <Text style={[styles.saveText, saving && { opacity: 0.5 }]}>
              {saving ? "Saving…" : "Save"}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Book preview */}
          <View style={styles.previewRow}>
            <View style={[styles.bookPreview, { backgroundColor: coverColor }]}>
              <Text style={styles.bookPreviewText} numberOfLines={4}>
                {title || "Your Book Title"}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.previewTitle}>{title || "Untitled Book"}</Text>
              <Text style={styles.previewAuthor}>{author || "Author"}</Text>
              <Text style={styles.previewGenre}>{GENRE_EMOJI[genre]} {GENRE_LABELS[genre]}</Text>
            </View>
          </View>

          {/* Fields */}
          <Field label="Book Title *">
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. The Midnight Library"
              placeholderTextColor={Colors.textMuted}
              autoFocus
              maxLength={100}
            />
          </Field>

          <Field label="Author *">
            <TextInput
              style={styles.input}
              value={author}
              onChangeText={setAuthor}
              placeholder="e.g. Matt Haig"
              placeholderTextColor={Colors.textMuted}
              maxLength={100}
            />
          </Field>

          <Field label="Total Pages">
            <TextInput
              style={styles.input}
              value={pages}
              onChangeText={(t) => setPages(t.replace(/[^0-9]/g, ""))}
              placeholder="e.g. 304"
              placeholderTextColor={Colors.textMuted}
              keyboardType="numeric"
              maxLength={5}
            />
          </Field>

          {/* Genre picker */}
          <Field label="Genre">
            <View style={styles.genreGrid}>
              {GENRES.map((g) => (
                <TouchableOpacity
                  key={g}
                  style={[styles.genreChip, genre === g && styles.genreChipActive]}
                  onPress={() => setGenre(g)}
                >
                  <Text style={styles.genreEmoji}>{GENRE_EMOJI[g]}</Text>
                  <Text
                    style={[
                      styles.genreText,
                      genre === g && styles.genreTextActive,
                    ]}
                  >
                    {GENRE_LABELS[g]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Field>

          {/* Cover color */}
          <Field label="Cover Colour">
            <View style={styles.colorRow}>
              {COVER_COLORS.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.colorDot,
                    { backgroundColor: c },
                    coverColor === c && styles.colorDotSelected,
                  ]}
                  onPress={() => setCoverColor(c)}
                />
              ))}
            </View>
          </Field>

          {/* Set as current */}
          <TouchableOpacity
            style={styles.currentToggle}
            onPress={() => setSetAsCurrent((v) => !v)}
          >
            <View style={[styles.checkbox, setAsCurrent && styles.checkboxActive]}>
              {setAsCurrent && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.currentToggleText}>
              Set as my current book (I'm reading this now)
            </Text>
          </TouchableOpacity>

          {/* Owl hint */}
          <View style={styles.hintCard}>
            <Text style={styles.hintText}>
              🦉 Hoot will wear special accessories based on your book's genre! Choose{" "}
              <Text style={{ fontWeight: "700" }}>Mystery</Text> for a detective hat,{" "}
              <Text style={{ fontWeight: "700" }}>Sci-Fi</Text> for a space helmet, and more!
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={fieldStyles.group}>
      <Text style={fieldStyles.label}>{label}</Text>
      {children}
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  group: { marginBottom: Spacing.md },
  label: { ...Typography.captionBold, color: Colors.textSecondary, marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.md,
    paddingTop: Spacing.sm,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  modalTitle: { ...Typography.bodyMed, color: Colors.deepBrown, fontWeight: "700" },
  cancelText: { ...Typography.body, color: Colors.textSecondary },
  saveText: { ...Typography.bodyMed, color: Colors.warmAmber, fontWeight: "700" },
  scroll: { padding: Spacing.lg, paddingBottom: 100 },
  previewRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
    alignItems: "center",
  },
  bookPreview: {
    width: 70,
    height: 100,
    borderRadius: 4,
    padding: 6,
    justifyContent: "flex-start",
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  bookPreviewText: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 8,
    fontWeight: "700",
    lineHeight: 11,
  },
  previewTitle: { ...Typography.bodyMed, color: Colors.deepBrown, marginBottom: 2 },
  previewAuthor: { ...Typography.caption, color: Colors.textMuted, marginBottom: 4 },
  previewGenre: { ...Typography.caption, color: Colors.textSecondary },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    ...Typography.body,
    color: Colors.text,
  },
  genreGrid: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm },
  genreChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  genreChipActive: { backgroundColor: Colors.warmAmber, borderColor: Colors.warmAmber },
  genreEmoji: { fontSize: 14 },
  genreText: { ...Typography.caption, color: Colors.textSecondary, fontWeight: "500" },
  genreTextActive: { color: Colors.deepBrown, fontWeight: "700" },
  colorRow: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm },
  colorDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "transparent",
  },
  colorDotSelected: {
    borderColor: Colors.deepBrown,
    transform: [{ scale: 1.2 }],
  },
  currentToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxActive: { backgroundColor: Colors.forestGreen, borderColor: Colors.forestGreen },
  checkmark: { color: Colors.cream, fontWeight: "700", fontSize: 14 },
  currentToggleText: { ...Typography.body, color: Colors.text, flex: 1 },
  hintCard: {
    backgroundColor: Colors.warmAmber + "20",
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.warmAmber + "40",
  },
  hintText: { ...Typography.body, color: Colors.text, lineHeight: 24 },
});
