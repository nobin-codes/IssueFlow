
"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  UserRound,
  Mail,
  Ticket,
  CircleDot,
  Clock3,
  CheckCircle2,
  Loader2,
  AlertCircle,
  CalendarDays,
  ExternalLink,
  Search,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { getCustomers } from "@/services/user.service";
import { getIssues } from "@/services/issue.service";

import type { Customer } from "@/types/user";
import type { Issue, IssueStatus, IssuePriority } from "@/types/issue";

const statusStyles: Record<IssueStatus, string> = {
  open: "bg-blue-50 text-blue-700",
  in_progress: "bg-amber-50 text-amber-700",
  resolved: "bg-green-50 text-green-700",
  closed: "bg-gray-100 text-gray-600",
};

const priorityStyles: Record<IssuePriority, string> = {
  low: "bg-gray-100 text-gray-600",
  medium: "bg-blue-50 text-blue-700",
  high: "bg-orange-50 text-orange-700",
  critical: "bg-red-50 text-red-700",
};

const formatStatus = (status: IssueStatus) =>
  status.replace("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

const formatPriority = (priority: IssuePriority) =>
  priority.charAt(0).toUpperCase() + priority.slice(1);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

function AdminCustomerDetailsContent() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const customerId = params.id;

  const { data: session, isPending } = authClient.useSession();

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const userRole = (
    session?.user as { role?: string } | undefined
  )?.role;

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (userRole !== "admin") return;

    let cancelled = false;

    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const [customerResponse, issueResponse] = await Promise.all([
          getCustomers(),
          getIssues(),
        ]);

        if (cancelled) return;

        const foundCustomer = customerResponse.data.find(
          (item) => item.id === customerId,
        );

        if (!foundCustomer) {
          setError("Customer not found.");
          return;
        }

        setCustomer(foundCustomer);

        setIssues(
          issueResponse.data.filter(
            (issue) => issue.reporterId === customerId,
          ),
        );
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load customer details.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [isPending, session, userRole, customerId, router]);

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

      return matchesSearch && matchesStatus;
    });
  }, [issues, search, statusFilter]);

  const stats = useMemo(
    () => ({
      total: issues.length,
      open: issues.filter((issue) => issue.status === "open").length,
      inProgress: issues.filter(
        (issue) => issue.status === "in_progress",
      ).length,
      resolved: issues.filter(
        (issue) =>
          issue.status === "resolved" || issue.status === "closed",
      ).length,
    }),
    [issues],
  );

  if (isPending || !session || userRole !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f8fc]">
        <Loader2 className="animate-spin text-indigo-600" size={28} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f8fc]">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center gap-4 px-5 py-5">
          <Link
            href="/admin/customers"
            className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50"
            aria-label="Back to customers"
          >
            <ArrowLeft size={19} />
          </Link>

          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Customer Details
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Customer profile and reported issues.
            </p>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-[1200px] px-5 py-8">
        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-gray-200 bg-white">
            <Loader2 className="animate-spin text-indigo-600" size={28} />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-white p-10 text-center">
            <AlertCircle className="mx-auto mb-3 text-red-500" size={32} />
            <h2 className="font-semibold text-gray-900">
              Unable to load customer
            </h2>
            <p className="mt-2 text-sm text-red-600">{error}</p>

            <Link
              href="/admin/customers"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white"
            >
              <ArrowLeft size={16} />
              Back to customers
            </Link>
          </div>
        ) : customer ? (
          <>
            <div className="mb-7 rounded-xl border border-gray-200 bg-white p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <UserRound size={30} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-2xl font-bold text-gray-900">
                      {customer.name}
                    </h2>
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                      Customer
                    </span>
                  </div>

                  <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                    <Mail size={16} />
                    <span className="break-all">{customer.email}</span>
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    Customer ID: {customer.id}
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "Total issues",
                  value: stats.total,
                  icon: Ticket,
                  color: "text-indigo-600",
                  background: "bg-indigo-50",
                },
                {
                  label: "Open",
                  value: stats.open,
                  icon: CircleDot,
                  color: "text-blue-600",
                  background: "bg-blue-50",
                },
                {
                  label: "In progress",
                  value: stats.inProgress,
                  icon: Clock3,
                  color: "text-amber-600",
                  background: "bg-amber-50",
                },
                {
                  label: "Resolved / Closed",
                  value: stats.resolved,
                  icon: CheckCircle2,
                  color: "text-green-600",
                  background: "bg-green-50",
                },
              ].map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-gray-200 bg-white p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">
                          {stat.label}
                        </p>
                        <p className="mt-2 text-3xl font-bold text-gray-900">
                          {stat.value}
                        </p>
                      </div>

                      <div
                        className={`rounded-xl p-3 ${stat.background} ${stat.color}`}
                      >
                        <Icon size={22} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Reported issues
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {filteredIssues.length} of {issues.length} issues
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative sm:w-[260px]">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search issues..."
                    className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-indigo-400"
                >
                  <option value="all">All statuses</option>
                  <option value="open">Open</option>
                  <option value="in_progress">In progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>

            {filteredIssues.length === 0 ? (
              <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
                <Ticket className="mx-auto mb-3 text-gray-300" size={36} />
                <h3 className="font-semibold text-gray-800">
                  No issues found
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {issues.length === 0
                    ? "This customer hasn't reported any issues yet."
                    : "Try changing your search or status filter."}
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                <div className="hidden grid-cols-[1fr_2fr_1fr_1fr_1fr] gap-4 border-b border-gray-100 bg-gray-50 px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 lg:grid">
                  <span>Issue</span>
                  <span>Title</span>
                  <span>Status</span>
                  <span>Priority</span>
                  <span>Created</span>
                </div>

                <div className="divide-y divide-gray-100">
                  {filteredIssues.map((issue) => (
                    <Link
                      key={issue._id}
                      href={`/issues/${issue._id}`}
                      className="grid gap-3 px-6 py-5 transition hover:bg-gray-50 lg:grid-cols-[1fr_2fr_1fr_1fr_1fr] lg:items-center lg:gap-4"
                    >
                      <div>
                        <span className="text-sm font-semibold text-indigo-600">
                          {issue.key}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-gray-900">
                          {issue.title}
                        </p>
                        <p className="mt-1 line-clamp-1 text-xs text-gray-400">
                          {issue.description}
                        </p>
                      </div>

                      <div>
                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-xs font-medium ${statusStyles[issue.status]}`}
                        >
                          {formatStatus(issue.status)}
                        </span>
                      </div>

                      <div>
                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-xs font-medium ${priorityStyles[issue.priority]}`}
                        >
                          {formatPriority(issue.priority)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <CalendarDays size={14} />
                        {formatDate(issue.createdAt)}
                        <ExternalLink
                          size={13}
                          className="ml-auto text-gray-400"
                        />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : null}
      </section>
    </main>
  );
}

export default function AdminCustomerDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f7f8fc]">
          <Loader2 className="animate-spin text-indigo-600" size={28} />
        </div>
      }
    >
      <AdminCustomerDetailsContent />
    </Suspense>
  );
}
