export type ReadingStatus = "WANT_TO_READ" | "READING" | "FINISHED" | "PAUSED" | "DROPPED" | "REREADING";

export type ReadingMood =
  | "EXCITED"
  | "CURIOUS"
  | "REFLECTIVE"
  | "EMOTIONAL"
  | "INSPIRED"
  | "RELAXED"
  | "CONFUSED"
  | "BORED"
  | "TENSE"
  | "SAD"
  | "HAPPY"
  | "SHOCKED";

export type User = {
  publicId: string;
  name: string;
  email: string;
  bio?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type AuthResponse = {
  accessToken: string;
  tokenType: "Bearer";
  expiresInSeconds: number;
  userPublicId: string;
  name: string;
  email: string;
};

export type Book = {
  publicId: string;
  title: string;
  author: string;
  isbn?: string | null;
  description?: string | null;
  publicationYear?: number | null;
  coverUrl?: string | null;
  averageRating: number;
  reviewCount: number;
  createdAt?: string;
  updatedAt?: string;
};

export type Page<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
};

export type BookPayload = {
  title: string;
  author: string;
  isbn?: string;
  description?: string;
  publicationYear?: number;
  coverUrl?: string;
};

export type ReadingLogPayload = {
  bookPublicId: string;
  status: ReadingStatus;
  rating?: number;
  mood?: ReadingMood;
  startedAt?: string;
  finishedAt?: string;
  review?: string;
  favorite?: boolean;
};

export type ReadingLog = {
  publicId: string;
  book: Book;
  status: ReadingStatus;
  rating?: number | null;
  mood?: ReadingMood | null;
  startedAt?: string | null;
  finishedAt?: string | null;
  review?: string | null;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Shelf = {
  publicId: string;
  name: string;
  description?: string | null;
  bookCount: number;
  books: Book[];
};

export type ShelfPayload = {
  name: string;
  description?: string;
};

export type Stats = {
  booksRead: number;
  pagesRead: number;
  reviewsWritten: number;
  averageRating: number;
  favoriteBooks: number;
  readingStreak: number;
};

export type Insight = {
  stats: Stats;
  monthlyActivity: Array<{ month: string; books: number; pages: number }>;
  statusBreakdown: Record<string, number>;
  moodBreakdown: Record<string, number>;
};

export type Profile = {
  user: User;
  stats: Stats;
  recentReviews: ReadingLog[];
  shelves: Shelf[];
  genres: Record<string, number>;
};
