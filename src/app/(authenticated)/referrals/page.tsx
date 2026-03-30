"use client";

import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { ReferralKanban } from "@/components/referral-kanban";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Suspense, useState } from "react";
import { CreateReferralForm } from "@/components/create-referral-form";
import { useSearchParams } from "next/navigation";

function ReferralPipelineContent() {
  const searchParams = useSearchParams();
  const [showCreate, setShowCreate] = useState(searchParams.get("new") === "true");
  const user = useQuery(api.users.getCurrentUser);

  if (user === undefined) {
    return <div className="p-6 space-y-6"><Skeleton className="h-8 w-48" /><Skeleton className="h-96 w-full" /></div>;
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Referral Pipeline</h1>
        <Button onClick={() => setShowCreate(true)}><Plus className="h-4 w-4 mr-2" />New Referral</Button>
      </div>
      <ReferralKanban />
      {showCreate && <CreateReferralForm open={showCreate} onClose={() => setShowCreate(false)} />}
    </div>
  );
}

export default function ReferralPipelinePage() {
  return (
    <Suspense fallback={<div className="p-6"><Skeleton className="h-96 w-full" /></div>}>
      <ReferralPipelineContent />
    </Suspense>
  );
}