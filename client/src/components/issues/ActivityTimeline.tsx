
"use client";

import { useEffect, useState } from "react";
import {
  Activity as ActivityIcon,
  CircleDot,
  Loader2,
  MessageSquare,
  Pencil,
  UserRound,
  AlertCircle,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { api } from "@/lib/api";
import { getUserProfile } from "@/services/user.service";
import type { ActivitiesResponse, Activity } from "@/types/issue";

interface ActivityTimelineProps {
  issueId: string;
}

function formatActivityDate(date: string) {
  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getActivityIcon(action: Activity["action"]) {
  switch (action) {
    case "issue_created":
      return <CircleDot size={16} />;
    case "status_changed":
      return <CheckCircle2 size={16} />;
    case "priority_changed":
      return <AlertCircle size={16} />;
    case "assignment_changed":
      return <UserRound size={16} />;
    case "comment_added":
      return <MessageSquare size={16} />;
    case "comment_updated":
      return <Pencil size={16} />;
    case "comment_deleted":
      return <Clock size={16} />;
    default:
      return <ActivityIcon size={16} />;
  }
}

export default function ActivityTimeline({
  issueId,
}: ActivityTimelineProps) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [userNames, setUserNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadActivities = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.request<ActivitiesResponse>(
          `/activities/issues/${issueId}`
        );

        if (cancelled) return;

        setActivities(response.data);

        const actorIds = [
          ...new Set(response.data.map((activity) => activity.actorId)),
        ];

        const profiles = await Promise.all(
          actorIds.map(async (actorId) => {
            try {
              const profile = await getUserProfile(actorId);
              return [actorId, profile.data.name] as const;
            } catch {
              return [
                actorId,
                `User ${actorId.slice(0, 8)}`,
              ] as const;
            }
          })
        );

        if (!cancelled) {
          setUserNames(Object.fromEntries(profiles));
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load activity history."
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
  }, [issueId]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex items-center gap-2">
        <ActivityIcon size={19} className="text-indigo-600" />
        <h2 className="text-base font-semibold text-slate-900">
          Activity timeline
        </h2>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
          <Loader2 size={18} className="animate-spin" />
          Loading activity...
        </div>
      ) : error ? (
        <p
          role="alert"
          className="mt-6 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </p>
      ) : activities.length === 0 ? (
        <div className="py-10 text-center">
          <ActivityIcon size={28} className="mx-auto text-slate-300" />
          <p className="mt-3 text-sm font-medium text-slate-600">
            No activity yet
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Issue updates will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-7">
          {activities.map((activity, index) => (
            <div
              key={activity._id}
              className="relative flex gap-4 pb-7 last:pb-0"
            >
              {index !== activities.length - 1 && (
                <span className="absolute left-[17px] top-9 h-full w-px bg-slate-200" />
              )}

              <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                {getActivityIcon(activity.action)}
              </div>

              <div className="min-w-0 flex-1 pt-1">
                <p className="text-sm font-medium text-slate-800">
                  {activity.details}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  By {userNames[activity.actorId] || "Loading user..."}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {formatActivityDate(activity.createdAt)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
