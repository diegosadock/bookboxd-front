import { apiClient } from "./apiClient";
import type { Insight, Stats } from "./types";

export const insightService = {
  getStats: () => apiClient.get<Stats>("/api/users/me/stats"),
  getInsights: () => apiClient.get<Insight>("/api/users/me/insights")
};
