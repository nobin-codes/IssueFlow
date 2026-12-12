
import { api } from "@/lib/api";
import type { AdminAnalyticsResponse } from "@/types/analytics";

export const getAdminAnalytics =
  async (): Promise<AdminAnalyticsResponse> => {
    return api.request<AdminAnalyticsResponse>("/analytics");
  };
