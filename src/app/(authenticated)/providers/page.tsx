"use client";

import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { ProviderTable } from "@/components/provider-table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";
import { useState } from "react";
import { CreateProviderForm } from "@/components/create-provider-form";

export default function ProvidersPage() {
  const user = useQuery(api.users.getCurrentUser);
  const [showCreate, setShowCreate] = useState(false);

  if (user === undefined) {
    return <div className="p-6 space-y-6"><Skeleton className="h-8 w-48" /><Skeleton className="h-96 w-full" /></div>;
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Provider Directory</h1>
        {user?.role === "Admin" && (
          <Button onClick={() => setShowCreate(true)}><Plus className="h-4 w-4 mr-2" />Add Provider</Button>
        )}
      </div>
      <ProviderTable />
      {showCreate && <CreateProviderForm open={showCreate} onClose={() => setShowCreate(false)} />}
    </div>
  );
}