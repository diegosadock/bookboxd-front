import { apiClient } from "./apiClient";
import type { Book, BookPayload, Page } from "./types";

const toQuery = (params: Record<string, string | number | undefined>) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") search.set(key, String(value));
  });
  return search.toString();
};

export const bookService = {
  list: (page = 0, size = 40) => apiClient.get<Page<Book>>(`/api/books?${toQuery({ page, size })}`),
  explore: (q = "", page = 0, size = 12, sort = "createdAt,desc") => apiClient.get<Page<Book>>(`/api/books/explore?${toQuery({ q, page, size, sort })}`),
  findById: (id: string) => apiClient.get<Book>(`/api/books/${id}`),
  create: (payload: BookPayload) => apiClient.post<Book>("/api/books", payload),
  update: (id: string, payload: BookPayload) => apiClient.put<Book>(`/api/books/${id}`, payload),
  remove: (id: string) => apiClient.delete<void>(`/api/books/${id}`)
};
