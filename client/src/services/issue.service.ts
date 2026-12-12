
import { api } from "@/lib/api";
import type {
  Issue,
  IssuePriority,
  IssueStatus,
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

export const updateIssue = async (
  id: string,
  payload: {
    title?: string;
    description?: string;
    status?: IssueStatus;
    priority?: IssuePriority;
    assignedToId?: string | null;
  }
): Promise<{
  success: boolean;
  message: string;
  data: Issue;
}> => {
  return api.request(`/issues/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
};

export const deleteIssue = async (
  id: string
): Promise<{
  success: boolean;
  message: string;
}> => {
  return api.request(`/issues/${id}`, {
    method: "DELETE",
  });
};