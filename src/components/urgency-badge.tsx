"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const urgencyColors: Record<string, string> = {
  Routine: "bg-gray-100 text-gray-700 border-gray-300",
  Urgent: "bg-amber-100 text-amber-700 border-amber-300",
  Emergency: "bg-red-100 text-red-700 border-red-300",
};

export function UrgencyBadge({ urgency }: { urgency: string }) {
  return (
    <Badge variant="outline" className={cn("font-medium", urgencyColors[urgency] ?? "")}>
      {urgency}
    </Badge>
  );
}