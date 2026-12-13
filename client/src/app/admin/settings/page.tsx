
"use client";

import {
  Settings,
  UserRound,
  Mail,
  ShieldCheck,
  LockKeyhole,
  Info,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function AdminSettingsPage() {
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | {
        name?: string;
        email?: string;
        role?: string;
      }
    | undefined;

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
      </div>
    );
  }

  const sections = [
    {
      icon: UserRound,
      title: "Account Profile",
      description: "Your administrator account information.",
      items: [
        { label: "Full name", value: user?.name || "Not available" },
        { label: "Email address", value: user?.email || "Not available" },
        { label: "Account role", value: user?.role || "Administrator" },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <div className="mb-3 flex items-center gap-2 text-sm text-blue-600">
          <Settings size={16} />
          <span>Workspace Configuration</span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          Settings
        </h1>

        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Manage your administrator account and review security information.
        </p>
      </div>

      {sections.map((section) => (
        <section
          key={section.title}
          className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900"
        >
          <div className="flex items-center gap-3 border-b border-gray-100 p-5 dark:border-gray-800">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-500/10">
              <section.icon size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-gray-900 dark:text-white">
                {section.title}
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {section.description}
              </p>
            </div>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {section.items.map((item) => (
              <div
                key={item.label}
                className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {item.label}
                </span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </section>
      ))}

      <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 dark:bg-emerald-500/10">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Account Security
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Your account is protected by Better Auth.
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-800/60">
          <LockKeyhole
            size={18}
            className="mt-0.5 shrink-0 text-gray-500"
          />
          <p className="text-sm leading-6 text-gray-600 dark:text-gray-300">
            Authentication and session management are handled by the
            application&apos;s authentication system.. Keep your login
            credentials private.
          </p>
        </div>
      </section>

      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4 dark:border-blue-900/40 dark:bg-blue-950/20">
        <Info size={18} className="mt-0.5 shrink-0 text-blue-600" />
        <p className="text-sm leading-6 text-blue-800 dark:text-blue-300">
          More workspace configuration options can be added when their
          backend functionality is implemented.
        </p>
      </div>
    </div>
  );
}
