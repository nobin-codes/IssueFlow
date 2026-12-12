export interface Comment {
  _id: string;
  issueId: string;
  authorId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommentsResponse {
  success: boolean;
  count: number;
  data: Comment[];
}

export interface CommentResponse {
  success: boolean;
  message: string;
  data: Comment;
}