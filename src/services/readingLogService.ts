import { apiClient } from "./apiClient";
import type { ReadingLog, ReadingLogPayload } from "./types";

export const readingLogService = {
  list: () => apiClient.get<ReadingLog[]>("/api/reading-logs"),
  myBooks: () => apiClient.get<ReadingLog[]>("/api/users/me/books"),
  myReviews: () => apiClient.get<ReadingLog[]>("/api/users/me/reviews"),
  findById: (id: string) => apiClient.get<ReadingLog>(`/api/reading-logs/${id}`),
  create: (payload: ReadingLogPayload) => apiClient.post<ReadingLog>("/api/reading-logs", payload),
  save: (payload: ReadingLogPayload) => apiClient.post<ReadingLog>("/api/reading-logs", payload),
  update: (id: string, payload: ReadingLogPayload) => apiClient.put<ReadingLog>(`/api/reading-logs/${id}`, payload),
  remove: (id: string) => apiClient.delete<void>(`/api/reading-logs/${id}`)
};
