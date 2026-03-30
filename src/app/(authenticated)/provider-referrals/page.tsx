"use client";

import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ReferralStatusBadge } from "@/components/referral-status-badge";
import { UrgencyBadge } from "@/components/urgency-badge";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";

export default function ProviderReferralsPage() {
  const user = useQuery(api.users.getCurrentUser);
  const referrals = useQuery(
    api.referrals.list,
    user === undefined ? "skip" : user?.providerId ? { providerId: user.providerId } : {}
  );

  if (user === undefined) {
    return <div className="p-6 space-y-6"><Skeleton className="h-8 w-48" /><Skeleton className="h-96 w-full" /></div>;
  }

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold">My Organization's Referrals</h1>
      {(!referrals || referrals.length === 0) ? (
        <p className="text-muted-foreground">No referrals found.</p>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Urgency</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {referrals.map((ref: any) => (
                <TableRow key={ref._id}>
                  <TableCell><Link href={`/referrals/${ref._id}`} className="text-primary hover:underline font-medium">{ref.clientName ?? "Client"}</Link></TableCell>
                  <TableCell>{ref.serviceCategory}</TableCell>
                  <TableCell><ReferralStatusBadge status={ref.status} /></TableCell>
                  <TableCell><UrgencyBadge urgency={ref.urgency} /></TableCell>
                  <TableCell>{new Date(ref.referralDate).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}