
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Code2,
  Loader2,
  LogOut,
  Search,
  ShieldCheck,
  Users,
  UserRoundPlus,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  getCustomers,
  getDevelopers,
  promoteToDeveloper,
} from "@/services/user.service";
import type { Developer } from "@/types/user";

export default function DeveloperManagementPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [customers, setCustomers] = useState<Developer[]>([]);
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [loading, setLoading] = useState(true);
  const [promotingId, setPromotingId] = useState<string | null>(null);
  const [customerSearch, setCustomerSearch] = useState("");
  const [developerSearch, setDeveloperSearch] = useState("");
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

    async function fetchUsers() {
      try {
        const [customerResponse, developerResponse] = await Promise.all([
          getCustomers(),
          getDevelopers(),
        ]);

        if (cancelled) return;

        setCustomers(customerResponse.data || []);
        setDevelopers(developerResponse.data || []);
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load user accounts.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void fetchUsers();

    return () => {
      cancelled = true;
    };
  }, [isPending, userId, userRole]);

  const filteredCustomers = useMemo(() => {
    const query = customerSearch.trim().toLowerCase();

    if (!query) return customers;

    return customers.filter(
      (customer) =>
        customer.name.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query),
    );
  }, [customers, customerSearch]);

  const filteredDevelopers = useMemo(() => {
    const query = developerSearch.trim().toLowerCase();

    if (!query) return developers;

    return developers.filter(
      (developer) =>
        developer.name.toLowerCase().includes(query) ||
        developer.email.toLowerCase().includes(query),
    );
  }, [developers, developerSearch]);

  const handlePromote = async (customer: Developer) => {
    if (promotingId) return;

    const confirmed = window.confirm(
      `Promote ${customer.name} to a developer?`,
    );

    if (!confirmed) return;

    setPromotingId(customer.id);
    setError("");
    setSuccess("");

    try {
      const response = await promoteToDeveloper(customer.id);

      setCustomers((current) =>
        current.filter((user) => user.id !== customer.id),
      );

      setDevelopers((current) =>
        [...current, response.data].sort((a, b) =>
          a.name.localeCompare(b.name),
        ),
      );

      setSuccess(`${customer.name} is now a developer.`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to promote this user.",
      );
    } finally {
      setPromotingId(null);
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
          <Loader2 className="mx-auto animate-spin text-indigo-600" size={30} />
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
            Only administrators can manage developer accounts.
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

        <div className="mt-7">
          <div className="flex items-center gap-2 text-sm font-medium text-indigo-600">
            <ShieldCheck size={17} />
            Administration
          </div>

          <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            Developer management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your team and promote customer accounts to developers.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Registered customers
              </p>
              <Users className="text-indigo-600" size={20} />
            </div>
            <p className="mt-4 text-3xl font-semibold">
              {loading ? "—" : customers.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Active developers
              </p>
              <Code2 className="text-emerald-600" size={20} />
            </div>
            <p className="mt-4 text-3xl font-semibold">
              {loading ? "—" : developers.length}
            </p>
          </div>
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
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5">
            <div>
              <h2 className="font-semibold">Customer accounts</h2>
              <p className="mt-1 text-xs text-slate-500">
                Promote registered customers to developer accounts.
              </p>
            </div>

            <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600">
              {customers.length} customers
            </span>
          </div>

          <div className="border-b border-slate-100 p-5">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={customerSearch}
                onChange={(event) => setCustomerSearch(event.target.value)}
                placeholder="Search customers by name or email..."
                aria-label="Search customers"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
              {customerSearch && (
                <button
                  type="button"
                  onClick={() => setCustomerSearch("")}
                  aria-label="Clear customer search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
              <Loader2 size={19} className="animate-spin text-indigo-600" />
              Loading accounts...
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <Users className="mx-auto text-slate-300" size={32} />
              <p className="mt-3 text-sm font-medium text-slate-700">
                {customerSearch
                  ? "No matching customers found"
                  : "No customer accounts available"}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {customerSearch
                  ? "Try another name or email address."
                  : "Newly registered customer accounts will appear here."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredCustomers.map((customer) => (
                <div
                  key={customer.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition hover:bg-slate-50/70"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-600">
                      {customer.name
                        .split(" ")
                        .filter(Boolean)
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {customer.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {customer.email}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handlePromote(customer)}
                    disabled={promotingId !== null}
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {promotingId === customer.id ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <UserRoundPlus size={15} />
                    )}
                    Promote to developer
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mt-7 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-5">
            <h2 className="font-semibold">Developer team</h2>
            <p className="mt-1 text-xs text-slate-500">
              Accounts currently registered with the developer role.
            </p>
          </div>

          <div className="border-b border-slate-100 p-5">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={developerSearch}
                onChange={(event) => setDeveloperSearch(event.target.value)}
                placeholder="Search developers by name or email..."
                aria-label="Search developers"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
              {developerSearch && (
                <button
                  type="button"
                  onClick={() => setDeveloperSearch("")}
                  aria-label="Clear developer search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-12 text-sm text-slate-500">
              <Loader2 size={19} className="animate-spin text-indigo-600" />
              Loading developers...
            </div>
          ) : filteredDevelopers.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <Code2 className="mx-auto text-slate-300" size={30} />
              <p className="mt-3 text-sm font-medium text-slate-700">
                {developerSearch
                  ? "No matching developers found"
                  : "No developers yet"}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {developerSearch
                  ? "Try another name or email address."
                  : "Promote a customer account to build your team."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredDevelopers.map((developer) => (
                <div
                  key={developer.id}
                  className="flex items-center gap-3 px-5 py-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-semibold text-emerald-700">
                    {developer.name
                      .split(" ")
                      .filter(Boolean)
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">
                      {developer.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {developer.email}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    <CheckCircle2 size={13} />
                    Developer
                  </span>
                </div>
              ))}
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
