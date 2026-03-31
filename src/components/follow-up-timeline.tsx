"use client";

import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Phone, Mail, User, Monitor } from "lucide-react";
import { formatEnumLabel } from "@/lib/utils";

const methodIcons: Record<string, any> = {
  Phone: Phone,
  Email: Mail,
  InPerson: User,
  Portal: Monitor,
};

const outcomeColors: Record<string, string> = {
  NoAnswer: "bg-gray-100 text-gray-700",
  ClientConfirmedAttendance: "bg-green-100 text-green-700",
  ClientMissedAppointment: "bg-red-100 text-red-700",
  ServiceInProgress: "bg-blue-100 text-blue-700",
  ServiceCompleted: "bg-indigo-100 text-indigo-700",
  NeedsReReferral: "bg-amber-100 text-amber-700",
};

interface FollowUpTimelineProps {
  referralId: Id<"referrals">;
}

export function FollowUpTimeline({ referralId }: FollowUpTimelineProps) {
  const followUps = useQuery(api.followUps.listByReferral, { referralId });

  if (followUps === undefined) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (followUps.length === 0) {
    return <p className="text-muted-foreground text-center py-4">No follow-ups recorded yet.</p>;
  }

  return (
    <div className="relative space-y-4">
      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
      {followUps.map((fu: any, index: number) => {
        const Icon = methodIcons[fu.method] ?? Phone;
        return (
          <div key={fu._id ?? index} className="relative pl-10">
            <div className="absolute left-2.5 w-3 h-3 rounded-full bg-primary border-2 border-background" />
            <Card>
              <CardContent className="p-3">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{fu.method}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{fu.followUpDate}</span>
                </div>
                <Badge variant="outline" className={outcomeColors[fu.outcome] ?? ""}>
                  {formatEnumLabel(fu.outcome)}
                </Badge>
                {fu.notes && <p className="text-sm text-muted-foreground mt-2">{fu.notes}</p>}
              </CardContent>
            </Card>
          </div>
        );
      })}
    </div>
  );
}