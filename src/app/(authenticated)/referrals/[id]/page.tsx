"use client";

import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { ReferralStatusBadge } from "@/components/referral-status-badge";
import { UrgencyBadge } from "@/components/urgency-badge";
import { FollowUpTimeline } from "@/components/follow-up-timeline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";
import { UpdateStatusForm } from "@/components/update-status-form";
import { CreateFollowUpForm } from "@/components/create-follow-up-form";
import { RecordOutcomeForm } from "@/components/record-outcome-form";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function ReferralDetailPage() {
  const params = useParams();
  const referralId = params.id as Id<"referrals">;
  const user = useQuery(api.users.getCurrentUser);
  const referral = useQuery(api.referrals.getById, user === undefined ? "skip" : { referralId });
  const outcome = useQuery(api.referralOutcomes.getByReferral, user === undefined ? "skip" : { referralId });
  const [showStatus, setShowStatus] = useState(false);
  const [showFollowUp, setShowFollowUp] = useState(false);
  const [showOutcome, setShowOutcome] = useState(false);

  if (referral === undefined) {
    return <div className="p-6 space-y-4"><Skeleton className="h-8 w-64" /><Skeleton className="h-48 w-full" /></div>;
  }

  if (referral === null) {
    return <div className="p-6"><p className="text-muted-foreground">Referral not found.</p></div>;
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-4">
        <Link href="/referrals" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4 mr-1" />Back</Link>
        <h1 className="text-2xl font-bold">Referral Details</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Overview</CardTitle>
                <div className="flex gap-2">
                  <ReferralStatusBadge status={referral.status} />
                  <UrgencyBadge urgency={referral.urgency} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-muted-foreground">Client</p><p className="font-medium">{referral.clientName ?? "N/A"}</p></div>
              <div><p className="text-muted-foreground">Provider</p><p className="font-medium">{referral.providerName ?? "N/A"}</p></div>
              <div><p className="text-muted-foreground">Service</p><p className="font-medium">{referral.serviceCategory}</p></div>
              <div><p className="text-muted-foreground">Date</p><p className="font-medium">{referral.referralDate}</p></div>
              <div><p className="text-muted-foreground">Target Date</p><p className="font-medium">{referral.targetDate ?? "Not set"}</p></div>
              <div><p className="text-muted-foreground">Consent</p><p className="font-medium">{referral.clientConsent ? "Yes" : "No"}</p></div>
              <div className="col-span-2"><p className="text-muted-foreground">Reason</p><p className="font-medium">{referral.reasonForReferral}</p></div>
              {referral.specialInstructions && <div className="col-span-2"><p className="text-muted-foreground">Special Instructions</p><p className="font-medium">{referral.specialInstructions}</p></div>}
            </CardContent>
          </Card>

          {outcome && (
            <Card>
              <CardHeader><CardTitle>Outcome</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-2 gap-4 text-sm">
                <div><p className="text-muted-foreground">Status</p><p className="font-medium">{outcome.outcomeStatus}</p></div>
                <div><p className="text-muted-foreground">Date</p><p className="font-medium">{outcome.outcomeDate}</p></div>
                <div className="col-span-2"><p className="text-muted-foreground">Services Provided</p><p className="font-medium">{outcome.servicesProvided}</p></div>
                {outcome.clientSatisfaction && <div><p className="text-muted-foreground">Satisfaction</p><p className="font-medium">{outcome.clientSatisfaction}</p></div>}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Actions</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <Button className="w-full" variant="outline" onClick={() => setShowStatus(true)}>Update Status</Button>
              <Button className="w-full" variant="outline" onClick={() => setShowFollowUp(true)}>Add Follow-up</Button>
              <Button className="w-full" variant="outline" onClick={() => setShowOutcome(true)}>Record Outcome</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Follow-up History</CardTitle></CardHeader>
            <CardContent>
              <FollowUpTimeline referralId={referralId} />
            </CardContent>
          </Card>
        </div>
      </div>

      {showStatus && <UpdateStatusForm referralId={referralId} currentStatus={referral.status} open={showStatus} onClose={() => setShowStatus(false)} />}
      {showFollowUp && <CreateFollowUpForm referralId={referralId} open={showFollowUp} onClose={() => setShowFollowUp(false)} />}
      {showOutcome && <RecordOutcomeForm referralId={referralId} open={showOutcome} onClose={() => setShowOutcome(false)} />}
    </div>
  );
}