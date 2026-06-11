import { apiClient } from "./apiClient";
import type { Profile, User } from "./types";

export const profileService = {
  getProfile: () => apiClient.get<Profile>("/api/users/me/profile"),
  updateProfile: (payload: { name: string; bio?: string }) => apiClient.put<User>("/api/users/me/profile", payload)
};
