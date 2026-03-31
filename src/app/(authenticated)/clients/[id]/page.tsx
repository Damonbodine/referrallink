"use client";

import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ReferralStatusBadge } from "@/components/referral-status-badge";
import { UrgencyBadge } from "@/components/urgency-badge";
import { EditClientForm } from "@/components/edit-client-form";
import Link from "next/link";
import { ArrowLeft, Pencil } from "lucide-react";
import { formatEnumLabel } from "@/lib/utils";
import { useState } from "react";

export default function ClientProfilePage() {
  const params = useParams();
  const clientId = params.id as Id<"clients">;
  const user = useQuery(api.users.getCurrentUser);
  const client = useQuery(api.clients.getById, user === undefined ? "skip" : { clientId });
  const referrals = useQuery(api.referrals.getByClient, user === undefined || !clientId ? "skip" : { clientId });
  const [showEdit, setShowEdit] = useState(false);

  if (client === undefined) {
    return <div className="p-6 space-y-4"><Skeleton className="h-8 w-64" /><Skeleton className="h-48 w-full" /></div>;
  }

  if (client === null) {
    return <div className="p-6"><p className="text-muted-foreground">Client not found.</p></div>;
  }

  // The query returns a union type (limited fields for ProviderContact, full fields otherwise).
  // After null checks above, assert the full type for property access.
  const fullClient = client as Record<string, unknown> & typeof client;

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-4">
        <Link href="/clients" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4 mr-1" />Back</Link>
        <h1 className="text-2xl font-bold">{client.firstName} {client.lastName}</h1>
        {"status" in fullClient && <Badge variant="outline">{fullClient.status as string}</Badge>}
        <Button variant="outline" size="sm" onClick={() => setShowEdit(true)}><Pencil className="h-4 w-4 mr-1" />Edit</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader><CardTitle>Contact Info</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div><p className="text-muted-foreground">Phone</p><p className="font-medium">{client.phone}</p></div>
            <div><p className="text-muted-foreground">Email</p><p className="font-medium">{client.email}</p></div>
            <div><p className="text-muted-foreground">Address</p><p className="font-medium">{(fullClient as any).street}, {(fullClient as any).city}, {(fullClient as any).state} {(fullClient as any).zip}</p></div>
            <div><p className="text-muted-foreground">Language</p><p className="font-medium">{(fullClient as any).primaryLanguage}</p></div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader><CardTitle>Demographics</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div><p className="text-muted-foreground">Date of Birth</p><p className="font-medium">{client.dateOfBirth}</p></div>
            <div><p className="text-muted-foreground">Household Size</p><p className="font-medium">{(fullClient as any).householdSize}</p></div>
            <div><p className="text-muted-foreground">Income Level</p><p className="font-medium">{formatEnumLabel((fullClient as any).incomeLevel ?? "")}</p></div>
            <div><p className="text-muted-foreground">Insurance</p><p className="font-medium">{formatEnumLabel((fullClient as any).insuranceStatus ?? "")}</p></div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
          <CardContent><p className="text-sm">{(fullClient as any).notes ?? "No notes."}</p></CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">Referral History</h2>
        {(!referrals || referrals.length === 0) ? (
          <p className="text-muted-foreground">No referrals for this client.</p>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Provider</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Urgency</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {referrals.map((ref: any) => (
                  <TableRow key={ref._id}>
                    <TableCell><Link href={`/referrals/${ref._id}`} className="text-primary hover:underline">{ref.providerName ?? "Provider"}</Link></TableCell>
                    <TableCell>{ref.serviceCategory}</TableCell>
                    <TableCell><ReferralStatusBadge status={ref.status} /></TableCell>
                    <TableCell><UrgencyBadge urgency={ref.urgency} /></TableCell>
                    <TableCell>{new Date(ref.referralDate).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {showEdit && <EditClientForm client={client} open={showEdit} onClose={() => setShowEdit(false)} />}
    </div>
  );
}