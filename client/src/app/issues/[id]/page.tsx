
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Loader2,
  UserRound,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getIssueById } from "@/services/issue.service";
import type { Issue } from "@/types/issue";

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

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
              : "Unable to load issue details."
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
            {error || "This issue may have been deleted or is unavailable."}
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
          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-base font-semibold">Description</h2>

            <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {issue.description}
            </p>
          </section>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold">Issue information</h2>

            <div className="mt-6 space-y-6">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Priority
                </p>
                <div className="mt-2">
                  <PriorityBadge priority={issue.priority} />
                </div>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Status
                </p>
                <div className="mt-2">
                  <StatusBadge status={issue.status} />
                </div>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Reporter
                </p>
                <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                  <UserRound size={16} />
                  <span className="truncate">{issue.reporterId}</span>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Assigned to
                </p>
                <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                  <UserRound size={16} />
                  <span className="truncate">
                    {issue.assignedToId || "Unassigned"}
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                  <CalendarDays size={14} />
                  Created
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  {formatDate(issue.createdAt)}
                </p>
              </div>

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
