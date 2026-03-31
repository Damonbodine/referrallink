"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const statusColors: Record<string, string> = {
  Active: "bg-green-100 text-green-700 border-green-300",
  Inactive: "bg-gray-100 text-gray-700 border-gray-300",
  Archived: "bg-red-100 text-red-700 border-red-300",
};

export function ClientTable() {
  const clients = useQuery(api.clients.list, {});

  if (clients === undefined) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (clients.length === 0) {
    return <p className="text-muted-foreground text-center py-8">No clients found.</p>;
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Case Manager</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client: any) => (
            <TableRow key={client._id}>
              <TableCell>
                <Link href={`/clients/${client._id}`} className="font-medium text-primary hover:underline">
                  {client.firstName} {client.lastName}
                </Link>
              </TableCell>
              <TableCell>{client.phone}</TableCell>
              <TableCell>
                <Badge variant="outline" className={statusColors[client.status] ?? ""}>
                  {client.status}
                </Badge>
              </TableCell>
              <TableCell>{client.assignedCaseManagerName ?? "Unassigned"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}