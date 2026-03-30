"use client";

import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { AdminDashboardStats } from "@/components/admin-dashboard-stats";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CapacityBadge } from "@/components/capacity-badge";

export default function AdminPage() {
  const user = useQuery(api.users.getCurrentUser);
  const stats = useQuery(api.referrals.getAdminStats, user === undefined ? "skip" : {});
  const providers = useQuery(api.providers.list, user === undefined ? "skip" : {});

  if (user === undefined) {
    return <div className="p-6 space-y-6"><Skeleton className="h-8 w-48" /><Skeleton className="h-64 w-full" /></div>;
  }

  if (user?.role !== "Admin") {
    return <div className="p-6"><h1 className="text-xl font-bold text-destructive">Access Denied</h1><p className="text-muted-foreground">You need Admin privileges to view this page.</p></div>;
  }

  const topProviders = (stats?.topProviders ?? []).slice(0, 5);

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>
      <AdminDashboardStats />

      <div>
        <h2 className="text-lg font-semibold mb-3">Top Providers</h2>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Organization</TableHead>
                <TableHead>Referrals</TableHead>
                <TableHead>Capacity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topProviders.map((p: any, i: number) => (
                <TableRow key={i}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>{p.count}</TableCell>
                  <TableCell><CapacityBadge capacity={p.capacity ?? "Available"} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}