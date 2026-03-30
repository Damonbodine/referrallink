"use client";

import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { StatCard } from "@/components/stat-card";
import { Skeleton } from "@/components/ui/skeleton";

export function AdminDashboardStats() {
  const user = useQuery(api.users.getCurrentUser);
  const stats = useQuery(api.referrals.getAdminStats, user === undefined ? "skip" : {});

  if (stats === undefined || stats === null) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="This Month" value={stats.thisMonthCount ?? 0} subtitle="Total referrals" variant="primary" />
        <StatCard title="Last Month" value={stats.lastMonthCount ?? 0} subtitle="Previous period" />
        <StatCard
          title="Change"
          value={stats.lastMonthCount ? `${Math.round(((stats.thisMonthCount - stats.lastMonthCount) / stats.lastMonthCount) * 100)}%` : "N/A"}
          subtitle="Month over month"
          variant={stats.thisMonthCount >= stats.lastMonthCount ? "success" : "destructive"}
        />
        <StatCard title="Active Providers" value={stats.topProviders?.length ?? 0} subtitle="Accepting referrals" variant="success" />
      </div>
    </div>
  );
}