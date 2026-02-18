import type { WisdomFact, Genre } from "./types";

// ── Fun book facts collectible library ───────────────────────────────────────

export const WISDOM_FACTS: WisdomFact[] = [
  // General
  { id: "w001", fact: "The average reader reads about 300 words per minute — a 300-page novel takes roughly 5 hours!", pointsCost: 10 },
  { id: "w002", fact: "The word 'bookworm' comes from the tiny insect larvae that used to burrow through old books to eat the binding glue.", pointsCost: 10 },
  { id: "w003", fact: "Reading for just 6 minutes can reduce stress by 68%, according to a University of Sussex study.", pointsCost: 15 },
  { id: "w004", fact: "The world's longest novel is 'In Search of Lost Time' by Marcel Proust — over 1.5 million words!", pointsCost: 15 },
  { id: "w005", fact: "Iceland has more writers, books published, and books read per capita than anywhere in the world.", pointsCost: 20 },
  { id: "w006", fact: "The smell of old books (called 'bibliosmia') comes from the chemical breakdown of paper.", pointsCost: 15 },
  { id: "w007", fact: "A 'tsundoku' is the Japanese word for buying books and letting them pile up unread. Relatable!", pointsCost: 20 },
  { id: "w008", fact: "Reading fiction has been shown to boost empathy by helping you understand other people's perspectives.", pointsCost: 15 },
  { id: "w009", fact: "The first printed book was the Gutenberg Bible, around 1455. Printing changed everything.", pointsCost: 20 },
  { id: "w010", fact: "Dr. Seuss invented the word 'nerd' in his 1950 book 'If I Ran the Zoo'.", pointsCost: 25 },
  // Mystery
  { id: "w011", fact: "Agatha Christie is the best-selling fiction writer of all time, with over 2 billion books sold.", pointsCost: 15, genre: "mystery" },
  { id: "w012", fact: "The first detective novel is considered to be Edgar Allan Poe's 'The Murders in the Rue Morgue' (1841).", pointsCost: 20, genre: "mystery" },
  // Sci-Fi
  { id: "w013", fact: "Mary Shelley was only 18 when she wrote Frankenstein — often considered the first true science fiction novel.", pointsCost: 20, genre: "sci-fi" },
  { id: "w014", fact: "Isaac Asimov coined the term 'robotics' and invented the Three Laws of Robotics.", pointsCost: 15, genre: "sci-fi" },
  // Romance
  { id: "w015", fact: "Romance is the best-selling fiction genre, accounting for ~34% of all fiction sales.", pointsCost: 15, genre: "romance" },
  { id: "w016", fact: "Jane Austen wrote all of her novels on small pieces of paper she could hide quickly when company arrived.", pointsCost: 20, genre: "romance" },
  // Fantasy
  { id: "w017", fact: "J.R.R. Tolkien invented multiple complete languages for Lord of the Rings, including Elvish grammar rules.", pointsCost: 25, genre: "fantasy" },
  { id: "w018", fact: "Harry Potter was rejected by 12 publishers before Bloomsbury accepted it. Rowling was told to get a day job.", pointsCost: 20, genre: "fantasy" },
  // Biography
  { id: "w019", fact: "Benjamin Franklin's autobiography, written in 1771, is considered the first great American biography.", pointsCost: 20, genre: "biography" },
  // History
  { id: "w020", fact: "The Library of Alexandria may have held over 700,000 scrolls — the largest collection of ancient knowledge.", pointsCost: 25, genre: "history" },
  // Self-help
  { id: "w021", fact: "'How to Win Friends and Influence People' by Dale Carnegie (1936) has sold over 30 million copies.", pointsCost: 15, genre: "self-help" },
  // Non-fiction
  { id: "w022", fact: "Bill Gates reads about 50 books a year — roughly one book per week.", pointsCost: 15, genre: "non-fiction" },
  { id: "w023", fact: "Elon Musk reportedly taught himself rocket science by reading textbooks from his local library.", pointsCost: 20, genre: "non-fiction" },
  // More general
  { id: "w024", fact: "The term 'novel' comes from the Italian 'novella', meaning 'new little thing'.", pointsCost: 10 },
  { id: "w025", fact: "The most expensive book ever sold is the Codex Leicester by Leonardo da Vinci — Bill Gates bought it for $30.8M.", pointsCost: 30 },
];

export function getAvailableFacts(wisdomPoints: number, collectedIds: string[]): WisdomFact[] {
  return WISDOM_FACTS.filter(
    (f) => !collectedIds.includes(f.id) && f.pointsCost <= wisdomPoints
  ).sort((a, b) => a.pointsCost - b.pointsCost);
}

export function getFactById(id: string): WisdomFact | undefined {
  return WISDOM_FACTS.find((f) => f.id === id);
}

export function getGenreFacts(genre: Genre): WisdomFact[] {
  return WISDOM_FACTS.filter((f) => f.genre === genre || !f.genre);
}

export function getRandomUnlockedFact(collectedIds: string[]): WisdomFact | null {
  const unlocked = WISDOM_FACTS.filter((f) => collectedIds.includes(f.id));
  if (unlocked.length === 0) return null;
  return unlocked[Math.floor(Math.random() * unlocked.length)];
}
