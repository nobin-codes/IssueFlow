import { api } from "@/lib/api";
import type {
  Issue,
  IssuePriority,
  IssuesResponse,
} from "@/types/issue";

export const getIssues = async (): Promise<IssuesResponse> => {
  return api.request<IssuesResponse>("/issues");
};

export const createIssue = async (payload: {
  title: string;
  description: string;
  priority?: IssuePriority;
}): Promise<{
  success: boolean;
  message: string;
  data: Issue;
}> => {
  return api.request("/issues", {
    method: "POST",
    body: JSON.stringify(payload),
  });
};

export const getIssueById = async (
  id: string
): Promise<{
  success: boolean;
  data: Issue;
}> => {
  return api.request(`/issues/${id}`);
};