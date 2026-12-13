
import { api } from "@/lib/api";
import type { ActivitiesResponse } from "@/types/issue";

export const getAllActivities = async (): Promise<ActivitiesResponse> => {
  return api.request<ActivitiesResponse>("/activities");
};
