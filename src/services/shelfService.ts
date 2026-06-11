import { apiClient } from "./apiClient";
import type { Shelf, ShelfPayload } from "./types";

export const shelfService = {
  list: () => apiClient.get<Shelf[]>("/api/shelves"),
  create: (payload: ShelfPayload) => apiClient.post<Shelf>("/api/shelves", payload),
  update: (id: string, payload: ShelfPayload) => apiClient.put<Shelf>(`/api/shelves/${id}`, payload),
  remove: (id: string) => apiClient.delete<void>(`/api/shelves/${id}`),
  addBookToShelf: (shelfId: string, bookId: string) => apiClient.post<void>(`/api/shelves/${shelfId}/books/${bookId}`),
  removeBookFromShelf: (shelfId: string, bookId: string) => apiClient.delete<void>(`/api/shelves/${shelfId}/books/${bookId}`)
};
