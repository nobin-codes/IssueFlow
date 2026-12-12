
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Loader2,
  LogOut,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import {
  getIssues,
  updateIssue,
  deleteIssue,
} from "@/services/issue.service";
import { getDevelopers } from "@/services/user.service";

import type {
  Issue,
  IssuePriority,
  IssueStatus,
} from "@/types/issue";
import type { Developer } from "@/types/user";

const statusOptions: IssueStatus[] = [
  "open",
  "in_progress",
  "resolved",
  "closed",
];

const priorityOptions: IssuePriority[] = [
  "low",
  "medium",
  "high",
  "critical",
];

const statusLabels: Record<IssueStatus, string> = {
  open: "Open",
  in_progress: "In progress",
  resolved: "Resolved",
  closed: "Closed",
};

const priorityLabels: Record<IssuePriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

export default function AdminIssuesPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [issues, setIssues] = useState<Issue[]>([]);
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const userRole = session
    ? (
        session.user as typeof session.user & {
          role?: string;
        }
      ).role
    : undefined;

  const userId = session?.user?.id;

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !userId || userRole !== "admin") return;

    let cancelled = false;

    async function loadData() {
      try {
        const [issueResponse, developerResponse] = await Promise.all([
          getIssues(),
          getDevelopers(),
        ]);

        if (cancelled) return;

        setIssues(issueResponse.data || []);
        setDevelopers(developerResponse.data || []);
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load issue management data.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadData();

    return () => {
      cancelled = true;
    };
  }, [isPending, userId, userRole]);

  const filteredIssues = useMemo(() => {
    const query = search.trim().toLowerCase();

    return issues.filter((issue) => {
      const matchesSearch =
        !query ||
        issue.key.toLowerCase().includes(query) ||
        issue.title.toLowerCase().includes(query) ||
        issue.description.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || issue.status === statusFilter;

      const matchesPriority =
        priorityFilter === "all" || issue.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [issues, search, statusFilter, priorityFilter]);

  const handleUpdate = async (
    issue: Issue,
    payload: {
      status?: IssueStatus;
      priority?: IssuePriority;
      assignedToId?: string | null;
    },
  ) => {
    if (updatingId || deletingId) return;

    setUpdatingId(issue._id);
    setError("");
    setSuccess("");

    try {
      const response = await updateIssue(issue._id, payload);

      setIssues((current) =>
        current.map((item) =>
          item._id === issue._id ? response.data : item,
        ),
      );

      setSuccess(`${issue.key} updated successfully.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update issue.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (issue: Issue) => {
    if (updatingId || deletingId) return;

    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${issue.key} - "${issue.title}"?`,
    );

    if (!confirmed) return;

    setDeletingId(issue._id);
    setError("");
    setSuccess("");

    try {
      await deleteIssue(issue._id);

      setIssues((current) =>
        current.filter((item) => item._id !== issue._id),
      );

      setSuccess(`${issue.key} deleted successfully.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete issue.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleSignOut = async () => {
    try {
      await authClient.signOut();
      router.replace("/login");
      router.refresh();
    } catch (err) {
      console.error("Sign out failed:", err);
    }
  };

  if (isPending || !session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f8fc]">
        <div className="text-center">
          <Loader2
            className="mx-auto animate-spin text-indigo-600"
            size={30}
          />
          <p className="mt-3 text-sm text-slate-500">
            Checking your session...
          </p>
        </div>
      </main>
    );
  }

  if (userRole !== "admin") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f8fc] p-5">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <ShieldCheck className="mx-auto text-rose-600" size={30} />
          <h1 className="mt-5 text-xl font-semibold text-slate-900">
            Admin access required
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Only administrators can manage platform issues.
          </p>
          <button
            type="button"
            onClick={() => router.replace("/")}
            className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Back to dashboard
          </button>
        </div>
      </main>
    );
  }

  const adminName = session.user.name || "Administrator";

  const initials = adminName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const openCount = issues.filter((issue) => issue.status === "open").length;
  const progressCount = issues.filter(
    (issue) => issue.status === "in_progress",
  ).length;
  const resolvedCount = issues.filter(
    (issue) => issue.status === "resolved",
  ).length;
  const unassignedCount = issues.filter(
    (issue) => !issue.assignedToId,
  ).length;

  const getDeveloperName = (developerId: string | null) => {
    if (!developerId) return "Unassigned";

    return (
      developers.find((developer) => developer.id === developerId)?.name ||
      "Unknown developer"
    );
  };

  return (
    <main className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <header className="flex h-[76px] items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <AlertCircle size={21} />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            issueflow<span className="text-indigo-500">.</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-slate-500 sm:block">
            {adminName}
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
            {initials}
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Sign out"
            title="Sign out"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-[1400px] p-5 sm:p-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-indigo-600"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <div className="mt-7">
          <div className="flex items-center gap-2 text-sm font-medium text-indigo-600">
            <ShieldCheck size={17} />
            Administration
          </div>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            Issue management
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Monitor, organize, assign, and manage all platform issues.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total issues",
              value: issues.length,
              color: "text-indigo-600",
              icon: ClipboardList,
            },
            {
              label: "Open issues",
              value: openCount,
              color: "text-amber-600",
              icon: AlertCircle,
            },
            {
              label: "In progress",
              value: progressCount,
              color: "text-blue-600",
              icon: Loader2,
            },
            {
              label: "Unassigned",
              value: unassignedCount,
              color: "text-rose-600",
              icon: ShieldCheck,
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </p>
                  <Icon size={20} className={stat.color} />
                </div>
                <p className="mt-4 text-3xl font-semibold">
                  {loading ? "—" : stat.value}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-500">
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-2">
            Resolved: <strong className="text-slate-800">{resolvedCount}</strong>
          </span>
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-2">
            Developers: <strong className="text-slate-800">{developers.length}</strong>
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-center gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-6 flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          >
            <CheckCircle2 size={18} />
            {success}
          </div>
        )}

        <section className="mt-7 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">All platform issues</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Update issue details and manage developer assignments.
                </p>
              </div>
              <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600">
                {filteredIssues.length} of {issues.length} issues
              </span>
            </div>
          </div>

          <div className="grid gap-3 border-b border-slate-100 p-5 md:grid-cols-3">
            <div className="relative md:col-span-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search issues..."
                aria-label="Search issues"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by status"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="all">All statuses</option>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {statusLabels[status]}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
              aria-label="Filter by priority"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="all">All priorities</option>
              {priorityOptions.map((priority) => (
                <option key={priority} value={priority}>
                  {priorityLabels[priority]}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-20 text-sm text-slate-500">
              <Loader2 size={19} className="animate-spin text-indigo-600" />
              Loading platform issues...
            </div>
          ) : filteredIssues.length === 0 ? (
            <div className="px-5 py-20 text-center">
              <ClipboardList className="mx-auto text-slate-300" size={34} />
              <p className="mt-3 text-sm font-medium text-slate-700">
                No issues found
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredIssues.map((issue) => {
                const isBusy =
                  updatingId === issue._id || deletingId === issue._id;

                return (
                  <article
                    key={issue._id}
                    className="p-5 transition hover:bg-slate-50/60"
                  >
                    <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-indigo-600">
                            {issue.key}
                          </span>
                          <span className="text-xs text-slate-400">
                            {new Date(issue.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <Link
                          href={`/issues/${issue._id}`}
                          className="mt-2 inline-block text-base font-semibold text-slate-800 transition hover:text-indigo-600"
                        >
                          {issue.title}
                        </Link>

                        <p className="mt-1 line-clamp-2 max-w-3xl text-sm leading-6 text-slate-500">
                          {issue.description}
                        </p>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 xl:w-[650px] xl:grid-cols-4">
                        <label className="min-w-0">
                          <span className="mb-1.5 block text-xs font-medium text-slate-500">
                            Status
                          </span>
                          <select
                            value={issue.status}
                            disabled={isBusy || updatingId !== null || deletingId !== null}
                            onChange={(event) =>
                              void handleUpdate(issue, {
                                status: event.target.value as IssueStatus,
                              })
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs outline-none focus:border-indigo-400 disabled:opacity-50"
                          >
                            {statusOptions.map((status) => (
                              <option key={status} value={status}>
                                {statusLabels[status]}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="min-w-0">
                          <span className="mb-1.5 block text-xs font-medium text-slate-500">
                            Priority
                          </span>
                          <select
                            value={issue.priority}
                            disabled={isBusy || updatingId !== null || deletingId !== null}
                            onChange={(event) =>
                              void handleUpdate(issue, {
                                priority: event.target.value as IssuePriority,
                              })
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs outline-none focus:border-indigo-400 disabled:opacity-50"
                          >
                            {priorityOptions.map((priority) => (
                              <option key={priority} value={priority}>
                                {priorityLabels[priority]}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="min-w-0 sm:col-span-2">
                          <span className="mb-1.5 block text-xs font-medium text-slate-500">
                            Assigned developer
                          </span>
                          <select
                            value={issue.assignedToId || ""}
                            disabled={isBusy || updatingId !== null || deletingId !== null}
                            onChange={(event) =>
                              void handleUpdate(issue, {
                                assignedToId: event.target.value || null,
                              })
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs outline-none focus:border-indigo-400 disabled:opacity-50"
                          >
                            <option value="">Unassigned</option>
                            {developers.map((developer) => (
                              <option key={developer.id} value={developer.id}>
                                {developer.name}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                      <div className="text-xs text-slate-500">
                        Assigned to:{" "}
                        <span className="font-medium text-slate-700">
                          {getDeveloperName(issue.assignedToId)}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        {isBusy && (
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                            <Loader2 size={14} className="animate-spin" />
                            {deletingId === issue._id
                              ? "Deleting..."
                              : "Saving..."}
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => void handleDelete(issue)}
                          disabled={updatingId !== null || deletingId !== null}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Trash2 size={14} />
                          Delete issue
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="mt-8 border-t border-slate-200 py-5 text-xs text-slate-400">
          © 2026 IssueFlow. Built with care.
        </footer>
      </div>
    </main>
  );
}
