"use client";

import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { ClientTable } from "@/components/client-table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";
import { useState } from "react";
import { CreateClientForm } from "@/components/create-client-form";

export default function ClientsPage() {
  const user = useQuery(api.users.getCurrentUser);
  const [showCreate, setShowCreate] = useState(false);

  if (user === undefined) {
    return <div className="p-6 space-y-6"><Skeleton className="h-8 w-48" /><Skeleton className="h-96 w-full" /></div>;
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Clients</h1>
        {(user?.role === "Admin" || user?.role === "CaseManager") && (
          <Button onClick={() => setShowCreate(true)}><Plus className="h-4 w-4 mr-2" />Add Client</Button>
        )}
      </div>
      <ClientTable />
      {showCreate && <CreateClientForm open={showCreate} onClose={() => setShowCreate(false)} />}
    </div>
  );
}