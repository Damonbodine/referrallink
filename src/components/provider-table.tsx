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
import { CapacityBadge } from "@/components/capacity-badge";
import { Skeleton } from "@/components/ui/skeleton";

export function ProviderTable() {
  const providers = useQuery(api.providers.list, {});

  if (providers === undefined) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (providers.length === 0) {
    return <p className="text-muted-foreground text-center py-8">No providers found.</p>;
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Organization</TableHead>
            <TableHead>Categories</TableHead>
            <TableHead>Capacity</TableHead>
            <TableHead>Accepting</TableHead>
            <TableHead>Phone</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {providers.map((provider) => (
            <TableRow key={provider._id}>
              <TableCell>
                <Link href={`/providers/${provider._id}`} className="font-medium text-primary hover:underline">
                  {provider.organizationName}
                </Link>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {provider.serviceCategories.slice(0, 3).map((cat: string) => (
                    <Badge key={cat} variant="secondary" className="text-xs">{cat}</Badge>
                  ))}
                  {provider.serviceCategories.length > 3 && (
                    <Badge variant="secondary" className="text-xs">+{provider.serviceCategories.length - 3}</Badge>
                  )}
                </div>
              </TableCell>
              <TableCell><CapacityBadge capacity={provider.capacity} /></TableCell>
              <TableCell>{provider.acceptingReferrals ? "Yes" : "No"}</TableCell>
              <TableCell>{provider.contactPhone}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}