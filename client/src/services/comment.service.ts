import { api } from "@/lib/api";
import type {
  Comment,
  CommentResponse,
  CommentsResponse,
} from "@/types/comment";

export const getComments = async (
  issueId: string
): Promise<CommentsResponse> => {
  return api.request<CommentsResponse>(
    `/comments/issues/${issueId}`
  );
};

export const createComment = async (
  issueId: string,
  content: string
): Promise<CommentResponse> => {
  return api.request<CommentResponse>(
    `/comments/issues/${issueId}`,
    {
      method: "POST",
      body: JSON.stringify({ content }),
    }
  );
};

export const updateComment = async (
  commentId: string,
  content: string
): Promise<CommentResponse> => {
  return api.request<CommentResponse>(
    `/comments/${commentId}`,
    {
      method: "PATCH",
      body: JSON.stringify({ content }),
    }
  );
};

export const deleteComment = async (
  commentId: string
): Promise<{
  success: boolean;
  message: string;
}> => {
  return api.request(`/comments/${commentId}`, {
    method: "DELETE",
  });
};