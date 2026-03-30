"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusColors: Record<string, string> = {
  Draft: "bg-gray-100 text-gray-700 border-gray-300",
  Sent: "bg-blue-100 text-blue-700 border-blue-300",
  Accepted: "bg-teal-100 text-teal-700 border-teal-300",
  InProgress: "bg-green-100 text-green-700 border-green-300",
  Completed: "bg-indigo-100 text-indigo-700 border-indigo-300",
  Declined: "bg-red-100 text-red-700 border-red-300",
  NoShow: "bg-orange-100 text-orange-700 border-orange-300",
  Expired: "bg-red-100 text-red-700 border-red-300",
};

export function ReferralStatusBadge({ status }: { status: string }) {
  return (
    <Badge variant="outline" className={cn("font-medium", statusColors[status] ?? "")}>
      {status === "InProgress" ? "In Progress" : status === "NoShow" ? "No Show" : status}
    </Badge>
  );
}