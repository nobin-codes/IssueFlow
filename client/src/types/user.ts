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