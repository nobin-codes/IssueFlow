
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Clock3,
  Filter,
  Grid2X2,
  ListTodo,
  LogOut,
  Plus,
  Search,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getIssues } from "@/services/issue.service";
import type { Issue } from "@/types/issue";

const ITEMS_PER_PAGE = 10;

type UserRole = "customer" | "developer" | "admin";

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
      className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {labels[status] || status}
    </span>
  );
}

function PriorityLabel({ priority }: { priority: string }) {
  const styles: Record<string, string> = {
    low: "text-slate-500",
    medium: "text-amber-600",
    high: "text-orange-600",
    critical: "text-rose-600",
  };

  return (
    <span
      className={`text-xs font-semibold capitalize ${
        styles[priority] || "text-slate-500"
      }`}
    >
      {priority}
    </span>
  );
}

function formatRelativeTime(date: string) {
  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) return "Recently";

  const seconds = Math.max(
    0,
    Math.floor((Date.now() - timestamp) / 1000),
  );

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;

  return new Date(date).toLocaleDateString();
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: number;
  icon: typeof ListTodo;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}
        >
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">
        {value}
      </p>
    </div>
  );
}

function LoadingScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8fc]">
      <div className="text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
        <p className="mt-4 text-sm text-slate-500">
          Checking your session...
        </p>
      </div>
    </main>
  );
}

