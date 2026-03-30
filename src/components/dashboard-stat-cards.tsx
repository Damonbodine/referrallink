"use client";

import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { StatCard } from "@/components/stat-card";
import { Skeleton } from "@/components/ui/skeleton";

export function DashboardStatCards() {
  const user = useQuery(api.users.getCurrentUser);
  const stats = useQuery(api.referrals.getDashboardStats, user === undefined ? "skip" : {});

  if (stats === undefined) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard title="Draft" value={stats.draft ?? 0} subtitle="Referrals in draft" />
      <StatCard title="Sent" value={stats.sent ?? 0} subtitle="Awaiting response" variant="primary" />
      <StatCard title="Accepted" value={stats.accepted ?? 0} subtitle="Provider accepted" variant="success" />
      <StatCard title="In Progress" value={stats.inProgress ?? 0} subtitle="Service underway" variant="warning" />
    </div>
  );
}