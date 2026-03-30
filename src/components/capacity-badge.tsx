"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const capacityColors: Record<string, string> = {
  Available: "bg-green-100 text-green-700 border-green-300",
  Limited: "bg-amber-100 text-amber-700 border-amber-300",
  Full: "bg-red-100 text-red-700 border-red-300",
};

export function CapacityBadge({ capacity }: { capacity: string }) {
  return (
    <Badge variant="outline" className={cn("font-medium", capacityColors[capacity] ?? "")}>
      {capacity}
    </Badge>
  );
}