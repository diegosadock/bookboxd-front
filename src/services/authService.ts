import { apiClient } from "./apiClient";
import { tokenStore } from "./tokenStore";
import type { AuthResponse, User } from "./types";

export const authService = {
  async register(payload: { name: string; email: string; password: string; bio?: string }) {
    const response = await apiClient.post<AuthResponse>("/api/auth/register", payload, { retry: false });
    tokenStore.set(response.accessToken);
    return response;
  },
  async login(payload: { email: string; password: string }) {
    const response = await apiClient.post<AuthResponse>("/api/auth/login", payload, { retry: false });
    tokenStore.set(response.accessToken);
    return response;
  },
  async refresh() {
    const token = await apiClient.refresh();
    return token;
  },
  async logout() {
    await apiClient.post<void>("/api/auth/logout", undefined, { retry: false });
    tokenStore.clear();
  },
  me: () => apiClient.get<User>("/api/auth/me")
};
