
import { api } from "@/lib/api";
import type { DevelopersResponse } from "@/types/user";

export const getDevelopers = async (): Promise<DevelopersResponse> => {
  return api.request<DevelopersResponse>("/users/developers");
};
