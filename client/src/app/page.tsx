
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { getIssues } from "@/services/issue.service";
import type { Activity, Issue } from "@/types/issue";

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  const paths: Record<string, React.ReactNode> = {
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    issues: (
      <>
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
        <path d="M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      </>
    ),
    inbox: (
      <>
        <path d="M4 4h16l2 12h-6l-2 3h-4l-2-3H2L4 4Z" />
        <path d="M2 16h6l2 3h4l2-3h6" />
      </>
    ),
    chart: (
      <>
        <path d="M3 3v18h18" />
        <path d="m8 14 4-4 4 3 5-7" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.6-1.4-2.4 1.4-1.1a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.6 1.4 2.4-1.4 1.1a8 8 0 0 1 0 2Z" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    dots: (
      <>
        <circle cx="5" cy="12" r="1" />
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    filter: <path d="M4 7h16M7 12h10M10 17h4" />,
    logout: (
      <>
        <path d="M10 17l5-5-5-5" />
        <path d="M15 12H3" />
        <path d="M12 3h6a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-6" />
      </>
    ),
  };

  return <svg {...common}>{paths[name] || paths.grid}</svg>;
}

function StatCard({
  label,
  value,
  change,
  icon,
  iconBg,
}: {
  label: string;
  value: string;
  change: string;
  icon: string;
  iconBg: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconBg}`}
        >
          <Icon name={icon} size={19} />
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between">
        <h3 className="text-3xl font-semibold tracking-tight text-slate-900">
          {value}
        </h3>
        <span className="text-xs font-medium text-slate-400">{change}</span>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const labels: Record<string, string> = {
    open: "Open",
    in_progress: "In Progress",
    resolved: "Resolved",
    closed: "Closed",
  };

  const styles: Record<string, string> = {
    open: "bg-blue-50 text-blue-700",
    in_progress: "bg-violet-50 text-violet-700",
    resolved: "bg-emerald-50 text-emerald-700",
    closed: "bg-slate-100 text-slate-600",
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

function formatRelativeTime(date: string) {
  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) return "Recently";

  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;

  return new Date(date).toLocaleDateString();
}

function activityLabel(action: Activity["action"]) {
  const labels: Record<Activity["action"], string> = {
    issue_created: "created an issue",
    status_changed: "updated an issue status",
    priority_changed: "changed an issue priority",
    assignment_changed: "changed an issue assignment",
    comment_added: "added a comment",
    comment_updated: "updated a comment",
    comment_deleted: "deleted a comment",
  };

  return labels[action] || "updated an issue";
}

export default function Home() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [issues, setIssues] = useState<Issue[]>([]);
  const [activities, setActivities] = useState<
    (Activity & { issueKey: string })[]
  >([]);
  const [isLoadingIssues, setIsLoadingIssues] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const filteredIssues = issues
    .filter((issue) => {
      const query = searchQuery.trim().toLowerCase();

      const matchesSearch =
        !query ||
        issue.title.toLowerCase().includes(query) ||
        issue.key.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || issue.status === statusFilter;

      const matchesPriority =
        priorityFilter === "all" || issue.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    })
    .sort((a, b) => {
      const first = new Date(a.createdAt).getTime();
      const second = new Date(b.createdAt).getTime();

      return sortOrder === "newest" ? second - first : first - second;
    });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredIssues.length / itemsPerPage),
  );

  // Keep the displayed page within the available page range.
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedIssues = filteredIssues.slice(
    (safeCurrentPage - 1) * itemsPerPage,
    safeCurrentPage * itemsPerPage,
  );

  const startItem =
    filteredIssues.length === 0
      ? 0
      : (safeCurrentPage - 1) * itemsPerPage + 1;

  const endItem = Math.min(
    safeCurrentPage * itemsPerPage,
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

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !session) return;

    let cancelled = false;

    const loadDashboard = async () => {
      setIsLoadingIssues(true);
      setDashboardError("");

      try {
        const response = await getIssues();

        if (cancelled) return;

        const issueList = response.data || [];
        setIssues(issueList);

        // Load activity for the latest 10 issues.
        const recentIssues = issueList.slice(0, 10);

        const activityResults = await Promise.allSettled(
          recentIssues.map(async (issue) => {
            const result = await api.request<{
              success: boolean;
              count: number;
              data: Activity[];
            }>(`/activities/issues/${issue._id}`);

            return (result.data || []).map((activity) => ({
              ...activity,
              issueKey: issue.key,
            }));
          }),
        );

        if (cancelled) return;

        const combinedActivities = activityResults
          .filter(
            (
              result,
            ): result is PromiseFulfilledResult<
              (Activity & { issueKey: string })[]
            > => result.status === "fulfilled",
          )
          .flatMap((result) => result.value)
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime(),
          );

        setActivities(combinedActivities.slice(0, 4));
      } catch (error) {
        if (!cancelled) {
          setDashboardError(
            error instanceof Error
              ? error.message
              : "Unable to load dashboard data.",
          );
        }
      } finally {
        if (!cancelled) setIsLoadingIssues(false);
      }
    };

    void loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [isPending, session]);

  const handleSignOut = async () => {
    try {
      await authClient.signOut();
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Sign out failed:", error);
    }
  };

  if (isPending || !session) {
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

  const userName = session.user.name || "Account";

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const totalIssues = issues.length;
  const openIssues = issues.filter((issue) => issue.status === "open").length;

  const inProgressIssues = issues.filter(
    (issue) => issue.status === "in_progress",
  ).length;

  const resolvedIssues = issues.filter(
    (issue) => issue.status === "resolved" || issue.status === "closed",
  ).length;

  const otherIssues =
    totalIssues - openIssues - inProgressIssues - resolvedIssues;

  const percentage = (count: number) =>
    totalIssues === 0 ? 0 : (count / totalIssues) * 100;

  const resolvedEnd = percentage(resolvedIssues);
  const progressEnd = resolvedEnd + percentage(inProgressIssues);
  const openEnd = progressEnd + percentage(openIssues);

  const chartBackground =
    totalIssues === 0
      ? "#e2e8f0"
      : `conic-gradient(
          #6366f1 0% ${resolvedEnd}%,
          #a78bfa ${resolvedEnd}% ${progressEnd}%,
          #fbbf24 ${progressEnd}% ${openEnd}%,
          #e2e8f0 ${openEnd}% 100%
        )`;

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <main className="min-h-screen bg-[#f7f8fc] text-slate-900 lg:flex">
      <aside className="flex w-full shrink-0 flex-col border-r border-slate-200 bg-[#111827] text-white lg:fixed lg:inset-y-0 lg:w-[250px]">
        <div className="flex h-[76px] items-center gap-3 border-b border-white/10 px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500">
            <Icon name="issues" size={21} />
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
            {[
              ["grid", "Overview", true],
              ["issues", "All issues", false],
              ["inbox", "My assignments", false],
              ["chart", "Reports", false],
              ["users", "Team members", false],
            ].map(([icon, label, active]) => (
              <div
                key={label as string}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${
                  active
                    ? "bg-indigo-500/15 font-medium text-indigo-300"
                    : "text-slate-400"
                }`}
              >
                <Icon name={icon as string} size={18} />
                {label as string}

                {label === "All issues" && (
                  <span className="ml-auto rounded-md bg-white/10 px-2 py-0.5 text-[11px]">
                    {totalIssues}
                  </span>
                )}
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-8 px-4">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            Preferences
          </p>

          <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400">
            <Icon name="settings" size={18} />
            Settings
          </div>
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
              <p className="truncate text-xs text-slate-500">
                {session.user.email}
              </p>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <Icon name="logout" size={18} />
            </button>
          </div>
        </div>
      </aside>

      <section className="min-w-0 flex-1 lg:ml-[250px]">
        <header className="flex h-[76px] items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <div>
            <p className="text-xs text-slate-400">Workspace / Overview</p>
            <h1 className="mt-1 text-sm font-semibold">Overview</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Search"
              className="hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 sm:flex"
            >
              <Icon name="search" size={18} />
            </button>

            <button
              type="button"
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500"
            >
              <Icon name="bell" size={18} />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-indigo-500" />
            </button>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
              {initials}
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] p-5 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm text-slate-500">{today}</p>

              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-[28px]">
                Good afternoon, {userName} <span>✦</span>
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Here&apos;s what&apos;s happening across your workspace.
              </p>
            </div>

            <button
              type="button"
              onClick={() => router.push("/issues/new")}
              className="flex h-10 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white shadow-sm shadow-indigo-200 transition hover:bg-indigo-700"
            >
              <Icon name="plus" size={17} />
              Create new issue
            </button>
          </div>

          {dashboardError && (
            <div className="mt-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {dashboardError}
            </div>
          )}

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total issues"
              value={isLoadingIssues ? "..." : String(totalIssues)}
              change="In your workspace"
              icon="issues"
              iconBg="bg-indigo-50 text-indigo-600"
            />

            <StatCard
              label="Open issues"
              value={isLoadingIssues ? "..." : String(openIssues)}
              change="Awaiting attention"
              icon="inbox"
              iconBg="bg-blue-50 text-blue-600"
            />

            <StatCard
              label="In progress"
              value={isLoadingIssues ? "..." : String(inProgressIssues)}
              change="Currently being worked on"
              icon="clock"
              iconBg="bg-violet-50 text-violet-600"
            />

            <StatCard
              label="Resolved"
              value={isLoadingIssues ? "..." : String(resolvedIssues)}
              change="Resolved or closed"
              icon="check"
              iconBg="bg-emerald-50 text-emerald-600"
            />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.8fr)]">
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="border-b border-slate-100 px-5 py-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">Recent issues</h3>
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
                    <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      <Icon name="search" size={16} />
                    </div>

                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(event) => {
                        setSearchQuery(event.target.value);
                        setCurrentPage(1);
                      }}
                      placeholder="Search by title or key..."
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
                      className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead className="bg-slate-50/80 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-5 py-3">Issue</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Priority</th>
                      <th className="px-4 py-3">Assignee</th>
                      <th className="px-4 py-3">Updated</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {isLoadingIssues ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-10 text-center text-sm text-slate-400"
                        >
                          Loading issues...
                        </td>
                      </tr>
                    ) : filteredIssues.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-10 text-center text-sm text-slate-400"
                        >
                          {issues.length === 0
                            ? "No issues found. Create your first issue to get started."
                            : "No issues match your search or filters."}
                        </td>
                      </tr>
                    ) : (
                      paginatedIssues.map((issue) => (
                        <tr
                          key={issue._id}
                          onClick={() => router.push(`/issues/${issue._id}`)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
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
                            <span
                              className={`text-xs font-medium ${
                                issue.priority === "critical"
                                  ? "text-rose-600"
                                  : issue.priority === "high"
                                    ? "text-orange-600"
                                    : issue.priority === "medium"
                                      ? "text-amber-600"
                                      : "text-slate-500"
                              }`}
                            >
                              {issue.priority.charAt(0).toUpperCase() +
                                issue.priority.slice(1)}
                            </span>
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
                            {formatRelativeTime(issue.updatedAt)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-5 py-4">
                <span className="text-xs text-slate-400">
                  Showing {startItem}-{endItem} of {filteredIssues.length}{" "}
                  issues
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((page) => Math.max(1, page - 1))
                    }
                    disabled={
                      safeCurrentPage === 1 || filteredIssues.length === 0
                    }
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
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
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </section>

            <div className="space-y-6">
              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">Issue distribution</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Current workspace overview
                    </p>
                  </div>

                  <Icon name="dots" size={19} />
                </div>

                <div className="mt-6 flex items-center gap-6">
                  <div
                    className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full"
                    style={{ background: chartBackground }}
                  >
                    <div className="flex h-[94px] w-[94px] flex-col items-center justify-center rounded-full bg-white">
                      <span className="text-2xl font-semibold">
                        {totalIssues}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Total issues
                      </span>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1 space-y-3">
                    {[
                      ["Resolved", resolvedIssues, "bg-indigo-500"],
                      ["In progress", inProgressIssues, "bg-violet-400"],
                      ["Open", openIssues, "bg-amber-400"],
                      ["Other", otherIssues, "bg-slate-300"],
                    ].map(([label, value, color]) => (
                      <div
                        key={String(label)}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="flex items-center gap-2 text-slate-500">
                          <span className={`h-2 w-2 rounded-full ${color}`} />
                          {label}
                        </span>

                        <span className="font-semibold text-slate-800">
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">Recent activity</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Latest recorded updates
                    </p>
                  </div>

                  <button
                    type="button"
                    className="text-xs font-medium text-indigo-600"
                  >
                    See all
                  </button>
                </div>

                <div className="mt-5 space-y-5">
                  {isLoadingIssues ? (
                    <p className="text-xs text-slate-400">
                      Loading activity...
                    </p>
                  ) : activities.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No activity recorded yet.
                    </p>
                  ) : (
                    activities.map((activity) => (
                      <div key={activity._id} className="flex gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-semibold text-indigo-700">
                          IF
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs leading-5 text-slate-600">
                            <span className="font-semibold text-slate-800">
                              A team member
                            </span>{" "}
                            {activityLabel(activity.action)}{" "}
                            <span className="font-medium text-indigo-600">
                              {activity.issueKey}
                            </span>
                          </p>

                          <p className="mt-1 text-[11px] text-slate-400">
                            {activity.details} ·{" "}
                            {formatRelativeTime(activity.createdAt)}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>
          </div>

          <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-slate-200 py-5 text-xs text-slate-400 sm:flex-row">
            <p>© 2026 IssueFlow. Built with care.</p>
            <p>Organize better. Resolve faster.</p>
          </footer>
        </div>
      </section>
    </main>
  );
}
