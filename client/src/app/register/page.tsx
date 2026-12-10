
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await authClient.signUp.email({
        name,
        email,
        password,
        callbackURL: "/",
      });

      if (result.error) {
        setError(result.error.message || "Unable to create your account.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8fa] px-5 py-12 text-[#172033]">
      <div className="w-full max-w-[420px]">
        <Link href="/" className="mb-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#243b67] text-lg font-bold text-white">
            I
          </div>
          <span className="text-xl font-semibold tracking-tight">
            IssueFlow
          </span>
        </Link>

        <div className="rounded-2xl border border-[#e8eaf0] bg-white p-7 shadow-sm sm:p-9">
          <div className="mb-8">
            <p className="mb-3 text-sm font-medium text-[#64748b]">
              GET STARTED
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">
              Create your account
            </h1>
            <p className="mt-2 text-sm leading-6 text-[#64748b]">
              Set up your IssueFlow account and start managing feedback.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-medium">
                Full name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your full name"
                className="h-12 w-full rounded-lg border border-[#dfe3eb] bg-white px-4 text-sm outline-none transition focus:border-[#526fa8] focus:ring-2 focus:ring-[#526fa8]/10"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="h-12 w-full rounded-lg border border-[#dfe3eb] bg-white px-4 text-sm outline-none transition focus:border-[#526fa8] focus:ring-2 focus:ring-[#526fa8]/10"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
                className="h-12 w-full rounded-lg border border-[#dfe3eb] bg-white px-4 text-sm outline-none transition focus:border-[#526fa8] focus:ring-2 focus:ring-[#526fa8]/10"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="h-12 w-full rounded-lg bg-[#243b67] text-sm font-semibold text-white transition hover:bg-[#304d83] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#64748b]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#243b67] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-[#94a3b8]">
          © 2026 IssueFlow. Built for better issue management.
        </p>
      </div>
    </main>
  );
}
