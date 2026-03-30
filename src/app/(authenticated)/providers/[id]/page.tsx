"use client";

import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CapacityBadge } from "@/components/capacity-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EditProviderForm } from "@/components/edit-provider-form";
import Link from "next/link";
import { ArrowLeft, Pencil } from "lucide-react";
import { useState } from "react";

export default function ProviderDetailPage() {
  const params = useParams();
  const providerId = params.id as Id<"providers">;
  const user = useQuery(api.users.getCurrentUser);
  const provider = useQuery(api.providers.getById, user === undefined ? "skip" : { providerId });
  const [showEdit, setShowEdit] = useState(false);

  if (provider === undefined) {
    return <div className="p-6 space-y-4"><Skeleton className="h-8 w-64" /><Skeleton className="h-48 w-full" /></div>;
  }

  if (provider === null) {
    return <div className="p-6"><p className="text-muted-foreground">Provider not found.</p></div>;
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-4">
        <Link href="/providers" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4 mr-1" />Back</Link>
        <h1 className="text-2xl font-bold">{provider.organizationName}</h1>
        <CapacityBadge capacity={provider.capacity} />
        {user?.role === "Admin" && <Button variant="outline" size="sm" onClick={() => setShowEdit(true)}><Pencil className="h-4 w-4 mr-1" />Edit</Button>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Contact Info</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div><p className="text-muted-foreground">Contact</p><p className="font-medium">{provider.contactName}</p></div>
            <div><p className="text-muted-foreground">Email</p><p className="font-medium">{provider.contactEmail}</p></div>
            <div><p className="text-muted-foreground">Phone</p><p className="font-medium">{provider.contactPhone}</p></div>
            <div><p className="text-muted-foreground">Address</p><p className="font-medium">{provider.street}, {provider.city}, {provider.state} {provider.zip}</p></div>
            {provider.website && <div><p className="text-muted-foreground">Website</p><a href={provider.website} target="_blank" rel="noopener" className="font-medium text-primary hover:underline">{provider.website}</a></div>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Service Details</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-muted-foreground mb-1">Categories</p>
              <div className="flex flex-wrap gap-1">{provider.serviceCategories.map((c: string) => <Badge key={c} variant="secondary">{c}</Badge>)}</div>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Languages</p>
              <div className="flex flex-wrap gap-1">{(provider.languages ?? []).map((l: string) => <Badge key={l} variant="outline">{l}</Badge>)}</div>
            </div>
            <div><p className="text-muted-foreground">Accepting Referrals</p><p className="font-medium">{provider.acceptingReferrals ? "Yes" : "No"}</p></div>
            {provider.hoursOfOperation && <div><p className="text-muted-foreground">Hours</p><p className="font-medium">{provider.hoursOfOperation}</p></div>}
            {provider.eligibilityNotes && <div><p className="text-muted-foreground">Eligibility</p><p className="font-medium">{provider.eligibilityNotes}</p></div>}
          </CardContent>
        </Card>
      </div>

      {showEdit && <EditProviderForm provider={provider} open={showEdit} onClose={() => setShowEdit(false)} />}
    </div>
  );
}