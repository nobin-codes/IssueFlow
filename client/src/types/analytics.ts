
export interface AdminAnalytics {
  users: {
    total: number;
    customers: number;
    developers: number;
    admins: number;
  };
  issues: {
    total: number;
    byStatus: {
      open: number;
      inProgress: number;
      resolved: number;
      closed: number;
    };
    byPriority: {
      low: number;
      medium: number;
      high: number;
      critical: number;
    };
  };
  recentActivities: {
    _id: string;
    action: string;
    details: string;
    createdAt: string;
    issue?: {
      _id: string;
      key: string;
      title: string;
    };
    actor?: {
      name: string;
      email: string;
      role: string;
    };
  }[];
}

export interface AdminAnalyticsResponse {
  success: boolean;
  data: AdminAnalytics;
}
