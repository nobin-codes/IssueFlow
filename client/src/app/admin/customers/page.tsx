
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Search,
  Users,
  Ticket,
  Mail,
  Loader2,
  AlertCircle,
  UserRound,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { getCustomers } from "@/services/user.service";
import { getIssues } from "@/services/issue.service";

import type { Customer } from "@/types/user";
import type { Issue } from "@/types/issue";

export default function AdminCustomersPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const userRole = (session?.user as { role?: string } | undefined)?.role;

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

        setCustomers(customerResponse.data);
        setIssues(issueResponse.data);
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load customer information.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [isPending, session, userRole, router]);

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return customers;

    return customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query),
    );
  }, [customers, search]);

  const getReportedIssueCount = (customerId: string) =>
    issues.filter((issue) => issue.reporterId === customerId).length;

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
            href="/admin/developers"
            className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50"
            aria-label="Back to developer management"
          >
            <ArrowLeft size={19} />
          </Link>

          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Customer Management
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              View customer accounts and their reported issues.
            </p>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-[1200px] px-5 py-8">
        <div className="mb-7 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total customers</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {customers.length}
                </p>
              </div>
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Users size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Reported issues</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {issues.length}
                </p>
              </div>
              <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                <Ticket size={23} />
              </div>
            </div>
          </div>
        </div>

        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              All customers
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredCustomers.length} customers found
            </p>
          </div>

          <div className="relative w-full sm:max-w-[320px]">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name or email..."
              className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-[250px] items-center justify-center rounded-xl border border-gray-200 bg-white">
            <Loader2 className="animate-spin text-indigo-600" size={28} />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
            <AlertCircle className="mx-auto mb-3 text-red-500" size={28} />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
            <Users className="mx-auto mb-3 text-gray-300" size={35} />
            <h3 className="font-semibold text-gray-800">No customers found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Try another search term.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="hidden grid-cols-[1.5fr_2fr_1fr_1fr] gap-4 border-b border-gray-100 bg-gray-50 px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 md:grid">
              <span>Customer</span>
              <span>Email</span>
              <span>Reported issues</span>
              <span>Account type</span>
            </div>

            <div className="divide-y divide-gray-100">
              {filteredCustomers.map((customer) => {
                const reportedCount = getReportedIssueCount(customer.id);

                return (
                  <Link
                    key={customer.id}
                    href={`/admin/customers/${customer.id}`}
                    className="grid gap-3 px-6 py-5 transition hover:bg-indigo-50/50 md:grid-cols-[1.5fr_2fr_1fr_1fr] md:items-center md:gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                        <UserRound size={19} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-900">
                          {customer.name}
                        </p>
                        <p className="text-xs text-gray-400 md:hidden">
                          Customer
                        </p>
                      </div>
                    </div>

                    <div className="flex min-w-0 items-center gap-2 text-sm text-gray-600">
                      <Mail size={15} className="shrink-0 text-gray-400" />
                      <span className="truncate">{customer.email}</span>
                    </div>

                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700">
                        <Ticket size={13} />
                        {reportedCount} issues
                      </span>
                    </div>

                    <div>
                      <span className="inline-flex rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600">
                        Customer
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
