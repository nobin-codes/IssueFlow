export interface Developer {
  id: string;
  name: string;
  email: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
}

export interface UserProfile {
  id: string;
  name: string;
  role: "customer" | "developer" | "admin";
}

export interface UserProfileResponse {
  success: boolean;
  data: UserProfile;
}

export interface DevelopersResponse {
  success: boolean;
  count: number;
  data: Developer[];
}

export interface CustomersResponse {
  success: boolean;
  count: number;
  data: Customer[];
}