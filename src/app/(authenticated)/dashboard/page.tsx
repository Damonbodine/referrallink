"use client";

import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { DashboardStatCards } from "@/components/dashboard-stat-cards";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UrgencyBadge } from "@/components/urgency-badge";
import Link from "next/link";
import { Plus } from "lucide-react";

export default function DashboardPage() {
  const user = useQuery(api.users.getCurrentUser);
  const referrals = useQuery(api.referrals.list, user === undefined ? "skip" : {});

  if (user === undefined) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
      </div>
    );
  }

  const pendingFollowUps = (referrals ?? []).filter(
    (r: any) => r.status === "Sent" || r.status === "Accepted"
  );

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user?.name ?? "User"}</p>
        </div>
        <Link href="/referrals?new=true" className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/80">
          <Plus className="h-4 w-4" />New Referral
        </Link>
      </div>

      <DashboardStatCards />

      <div>
        <h2 className="text-lg font-semibold mb-3">Pending Follow-ups</h2>
        {pendingFollowUps.length === 0 ? (
          <p className="text-muted-foreground">No pending follow-ups.</p>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Urgency</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingFollowUps.slice(0, 10).map((ref: any) => (
                  <TableRow key={ref._id}>
                    <TableCell>
                      <Link href={`/referrals/${ref._id}`} className="text-primary hover:underline font-medium">
                        {ref.clientName ?? "Client"}
                      </Link>
                    </TableCell>
                    <TableCell>{ref.providerName ?? "Provider"}</TableCell>
                    <TableCell><UrgencyBadge urgency={ref.urgency} /></TableCell>
                    <TableCell>{new Date(ref.referralDate).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}