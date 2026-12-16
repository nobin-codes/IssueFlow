
import Link from "next/link";
import {
  Activity,
  BarChart3,
  ClipboardList,
  Settings,
  Users,
} from "lucide-react";

const sections = [
  {
    title: "Issue Management",
    description: "Review, assign, and manage platform issues.",
    href: "/admin/issues",
    icon: ClipboardList,
  },
  {
    title: "Developers",
    description: "Manage developer accounts and roles.",
    href: "/admin/developers",
    icon: Users,
  },
  {
    title: "Customers",
    description: "View and manage registered customers.",
    href: "/admin/customers",
    icon: Users,
  },
  {
    title: "Analytics",
    description: "Explore platform statistics and performance.",
    href: "/admin/analytics",
    icon: BarChart3,
  },
  {
    title: "Activity Log",
    description: "Monitor recent activity across the platform.",
    href: "/admin/activity",
    icon: Activity,
  },
  {
    title: "Settings",
    description: "View your administrator settings.",
    href: "/admin/settings",
    icon: Settings,
  },
];

export default function AdminDashboardPage() {
  return (
    <main className="space-y-8 p-6 md:p-8">
      <div>
        <p className="text-sm text-gray-500">
          Workspace / Administration
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
          Admin overview
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Manage your IssueFlow workspace from one place.
        </p>
      </div>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map((section) => {
          const Icon = section.icon;

          return (
            <Link
              key={section.href}
              href={section.href}
              className="group rounded-xl border border-gray-200 bg-white p-6 transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md"
            >
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Icon size={21} />
              </div>

              <h2 className="text-lg font-semibold text-gray-900">
                {section.title}
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                {section.description}
              </p>

              <span className="mt-5 inline-block text-sm font-medium text-indigo-600 group-hover:text-indigo-700">
                Open section →
              </span>
            </Link>
          );
        })}
      </section>
    </main>
  );
}
