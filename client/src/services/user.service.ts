
import { api } from "@/lib/api";
import type {
  Developer,
  DevelopersResponse,
  CustomersResponse,
} from "@/types/user";

// Get all developers
export const getDevelopers = async (): Promise<DevelopersResponse> => {
  return api.request<DevelopersResponse>("/users/developers");
};

// Get all customer accounts
export const getCustomers = async (): Promise<CustomersResponse> => {
  return api.request<CustomersResponse>("/users/customers");
};

// Promote a customer to developer
export const promoteToDeveloper = async (
  userId: string,
): Promise<{
  success: boolean;
  message: string;
  data: Developer;
}> => {
  return api.request(`/users/${userId}/promote-developer`, {
    method: "PATCH",
  });
};
