
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Clock3,
  Code2,
  Loader2,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Users,
  UserRound,
  XCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getAdminAnalytics } from "@/services/analytics.service";
import type { AdminAnalytics } from "@/types/analytics";

const statusColors: Record<string, string> = {
  open: "bg-blue-500",
  inProgress: "bg-amber-500",
  resolved: "bg-emerald-500",
  closed: "bg-slate-500",
};

const priorityColors: Record<string, string> = {
  low: "bg-slate-400",
  medium: "bg-blue-500",
  high: "bg-orange-500",
  critical: "bg-rose-500",
};

const formatLabel = (value: string) =>
  value.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

export default function AdminAnalyticsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const fetchAnalytics = useCallback(async () => {
    if (!userId || userRole !== "admin") return;

    setLoading(true);
    setError("");

    try {
      const response = await getAdminAnalytics();
      setAnalytics(response.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load analytics data.",
      );
    } finally {
      setLoading(false);
    }
  }, [userId, userRole]);

  useEffect(() => {
  if (isPending || !userId || userRole !== "admin") return;

  let cancelled = false;

  const loadAnalytics = async () => {
    try {
      const response = await getAdminAnalytics();

      if (!cancelled) {
        setAnalytics(response.data);
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load analytics.",
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  void loadAnalytics();

  return () => {
    cancelled = true;
  };
}, [isPending, userId, userRole]);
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
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <ShieldCheck size={26} />
          </div>

          <h1 className="mt-5 text-xl font-semibold text-slate-900">
            Admin access required
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Only administrators can view platform analytics.
          </p>

          <button
            type="button"
            onClick={() => router.replace("/")}
            className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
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

  const statusItems = analytics
    ? [
        { label: "Open", value: analytics.issues.byStatus.open, key: "open" },
        {
          label: "In progress",
          value: analytics.issues.byStatus.inProgress,
          key: "inProgress",
        },
        {
          label: "Resolved",
          value: analytics.issues.byStatus.resolved,
          key: "resolved",
        },
        {
          label: "Closed",
          value: analytics.issues.byStatus.closed,
          key: "closed",
        },
      ]
    : [];

  const priorityItems = analytics
    ? [
        { label: "Low", value: analytics.issues.byPriority.low, key: "low" },
        {
          label: "Medium",
          value: analytics.issues.byPriority.medium,
          key: "medium",
        },
        {
          label: "High",
          value: analytics.issues.byPriority.high,
          key: "high",
        },
        {
          label: "Critical",
          value: analytics.issues.byPriority.critical,
          key: "critical",
        },
      ]
    : [];

  const getPercentage = (value: number, total: number) =>
    total > 0 ? Math.round((value / total) * 100) : 0;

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
              Platform analytics
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Monitor users, issues, priorities, and platform activity.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void fetchAnalytics()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh data
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            <div className="flex items-center gap-3">
              <AlertCircle size={18} />
              {error}
            </div>

            <button
              type="button"
              onClick={() => void fetchAnalytics()}
              className="font-semibold hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        <section className="mt-8">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 size={18} className="text-indigo-600" />
            <h2 className="font-semibold">Platform overview</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Total users",
                value: analytics?.users.total,
                icon: Users,
                color: "text-indigo-600",
                background: "bg-indigo-50",
              },
              {
                label: "Customers",
                value: analytics?.users.customers,
                icon: UserRound,
                color: "text-blue-600",
                background: "bg-blue-50",
              },
              {
                label: "Developers",
                value: analytics?.users.developers,
                icon: Code2,
                color: "text-emerald-600",
                background: "bg-emerald-50",
              },
              {
                label: "Administrators",
                value: analytics?.users.admins,
                icon: ShieldCheck,
                color: "text-violet-600",
                background: "bg-violet-50",
              },
            ].map((item) => {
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
                    {loading && !analytics ? "—" : (item.value ?? 0)}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total issues
                </p>
                <p className="mt-2 text-3xl font-semibold tracking-tight">
                  {loading && !analytics
                    ? "—"
                    : (analytics?.issues.total ?? 0)}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Activity size={23} />
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Activity size={19} className="text-indigo-600" />
              <h2 className="font-semibold">Issues by status</h2>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Distribution of issues across their current statuses.
            </p>

            {loading && !analytics ? (
              <div className="flex h-48 items-center justify-center">
                <Loader2 className="animate-spin text-indigo-600" size={24} />
              </div>
            ) : (
              <div className="mt-7 space-y-6">
                {statusItems.map((item) => {
                  const percentage = getPercentage(
                    item.value,
                    analytics?.issues.total ?? 0,
                  );

                  return (
                    <div key={item.key}>
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="font-medium text-slate-700">
                          {item.label}
                        </span>
                        <span className="text-slate-500">
                          {item.value}{" "}
                          <span className="text-xs">
                            ({percentage}%)
                          </span>
                        </span>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${statusColors[item.key]}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <BarChart3 size={19} className="text-indigo-600" />
              <h2 className="font-semibold">Issues by priority</h2>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Understand how issue priorities are distributed.
            </p>

            {loading && !analytics ? (
              <div className="flex h-48 items-center justify-center">
                <Loader2 className="animate-spin text-indigo-600" size={24} />
              </div>
            ) : (
              <div className="mt-7 space-y-6">
                {priorityItems.map((item) => {
                  const percentage = getPercentage(
                    item.value,
                    analytics?.issues.total ?? 0,
                  );

                  return (
                    <div key={item.key}>
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="font-medium text-slate-700">
                          {item.label}
                        </span>
                        <span className="text-slate-500">
                          {item.value}{" "}
                          <span className="text-xs">
                            ({percentage}%)
                          </span>
                        </span>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${priorityColors[item.key]}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5">
            <div>
              <div className="flex items-center gap-2">
                <Clock3 size={19} className="text-indigo-600" />
                <h2 className="font-semibold">Recent platform activity</h2>
              </div>

              <p className="mt-1 text-xs text-slate-500">
                The latest activity recorded across your platform.
              </p>
            </div>

            <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600">
              Latest 8 events
            </span>
          </div>

          {loading && !analytics ? (
            <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
              <Loader2 size={19} className="animate-spin text-indigo-600" />
              Loading activity...
            </div>
          ) : analytics?.recentActivities.length ? (
            <div className="divide-y divide-slate-100">
              {analytics.recentActivities.map((activity) => (
                <div
                  key={activity._id}
                  className="flex gap-4 px-5 py-5 transition hover:bg-slate-50/70"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                    {activity.action === "issue_created" ? (
                      <CheckCircle2 size={18} />
                    ) : activity.action === "comment_deleted" ? (
                      <XCircle size={18} />
                    ) : (
                      <Activity size={18} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-800">
                      {formatLabel(activity.action)}
                    </p>

                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      {activity.details}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                      <span>
                        {activity.actor?.name || "Unknown user"}
                      </span>

                      {activity.actor?.role && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 capitalize text-slate-500">
                          {activity.actor.role}
                        </span>
                      )}

                      {activity.issue && (
                        <Link
                          href={`/issues/${activity.issue._id}`}
                          className="font-medium text-indigo-600 hover:text-indigo-800"
                        >
                          {activity.issue.key}
                        </Link>
                      )}

                      <span>
                        {new Date(activity.createdAt).toLocaleString(
                          "en-BD",
                          {
                            dateStyle: "medium",
                            timeStyle: "short",
                          },
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-5 py-16 text-center">
              <Activity
                className="mx-auto text-slate-300"
                size={32}
              />
              <p className="mt-3 text-sm font-medium text-slate-700">
                No platform activity yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                New issue and comment activities will appear here.
              </p>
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
