
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { getAllActivities } from "@/services/activity.service";
import type { Activity as ActivityItem } from "@/types/issue";

const formatLabel = (value: string) =>
  value.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

const actionOptions = [
  "all",
  "issue_created",
  "status_changed",
  "priority_changed",
  "assignment_changed",
  "comment_added",
  "comment_updated",
  "comment_deleted",
];

export default function AdminActivityPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");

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

  const fetchActivities = useCallback(async () => {
    if (!userId || userRole !== "admin") return;

    setLoading(true);
    setError("");

    try {
      const response = await getAllActivities();
      setActivities(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load activity history.",
      );
    } finally {
      setLoading(false);
    }
  }, [userId, userRole]);

  useEffect(() => {
  if (isPending || !userId || userRole !== "admin") return;

  let cancelled = false;

  const loadActivities = async () => {
    setError("");

    try {
      const response = await getAllActivities();

      if (!cancelled) {
        setActivities(response.data);
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load activity history.",
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  void loadActivities();

  return () => {
    cancelled = true;
  };
}, [isPending, userId, userRole]);

  const filteredActivities = useMemo(() => {
    const query = search.trim().toLowerCase();

    return activities.filter((item) => {
      const matchesAction =
        actionFilter === "all" || item.action === actionFilter;

      const matchesSearch =
        !query ||
        item.details.toLowerCase().includes(query) ||
        item.actorId.toLowerCase().includes(query) ||
        item.issueId.toLowerCase().includes(query) ||
        item.action.toLowerCase().includes(query);

      return matchesAction && matchesSearch;
    });
  }, [activities, search, actionFilter]);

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
        <Loader2 className="animate-spin text-indigo-600" size={30} />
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
            Only administrators can view platform activity.
          </p>
          <button
            onClick={() => router.replace("/")}
            className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white"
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

  const stats = [
    {
      label: "Total activities",
      value: activities.length,
      icon: Activity,
      color: "text-indigo-600",
      background: "bg-indigo-50",
    },
    {
      label: "Issue created",
      value: activities.filter((item) => item.action === "issue_created").length,
      icon: CheckCircle2,
      color: "text-emerald-600",
      background: "bg-emerald-50",
    },
    {
      label: "Comments",
      value: activities.filter((item) =>
        item.action.startsWith("comment_"),
      ).length,
      icon: Clock3,
      color: "text-blue-600",
      background: "bg-blue-50",
    },
    {
      label: "Other updates",
      value: activities.filter(
        (item) =>
          !item.action.startsWith("comment_") &&
          item.action !== "issue_created",
      ).length,
      icon: RefreshCw,
      color: "text-amber-600",
      background: "bg-amber-50",
    },
  ];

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
            onClick={handleSignOut}
            aria-label="Sign out"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-[1200px] p-5 sm:p-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-indigo-600"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-indigo-600">
              <ShieldCheck size={17} />
              Administration
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              Activity log
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Track changes and actions recorded across IssueFlow.
            </p>
          </div>

          <button
            onClick={() => void fetchActivities()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:text-indigo-600 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    {item.label}
                  </p>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.background} ${item.color}`}
                  >
                    <Icon size={20} />
                  </div>
                </div>
                <p className="mt-4 text-3xl font-semibold tracking-tight">
                  {item.value}
                </p>
              </div>
            );
          })}
        </section>

        <section className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-semibold">All platform activities</h2>
            <p className="mt-1 text-xs text-slate-500">
              Search and filter the recorded activity history.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_240px]">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search activity, details or IDs..."
                  className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <select
                value={actionFilter}
                onChange={(event) => setActionFilter(event.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
              >
                {actionOptions.map((action) => (
                  <option key={action} value={action}>
                    {action === "all" ? "All activities" : formatLabel(action)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="m-5 flex items-center gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
              <Loader2 size={20} className="animate-spin text-indigo-600" />
              Loading activities...
            </div>
          ) : filteredActivities.length ? (
            <div className="divide-y divide-slate-100">
              {filteredActivities.map((item) => (
                <div
                  key={item._id}
                  className="flex gap-4 px-5 py-5 transition hover:bg-slate-50/70"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                    {item.action === "issue_created" ? (
                      <CheckCircle2 size={18} />
                    ) : item.action === "comment_deleted" ? (
                      <XCircle size={18} />
                    ) : (
                      <Activity size={18} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-800">
                      {formatLabel(item.action)}
                    </p>
                    <p className="mt-1 break-words text-sm leading-6 text-slate-600">
                      {item.details}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                      <span>Actor ID: {item.actorId}</span>
                      <span>Issue ID: {item.issueId.toString()}</span>
                      <span>
                        {new Date(item.createdAt).toLocaleString("en-BD", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                      <Link
                        href={`/issues/${item.issueId.toString()}`}
                        className="font-medium text-indigo-600 hover:text-indigo-800"
                      >
                        View issue
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-5 py-16 text-center">
              <Activity className="mx-auto text-slate-300" size={32} />
              <p className="mt-3 text-sm font-medium text-slate-700">
                No activities found
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Try changing your search or filter.
              </p>
            </div>
          )}

          {!loading && (
            <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-400">
              Showing {filteredActivities.length} of {activities.length} activities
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