export default function AllIssuesPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const userRole =
  (session?.user as { role?: UserRole } | undefined)?.role ?? "customer";

  const [issues, setIssues] = useState<Issue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (userRole === "admin") {
      router.replace("/admin");
    }
  }, [isPending, session, userRole, router]);

  useEffect(() => {
    if (isPending || !session || userRole === "admin") return;

    let cancelled = false;

    const loadIssues = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await getIssues();

        if (!cancelled) {
          setIssues(response.data ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load issues.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadIssues();

    return () => {
      cancelled = true;
    };
  }, [isPending, session, userRole]);

  const filteredIssues = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return issues
      .filter((issue) => {
        const matchesSearch =
          !query ||
          issue.title.toLowerCase().includes(query) ||
          issue.key.toLowerCase().includes(query) ||
          issue.description.toLowerCase().includes(query);

        const matchesStatus =
          statusFilter === "all" || issue.status === statusFilter;

        const matchesPriority =
          priorityFilter === "all" ||
          issue.priority === priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;
      })
      .sort((a, b) => {
        const first = new Date(a.createdAt).getTime();
        const second = new Date(b.createdAt).getTime();

        return sortOrder === "newest"
          ? second - first
          : first - second;
      });
  }, [issues, searchQuery, statusFilter, priorityFilter, sortOrder]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredIssues.length / ITEMS_PER_PAGE),
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedIssues = filteredIssues.slice(
    (safeCurrentPage - 1) * ITEMS_PER_PAGE,
    safeCurrentPage * ITEMS_PER_PAGE,
  );

  const startItem =
    filteredIssues.length === 0
      ? 0
      : (safeCurrentPage - 1) * ITEMS_PER_PAGE + 1;

  const endItem = Math.min(
    safeCurrentPage * ITEMS_PER_PAGE,
    filteredIssues.length,
  );

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    statusFilter !== "all" ||
    priorityFilter !== "all" ||
    sortOrder !== "newest";

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setSortOrder("newest");
    setCurrentPage(1);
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

  if (isPending || !session || userRole === "admin") {
    return <LoadingScreen />;
  }

  const userName = session.user.name || "Account";

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const openCount = issues.filter(
    (issue) => issue.status === "open",
  ).length;

  const inProgressCount = issues.filter(
    (issue) => issue.status === "in_progress",
  ).length;

  const resolvedCount = issues.filter(
    (issue) =>
      issue.status === "resolved" || issue.status === "closed",
  ).length;

  const isDeveloper = userRole === "developer";

  const pageTitle = isDeveloper ? "Assigned issues" : "My issues";

  return (
    <main className="min-h-screen bg-[#f7f8fc] text-slate-900 lg:flex">
      <aside className="flex w-full shrink-0 flex-col border-r border-slate-200 bg-[#111827] text-white lg:fixed lg:inset-y-0 lg:w-[250px]">
        <div className="flex h-[76px] items-center gap-3 border-b border-white/10 px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500">
            <AlertCircle size={21} />
          </div>

          <span className="text-lg font-semibold tracking-tight">
            issueflow<span className="text-indigo-400">.</span>
          </span>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            Workspace
          </p>

          <nav className="space-y-1">
            <Link
              href="/"
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
            >
              <Grid2X2 size={18} />
              Overview
            </Link>

            <Link
              href="/issues"
              aria-current="page"
              className="flex items-center gap-3 rounded-lg bg-indigo-500/15 px-3 py-2.5 text-sm font-medium text-indigo-300"
            >
              <ListTodo size={18} />
              {pageTitle}

              <span className="ml-auto rounded-md bg-white/10 px-2 py-0.5 text-[11px]">
                {issues.length}
              </span>
            </Link>

            {isDeveloper ? (
              <Link
                href="/my-assignments"
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                <CircleDot size={18} />
                My assignments
              </Link>
            ) : (
              <Link
                href="/issues/new"
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                <Plus size={18} />
                Create an issue
              </Link>
            )}
          </nav>
        </div>

        <div className="mt-auto hidden p-4 lg:block">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              System operational
            </div>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Your workspace is running smoothly.
            </p>
          </div>

          <div className="mt-4 flex items-center gap-3 border-t border-white/10 pt-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-xs font-semibold">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{userName}</p>
              <p className="truncate text-xs capitalize text-slate-500">
                {userRole}
              </p>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      <section className="min-w-0 flex-1 lg:ml-[250px]">
        <header className="flex h-[76px] items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <div>
            <p className="text-xs text-slate-400">
              Workspace / {pageTitle}
            </p>
            <h1 className="mt-1 text-sm font-semibold">{pageTitle}</h1>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
            {initials}
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] p-5 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm text-slate-500">
                {isDeveloper
                  ? "Review and manage issues assigned to you."
                  : "Manage and track the issues you have reported."}
              </p>

              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-[28px]">
                {pageTitle}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {isDeveloper
                  ? "Your assigned work, organized in one place."
                  : "Keep track of your submitted issues and their progress."}
              </p>
            </div>

            {!isDeveloper && (
              <button
                type="button"
                onClick={() => router.push("/issues/new")}
                className="flex h-10 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700"
              >
                <Plus size={17} />
                Create new issue
              </button>
            )}
          </div>

          {error && (
            <div className="mt-6 flex items-center gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total issues"
              value={isLoading ? 0 : issues.length}
              icon={ListTodo}
              color="bg-indigo-50 text-indigo-600"
            />

            <StatCard
              label="Open issues"
              value={isLoading ? 0 : openCount}
              icon={CircleDot}
              color="bg-blue-50 text-blue-600"
            />

            <StatCard
              label="In progress"
              value={isLoading ? 0 : inProgressCount}
              icon={Clock3}
              color="bg-violet-50 text-violet-600"
            />

            <StatCard
              label="Resolved"
              value={isLoading ? 0 : resolvedCount}
              icon={CheckCircle2}
              color="bg-emerald-50 text-emerald-600"
            />
          </div>

          <section className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-5 py-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold">Issue directory</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Search, filter and organize your issues.
                  </p>
                </div>

                <span className="text-xs font-medium text-slate-400">
                  {filteredIssues.length} results
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <div className="relative sm:col-span-2 xl:col-span-1">
                  <Search
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => {
                      setSearchQuery(event.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Search issues..."
                    aria-label="Search issues"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(event) => {
                    setStatusFilter(event.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="Filter by status"
                  className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="all">All statuses</option>
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>

                <select
                  value={priorityFilter}
                  onChange={(event) => {
                    setPriorityFilter(event.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="Filter by priority"
                  className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="all">All priorities</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>

                <select
                  value={sortOrder}
                  onChange={(event) => {
                    setSortOrder(event.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="Sort issues"
                  className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                </select>
              </div>

              {hasActiveFilters && (
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
                  >
                    <X size={14} />
                    Clear filters
                  </button>
                </div>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-slate-50/80 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Issue</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Assignee</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3">Updated</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {isLoading ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-12 text-center text-sm text-slate-400"
                      >
                        <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />
                        Loading issues...
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-12 text-center text-sm text-slate-400"
                      >
                        Unable to display issues.
                      </td>
                    </tr>
                  ) : filteredIssues.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-14 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                          <Filter size={22} />
                        </div>

                        <p className="mt-3 text-sm font-medium text-slate-700">
                          {issues.length === 0
                            ? "No issues yet"
                            : "No matching issues"}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {issues.length === 0
                            ? isDeveloper
                              ? "No issues have been assigned to you yet."
                              : "Create your first issue to get started."
                            : "Try changing your search or filters."}
                        </p>

                        {issues.length === 0 && !isDeveloper && (
                          <button
                            type="button"
                            onClick={() => router.push("/issues/new")}
                            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-indigo-700"
                          >
                            <Plus size={15} />
                            Create issue
                          </button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    paginatedIssues.map((issue) => (
                      <tr
                        key={issue._id}
                        onClick={() => router.push(`/issues/${issue._id}`)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            router.push(`/issues/${issue._id}`);
                          }
                        }}
                        tabIndex={0}
                        role="link"
                        aria-label={`View issue ${issue.key}: ${issue.title}`}
                        className="cursor-pointer transition hover:bg-indigo-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
                      >
                        <td className="px-5 py-4">
                          <p className="text-xs font-medium text-indigo-600">
                            {issue.key}
                          </p>

                          <p className="mt-1 text-sm font-medium text-slate-800">
                            {issue.title}
                          </p>

                          <p className="mt-1 max-w-[260px] truncate text-xs text-slate-400">
                            {issue.description}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <StatusBadge status={issue.status} />
                        </td>

                        <td className="px-4 py-4">
                          <PriorityLabel priority={issue.priority} />
                        </td>

                        <td className="px-4 py-4">
                          {issue.assignedToId ? (
                            <span
                              title={issue.assignedToId}
                              className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-[10px] font-semibold text-violet-700"
                            >
                              {issue.assignedToId.slice(0, 2).toUpperCase()}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">
                              Unassigned
                            </span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-400">
                          {formatRelativeTime(issue.createdAt)}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-400">
                          {formatRelativeTime(issue.updatedAt)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-5 py-4">
              <span className="text-xs text-slate-400">
                Showing {startItem}-{endItem} of {filteredIssues.length} issues
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  disabled={safeCurrentPage === 1 || filteredIssues.length === 0}
                  aria-label="Previous page"
                  className="flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>

                <span className="whitespace-nowrap px-2 text-xs text-slate-500">
                  Page {safeCurrentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1),
                    )
                  }
                  disabled={
                    safeCurrentPage >= totalPages ||
                    filteredIssues.length === 0
                  }
                  aria-label="Next page"
                  className="flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </section>

          <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-slate-200 py-5 text-xs text-slate-400 sm:flex-row">
            <p>© 2026 IssueFlow. Built with care.</p>
            <p>Organize better. Resolve faster.</p>
          </footer>
        </div>
      </section>
    </main>
  );
}
