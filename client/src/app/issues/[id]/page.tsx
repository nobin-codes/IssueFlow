"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import ActivityTimeline from "@/components/issues/ActivityTimeline";
import { getDevelopers, getUserProfile } from "@/services/user.service";
import type { Developer } from "@/types/user";

import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Loader2,
  UserRound,
  MessageSquare,
  Send,
  Pencil,
  Trash2,
  X,
  Save,
  Settings2,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { getIssueById, updateIssue } from "@/services/issue.service";

import {
  getComments,
  createComment,
  updateComment,
  deleteComment,
} from "@/services/comment.service";

import type { Issue, IssueStatus, IssuePriority } from "@/types/issue";
import type { Comment } from "@/types/comment";

function formatDate(date: string) {
  return new Date(date).toLocaleString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    open: "bg-blue-50 text-blue-700",
    in_progress: "bg-violet-50 text-violet-700",
    resolved: "bg-emerald-50 text-emerald-700",
    closed: "bg-slate-100 text-slate-600",
  };

  const labels: Record<string, string> = {
    open: "Open",
    in_progress: "In Progress",
    resolved: "Resolved",
    closed: "Closed",
  };

  return (
    <span
      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {labels[status] || status}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  const styles: Record<string, string> = {
    low: "text-slate-500",
    medium: "text-amber-600",
    high: "text-orange-600",
    critical: "text-rose-600",
  };

  return (
    <span
      className={`text-sm font-semibold capitalize ${
        styles[priority] || "text-slate-500"
      }`}
    >
      {priority}
    </span>
  );
}

