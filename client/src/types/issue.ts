
export type IssueStatus =
  | "open"
  | "in_progress"
  | "resolved"
  | "closed";

export type IssuePriority =
  | "low"
  | "medium"
  | "high"
  | "critical";

export interface Issue {
  _id: string;
  key: string;
  title: string;
  description: string;
  status: IssueStatus;
  priority: IssuePriority;
  reporterId: string;
  assignedToId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IssuesResponse {
  success: boolean;
  count: number;
  data: Issue[];
}

export interface Activity {
  _id: string;
  issueId: string;
  actorId: string;
  action:
    | "issue_created"
    | "status_changed"
    | "priority_changed"
    | "assignment_changed"
    | "comment_added"
    | "comment_updated"
    | "comment_deleted";
  details: string;
  createdAt: string;
}

export interface ActivitiesResponse {
  success: boolean;
  count: number;
  data: Activity[];
}
