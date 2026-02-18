import type { Book, Genre } from "./types";

// ── Genre metadata ────────────────────────────────────────────────────────────

export const GENRE_LABELS: Record<Genre, string> = {
  fiction: "Fiction",
  "non-fiction": "Non-fiction",
  mystery: "Mystery",
  "sci-fi": "Sci-Fi",
  romance: "Romance",
  fantasy: "Fantasy",
  biography: "Biography",
  history: "History",
  "self-help": "Self-Help",
  other: "Other",
};

export const GENRE_EMOJI: Record<Genre, string> = {
  fiction: "📚",
  "non-fiction": "📰",
  mystery: "🔍",
  "sci-fi": "🚀",
  romance: "💕",
  fantasy: "🧙",
  biography: "👤",
  history: "🏛️",
  "self-help": "💪",
  other: "📖",
};

// Warm cover colors for book spines
export const COVER_COLORS = [
  "#D4A574", "#C9A96E", "#8B6914", "#2D5016", "#3D2B1F",
  "#A0522D", "#8B4513", "#CD853F", "#6B8E23", "#708090",
  "#B8860B", "#556B2F", "#8FBC8F", "#D2691E", "#BC8F5F",
];

export function randomCoverColor(): string {
  return COVER_COLORS[Math.floor(Math.random() * COVER_COLORS.length)];
}

// ── Progress helpers ──────────────────────────────────────────────────────────

export function progressPercent(book: Book): number {
  if (book.totalPages <= 0) return 0;
  return Math.round((book.currentPage / book.totalPages) * 100);
}

export function isCompleted(book: Book): boolean {
  return book.currentPage >= book.totalPages && book.totalPages > 0;
}

export function pagesLeft(book: Book): number {
  return Math.max(0, book.totalPages - book.currentPage);
}

// ── CRUD helpers ──────────────────────────────────────────────────────────────

export function createBook(
  title: string,
  author: string,
  genre: Genre,
  totalPages: number
): Book {
  return {
    id: `book_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: title.trim(),
    author: author.trim(),
    genre,
    totalPages: Math.max(1, totalPages),
    currentPage: 0,
    coverColor: randomCoverColor(),
    addedAt: Date.now(),
  };
}

export function updateBookProgress(book: Book, newPage: number): Book {
  const page = Math.max(0, Math.min(book.totalPages, newPage));
  const completed = page >= book.totalPages && !book.completedAt;
  return {
    ...book,
    currentPage: page,
    ...(completed ? { completedAt: Date.now() } : {}),
  };
}

// ── Sorting ───────────────────────────────────────────────────────────────────

export function sortBooks(books: Book[]): { reading: Book[]; completed: Book[]; queued: Book[] } {
  const reading = books.filter((b) => b.currentPage > 0 && !b.completedAt);
  const completed = books.filter((b) => !!b.completedAt).sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0));
  const queued = books.filter((b) => b.currentPage === 0 && !b.completedAt);
  return { reading, completed, queued };
}