function IssueDetailsContent() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { data: session, isPending } = authClient.useSession();

  const [issue, setIssue] = useState<Issue | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);

  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);

  const [error, setError] = useState("");
  const [commentError, setCommentError] = useState("");

  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [userNames, setUserNames] = useState<Record<string, string>>({});
  const [developersLoading, setDevelopersLoading] = useState(false);
  const [assignmentError, setAssignmentError] = useState("");
  const [assignmentSuccess, setAssignmentSuccess] = useState("");
  const [updatingAssignment, setUpdatingAssignment] = useState(false);

  const [updatingIssue, setUpdatingIssue] = useState(false);
  const [issueUpdateError, setIssueUpdateError] = useState("");
  const [issueUpdateSuccess, setIssueUpdateSuccess] = useState("");

  const currentUserId = session?.user?.id;

  const currentUserRole = (
    session?.user as { role?: string } | undefined
  )?.role;

  const canUpdateIssue =
    currentUserRole === "admin" ||
    (currentUserRole === "developer" &&
      issue?.assignedToId === currentUserId);

  // Redirect unauthenticated users.
  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  // Load developers for administrators.
  useEffect(() => {
    if (isPending || !session || currentUserRole !== "admin") {
      return;
    }

    let cancelled = false;

    const loadDevelopers = async () => {
      setDevelopersLoading(true);
      setAssignmentError("");

      try {
        const response = await getDevelopers();

        if (!cancelled) {
          setDevelopers(response.data || []);
        }
      } catch (err) {
        if (!cancelled) {
          setAssignmentError(
            err instanceof Error
              ? err.message
              : "Unable to load developers.",
          );
        }
      } finally {
        if (!cancelled) {
          setDevelopersLoading(false);
        }
      }
    };

    void loadDevelopers();

    return () => {
      cancelled = true;
    };
  }, [isPending, session, currentUserRole]);

  // Load issue details.
  useEffect(() => {
    if (isPending || !session || !params.id) return;

    let cancelled = false;

    const loadIssue = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getIssueById(params.id);

        if (!cancelled) {
          setIssue(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load issue details.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadIssue();

    return () => {
      cancelled = true;
    };
  }, [isPending, session, params.id]);

  // Load comments.
  useEffect(() => {
    if (isPending || !session || !params.id) return;

    let cancelled = false;

    const loadComments = async () => {
      setCommentsLoading(true);
      setCommentError("");

      try {
        const response = await getComments(params.id);

        if (!cancelled) {
          setComments(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setCommentError(
            err instanceof Error
              ? err.message
              : "Unable to load comments.",
          );
        }
      } finally {
        if (!cancelled) {
          setCommentsLoading(false);
        }
      }
    };

    void loadComments();

    return () => {
      cancelled = true;
    };
  }, [isPending, session, params.id]);

  // Load names for the reporter, assignee, and comment authors.
  const participantKey = [
    ...new Set(
      [
        issue?.reporterId,
        issue?.assignedToId,
        ...comments.map((comment) => comment.authorId),
      ].filter((id): id is string => Boolean(id)),
    ),
  ].join("|");

  useEffect(() => {
    const participantIds = participantKey
      ? participantKey.split("|")
      : [];

    if (!participantIds.length) return;

    let cancelled = false;

    const loadUserNames = async () => {
      const missingIds = participantIds.filter((id) => !userNames[id]);

      if (!missingIds.length) return;

      const results = await Promise.all(
        missingIds.map(async (id) => {
          try {
            const response = await getUserProfile(id);
            return [id, response.data.name] as const;
          } catch {
            return [id, `User ${id.slice(0, 8)}`] as const;
          }
        }),
      );

      if (!cancelled) {
        setUserNames((previous) => ({
          ...previous,
          ...Object.fromEntries(results),
        }));
      }
    };

    void loadUserNames();

    return () => {
      cancelled = true;
    };
  }, [participantKey, userNames]);

  // Assign, reassign or unassign an issue.
  const handleAssignment = async (developerId: string) => {
    if (
      !issue ||
      updatingAssignment ||
      currentUserRole !== "admin"
    ) {
      return;
    }

    setUpdatingAssignment(true);
    setAssignmentError("");
    setAssignmentSuccess("");

    try {
      const response = await updateIssue(issue._id, {
        assignedToId: developerId || null,
      });

      setIssue(response.data);

      const selectedDeveloper = developers.find(
        (developer) => developer.id === developerId,
      );

      setAssignmentSuccess(
        developerId
          ? `Assigned to ${
              selectedDeveloper?.name || "developer"
            } successfully.`
          : "Issue unassigned successfully.",
      );
    } catch (err) {
      setAssignmentError(
        err instanceof Error
          ? err.message
          : "Unable to update assignment.",
      );
    } finally {
      setUpdatingAssignment(false);
    }
  };

  // Update issue status or priority.
  const handleIssueUpdate = async (
    field: "status" | "priority",
    value: IssueStatus | IssuePriority,
  ) => {
    if (!issue || updatingIssue || !canUpdateIssue) return;

    setUpdatingIssue(true);
    setIssueUpdateError("");
    setIssueUpdateSuccess("");

    try {
      const response = await updateIssue(issue._id, {
        [field]: value,
      });

      setIssue(response.data);

      setIssueUpdateSuccess(
        `${field === "status" ? "Status" : "Priority"} updated successfully.`,
      );
    } catch (err) {
      setIssueUpdateError(
        err instanceof Error
          ? err.message
          : "Unable to update issue.",
      );
    } finally {
      setUpdatingIssue(false);
    }
  };

  // Add comment.
  const handleAddComment = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const content = newComment.trim();

    if (!content || submitting) return;

    setSubmitting(true);
    setCommentError("");

    try {
      const response = await createComment(params.id, content);

      setComments((previous) => [...previous, response.data]);
      setNewComment("");
    } catch (err) {
      setCommentError(
        err instanceof Error
          ? err.message
          : "Unable to add comment.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Update comment.
  const handleUpdateComment = async (commentId: string) => {
    const content = editingContent.trim();

    if (!content || savingEdit) return;

    setSavingEdit(true);
    setCommentError("");

    try {
      const response = await updateComment(commentId, content);

      setComments((previous) =>
        previous.map((comment) =>
          comment._id === commentId ? response.data : comment,
        ),
      );

      setEditingId(null);
      setEditingContent("");
    } catch (err) {
      setCommentError(
        err instanceof Error
          ? err.message
          : "Unable to update comment.",
      );
    } finally {
      setSavingEdit(false);
    }
  };

  // Delete comment.
  const handleDeleteComment = async (commentId: string) => {
    if (deletingId) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?",
    );

    if (!confirmed) return;

    setDeletingId(commentId);
    setCommentError("");

    try {
      await deleteComment(commentId);

      setComments((previous) =>
        previous.filter((comment) => comment._id !== commentId),
      );
    } catch (err) {
      setCommentError(
        err instanceof Error
          ? err.message
          : "Unable to delete comment.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (isPending || !session || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f8fc]">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" />
          <p className="mt-4 text-sm text-slate-500">
            Loading issue details...
          </p>
        </div>
      </main>
    );
  }

  if (error || !issue) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f8fc] px-5">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <h1 className="text-xl font-semibold text-slate-900">
            Issue not found
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {error ||
              "This issue may have been deleted or is unavailable."}
          </p>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            <ArrowLeft size={16} />
            Back to dashboard
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f8fc] px-5 py-8 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
        >
          <ArrowLeft size={17} />
          Back to dashboard
        </Link>

        <div className="mt-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div>
            <p className="text-sm font-semibold text-indigo-600">
              {issue.key}
            </p>

            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              {issue.title}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Issue details and tracking information
            </p>
          </div>

          <StatusBadge status={issue.status} />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="space-y-6">
            {/* Description */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <h2 className="text-base font-semibold">
                Description
              </h2>

              <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                {issue.description}
              </p>
            </section>

            {/* Discussion */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <MessageSquare
                    size={19}
                    className="text-indigo-600"
                  />

                  <h2 className="text-base font-semibold">
                    Discussion
                  </h2>
                </div>

                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  {comments.length} comments
                </span>
              </div>

              <form onSubmit={handleAddComment} className="mt-6">
                <label
                  htmlFor="new-comment"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Add a comment
                </label>

                <textarea
                  id="new-comment"
                  value={newComment}
                  onChange={(event) =>
                    setNewComment(event.target.value)
                  }
                  placeholder="Share your thoughts or provide an update..."
                  rows={4}
                  maxLength={2000}
                  required
                  className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />

                <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <p className="text-xs text-slate-400">
                    {newComment.length}/2000 characters
                  </p>

                  <button
                    type="submit"
                    disabled={!newComment.trim() || submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting ? (
                      <Loader2
                        size={16}
                        className="animate-spin"
                      />
                    ) : (
                      <Send size={16} />
                    )}

                    {submitting ? "Posting..." : "Post comment"}
                  </button>
                </div>
              </form>

              {commentError && (
                <div
                  role="alert"
                  className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
                >
                  {commentError}
                </div>
              )}

              <div className="mt-8 border-t border-slate-100 pt-6">
                {commentsLoading ? (
                  <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />
                    Loading comments...
                  </div>
                ) : comments.length === 0 ? (
                  <div className="py-10 text-center">
                    <MessageSquare
                      size={28}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 text-sm font-medium text-slate-600">
                      No comments yet
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Start the conversation by adding a comment.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {comments.map((comment) => {
                      const isOwner =
                        comment.authorId === currentUserId;

                      const isEditing =
                        editingId === comment._id;

                      const isDeleting =
                        deletingId === comment._id;

                      return (
                        <article
                          key={comment._id}
                          className="border-b border-slate-100 pb-6 last:border-0 last:pb-0"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                                <UserRound size={17} />
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-800">
                                  {isOwner
                                    ? "You"
                                    : userNames[comment.authorId] ||
                                      `User ${comment.authorId.slice(0, 8)}`}
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                  {formatDate(comment.createdAt)}
                                  {comment.updatedAt !==
                                    comment.createdAt && " · Edited"}
                                </p>
                              </div>
                            </div>

                            {isOwner && !isEditing && (
                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingId(comment._id);
                                    setEditingContent(comment.content);
                                    setCommentError("");
                                  }}
                                  aria-label="Edit comment"
                                  className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                                >
                                  <Pencil size={15} />
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleDeleteComment(comment._id)
                                  }
                                  disabled={Boolean(deletingId)}
                                  aria-label="Delete comment"
                                  className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                                >
                                  {isDeleting ? (
                                    <Loader2
                                      size={15}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <Trash2 size={15} />
                                  )}
                                </button>
                              </div>
                            )}
                          </div>

                          {isEditing ? (
                            <div className="mt-4">
                              <textarea
                                value={editingContent}
                                onChange={(event) =>
                                  setEditingContent(event.target.value)
                                }
                                rows={3}
                                maxLength={2000}
                                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                              />

                              <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingId(null);
                                    setEditingContent("");
                                  }}
                                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                                >
                                  <X size={15} />
                                  Cancel
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleUpdateComment(comment._id)
                                  }
                                  disabled={
                                    !editingContent.trim() || savingEdit
                                  }
                                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
                                >
                                  {savingEdit ? (
                                    <Loader2
                                      size={15}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <Save size={15} />
                                  )}
                                  Save changes
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
                              {comment.content}
                            </p>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            <ActivityTimeline issueId={issue._id} />
          </div>

          {/* Issue information sidebar */}
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <Settings2
                size={18}
                className="text-indigo-600"
              />

              <h2 className="text-base font-semibold">
                Issue information
              </h2>
            </div>

            <div className="mt-6 space-y-6">
              {/* Priority */}
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Priority
                </p>

                {canUpdateIssue ? (
                  <select
                    value={issue.priority}
                    disabled={updatingIssue}
                    onChange={(event) =>
                      void handleIssueUpdate(
                        "priority",
                        event.target.value as IssuePriority,
                      )
                    }
                    className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold capitalize text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:opacity-50"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                ) : (
                  <div className="mt-2">
                    <PriorityBadge priority={issue.priority} />
                  </div>
                )}
              </div>

              {/* Status */}
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Status
                </p>

                {canUpdateIssue ? (
                  <select
                    value={issue.status}
                    disabled={updatingIssue}
                    onChange={(event) =>
                      void handleIssueUpdate(
                        "status",
                        event.target.value as IssueStatus,
                      )
                    }
                    className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:opacity-50"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                ) : (
                  <div className="mt-2">
                    <StatusBadge status={issue.status} />
                  </div>
                )}
              </div>

              {updatingIssue && (
                <p className="flex items-center gap-2 text-xs text-indigo-600">
                  <Loader2
                    size={14}
                    className="animate-spin"
                  />
                  Updating issue...
                </p>
              )}

              {issueUpdateError && (
                <p role="alert" className="text-xs text-rose-600">
                  {issueUpdateError}
                </p>
              )}

              {issueUpdateSuccess && (
                <p role="status" className="text-xs text-emerald-600">
                  {issueUpdateSuccess}
                </p>
              )}

              {/* Reporter */}
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Reporter
                </p>

                <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                  <UserRound size={16} />
                  <span className="truncate">
                    {userNames[issue.reporterId] ||
                      `User ${issue.reporterId.slice(0, 8)}`}
                  </span>
                </div>
              </div>

              {/* Developer assignment */}
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Assigned to
                </p>

                {currentUserRole === "admin" ? (
                  <>
                    <select
                      value={issue.assignedToId || ""}
                      disabled={
                        developersLoading || updatingAssignment
                      }
                      onChange={(event) =>
                        void handleAssignment(event.target.value)
                      }
                      className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="">Unassigned</option>

                      {issue.assignedToId &&
                        !developers.some(
                          (developer) =>
                            developer.id === issue.assignedToId,
                        ) && (
                          <option value={issue.assignedToId}>
                            Currently assigned developer
                          </option>
                        )}

                      {developers.map((developer) => (
                        <option
                          key={developer.id}
                          value={developer.id}
                        >
                          {developer.name} ({developer.email})
                        </option>
                      ))}
                    </select>

                    {developersLoading && (
                      <p className="mt-2 flex items-center gap-2 text-xs text-indigo-600">
                        <Loader2
                          size={13}
                          className="animate-spin"
                        />
                        Loading developers...
                      </p>
                    )}

                    {!developersLoading &&
                      developers.length === 0 &&
                      !assignmentError && (
                        <p className="mt-2 text-xs text-slate-400">
                          No developer accounts available.
                        </p>
                      )}

                    {updatingAssignment && (
                      <p className="mt-2 flex items-center gap-2 text-xs text-indigo-600">
                        <Loader2
                          size={13}
                          className="animate-spin"
                        />
                        Updating assignment...
                      </p>
                    )}

                    {assignmentError && (
                      <p
                        role="alert"
                        className="mt-2 text-xs text-rose-600"
                      >
                        {assignmentError}
                      </p>
                    )}

                    {assignmentSuccess && (
                      <p
                        role="status"
                        className="mt-2 text-xs text-emerald-600"
                      >
                        {assignmentSuccess}
                      </p>
                    )}
                  </>
                ) : (
                  <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                    <UserRound size={16} />

                    <span className="truncate">
                      {issue.assignedToId
                        ? userNames[issue.assignedToId] ||
                          developers.find(
                            (developer) =>
                              developer.id === issue.assignedToId,
                          )?.name ||
                          `User ${issue.assignedToId.slice(0, 8)}`
                        : "Unassigned"}
                    </span>
                  </div>
                )}
              </div>

              {/* Created */}
              <div className="border-t border-slate-100 pt-5">
                <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                  <CalendarDays size={14} />
                  Created
                </p>

                <p className="mt-2 text-sm text-slate-600">
                  {formatDate(issue.createdAt)}
                </p>
              </div>

              {/* Last updated */}
              <div>
                <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                  <Clock3 size={14} />
                  Last updated
                </p>

                <p className="mt-2 text-sm text-slate-600">
                  {formatDate(issue.updatedAt)}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default function IssueDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#f7f8fc]">
          <div className="text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" />

            <p className="mt-4 text-sm text-slate-500">
              Loading issue details...
            </p>
          </div>
        </main>
      }
    >
      <IssueDetailsContent />
    </Suspense>
  );
}