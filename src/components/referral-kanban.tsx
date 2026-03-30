"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UrgencyBadge } from "@/components/urgency-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";

const columns = ["Draft", "Sent", "Accepted", "InProgress", "Completed"] as const;
const columnLabels: Record<string, string> = {
  Draft: "Draft",
  Sent: "Sent",
  Accepted: "Accepted",
  InProgress: "In Progress",
  Completed: "Completed",
};

export function ReferralKanban() {
  const user = useQuery(api.users.getCurrentUser);
  const referrals = useQuery(api.referrals.list, user === undefined ? "skip" : {});

  if (referrals === undefined) {
    return (
      <div className="grid grid-cols-5 gap-4">
        {columns.map((col) => (
          <div key={col} className="space-y-2">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ))}
      </div>
    );
  }

  const grouped: Record<string, any[]> = {};
  for (const col of columns) grouped[col] = [];
  for (const ref of referrals) {
    if (grouped[ref.status]) grouped[ref.status].push(ref);
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {columns.map((col) => (
        <div key={col} className="flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm">{columnLabels[col]}</h3>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
              {grouped[col].length}
            </span>
          </div>
          <ScrollArea className="flex-1">
            <div className="space-y-2">
              {grouped[col].map((ref: any) => (
                <Link key={ref._id} href={`/referrals/${ref._id}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-3">
                      <p className="font-medium text-sm">{ref.clientName ?? "Client"}</p>
                      <p className="text-xs text-muted-foreground">{ref.providerName ?? "Provider"}</p>
                      <div className="flex items-center justify-between mt-2">
                        <UrgencyBadge urgency={ref.urgency} />
                        <span className="text-xs text-muted-foreground">
                          {new Date(ref.referralDate).toLocaleDateString()}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
              {grouped[col].length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-4">No referrals</p>
              )}
            </div>
          </ScrollArea>
        </div>
      ))}
    </div>
  );
}