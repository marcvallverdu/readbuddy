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
import { getJson, setJson, getString, setString } from "../../lib/storage";
import { sortBooks } from "../../lib/books";
import type { Book } from "../../lib/types";
import BookCard from "../../components/BookCard";

export default function ShelfTab() {
  const [books, setBooks] = useState<Book[]>([]);
  const [currentBookId, setCurrentBookId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadBooks();
    }, [])
  );

  async function loadBooks() {
    const all = await getJson<Book[]>("books", []);
    setBooks(all);
    const cid = await getString("currentBookId");
    setCurrentBookId(cid);
  }

  async function handleSetCurrent(book: Book) {
    await setString("currentBookId", book.id);
    setCurrentBookId(book.id);
    Alert.alert("📖 Reading now", `"${book.title}" set as your current book!`);
  }

  async function handleDeleteBook(book: Book) {
    Alert.alert(
      "Remove book?",
      `Remove "${book.title}" from your shelf? Your reading progress will be lost.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            const all = await getJson<Book[]>("books", []);
            const updated = all.filter((b) => b.id !== book.id);
            await setJson("books", updated);
            if (currentBookId === book.id) {
              await setString("currentBookId", "");
              setCurrentBookId(null);
            }
            setBooks(updated);
          },
        },
      ]
    );
  }

  const { reading, completed, queued } = sortBooks(books);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerSub}>Your Library</Text>
            <Text style={styles.headerTitle}>📚 Bookshelf</Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => router.push("/add-book")}
          >
            <Text style={styles.addBtnText}>+ Add Book</Text>
          </TouchableOpacity>
        </View>

        {books.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📚</Text>
            <Text style={styles.emptyTitle}>Your shelf is empty!</Text>
            <Text style={styles.emptyText}>
              Add your first book and start tracking your reading journey with Hoot.
            </Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() => router.push("/add-book")}
            >
              <Text style={styles.emptyBtnText}>Add First Book</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Currently reading */}
        {reading.length > 0 && (
          <Section title="📖 Reading Now">
            {reading.map((book) => (
              <View key={book.id}>
                {currentBookId === book.id && (
                  <View style={styles.currentPill}>
                    <Text style={styles.currentPillText}>🟢 Active book</Text>
                  </View>
                )}
                <BookCard
                  book={book}
                  onPress={() =>
                    router.push({ pathname: "/book-detail", params: { id: book.id } })
                  }
                  onLongPress={() =>
                    Alert.alert(book.title, undefined, [
                      { text: "Set as current book", onPress: () => handleSetCurrent(book) },
                      { text: "View / Edit", onPress: () => router.push({ pathname: "/book-detail", params: { id: book.id } }) },
                      { text: "Remove from shelf", style: "destructive", onPress: () => handleDeleteBook(book) },
                      { text: "Cancel", style: "cancel" },
                    ])
                  }
                />
              </View>
            ))}
          </Section>
        )}

        {/* Queued */}
        {queued.length > 0 && (
          <Section title="📋 Up Next">
            {queued.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onPress={() =>
                  router.push({ pathname: "/book-detail", params: { id: book.id } })
                }
                onLongPress={() =>
                  Alert.alert(book.title, undefined, [
                    { text: "Set as current book", onPress: () => handleSetCurrent(book) },
                    { text: "View / Edit", onPress: () => router.push({ pathname: "/book-detail", params: { id: book.id } }) },
                    { text: "Remove from shelf", style: "destructive", onPress: () => handleDeleteBook(book) },
                    { text: "Cancel", style: "cancel" },
                  ])
                }
              />
            ))}
          </Section>
        )}

        {/* Completed */}
        {completed.length > 0 && (
          <Section title="✅ Completed">
            {completed.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onPress={() =>
                  router.push({ pathname: "/book-detail", params: { id: book.id } })
                }
                onLongPress={() =>
                  Alert.alert(book.title, undefined, [
                    { text: "Remove from shelf", style: "destructive", onPress: () => handleDeleteBook(book) },
                    { text: "Cancel", style: "cancel" },
                  ])
                }
              />
            ))}
          </Section>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: Spacing.lg }}>
      <Text style={sectionStyles.title}>{title}</Text>
      {children}
    </View>
  );
}

const sectionStyles = StyleSheet.create({
  title: {
    ...Typography.subtitle,
    color: Colors.deepBrown,
    marginBottom: Spacing.sm,
  },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, paddingTop: Spacing.md, paddingBottom: 100 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.xl,
  },
  headerSub: { ...Typography.caption, color: Colors.textMuted, textTransform: "uppercase", letterSpacing: 0.5 },
  headerTitle: { ...Typography.displayM, color: Colors.deepBrown },
  addBtn: {
    backgroundColor: Colors.deepBrown,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
  },
  addBtnText: { ...Typography.bodyMed, color: Colors.cream, fontWeight: "700" },
  empty: {
    alignItems: "center",
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
  },
  emptyEmoji: { fontSize: 64, marginBottom: Spacing.md },
  emptyTitle: { ...Typography.title, color: Colors.deepBrown, marginBottom: Spacing.sm },
  emptyText: { ...Typography.body, color: Colors.textSecondary, textAlign: "center", lineHeight: 24, marginBottom: Spacing.xl },
  emptyBtn: {
    backgroundColor: Colors.deepBrown,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
  },
  emptyBtnText: { ...Typography.bodyMed, color: Colors.cream, fontWeight: "700" },
  currentPill: {
    backgroundColor: Colors.forestGreen + "20",
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    alignSelf: "flex-start",
    marginBottom: 4,
  },
  currentPillText: { ...Typography.micro, color: Colors.forestGreen, fontWeight: "700" },
});
