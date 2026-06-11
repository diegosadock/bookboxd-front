import type { ReadingMood, ReadingStatus } from "../services/types";

export const statusLabel: Record<ReadingStatus, string> = {
  WANT_TO_READ: "Quero ler",
  READING: "Lendo",
  FINISHED: "Finalizado",
  PAUSED: "Pausado",
  DROPPED: "Abandonado",
  REREADING: "Relendo"
};

export const moodLabel: Record<ReadingMood, string> = {
  EXCITED: "Animado",
  CURIOUS: "Curioso",
  REFLECTIVE: "Reflexivo",
  EMOTIONAL: "Emocional",
  INSPIRED: "Inspirado",
  RELAXED: "Relaxado",
  CONFUSED: "Confuso",
  BORED: "Entediado",
  TENSE: "Tenso",
  SAD: "Triste",
  HAPPY: "Feliz",
  SHOCKED: "Surpreso"
};

export const statusOptions = Object.entries(statusLabel).map(([value, label]) => ({ value: value as ReadingStatus, label }));
export const moodOptions = Object.entries(moodLabel).map(([value, label]) => ({ value: value as ReadingMood, label }));

export function firstName(name?: string) {
  return name?.trim().split(/\s+/)[0] || "leitor";
}

export function formatDate(date?: string | null) {
  if (!date) return "Sem data";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(date));
}

export function formatRating(value?: number | null) {
  if (!value) return "Sem nota";
  return value.toFixed(1).replace(".", ",");
}
