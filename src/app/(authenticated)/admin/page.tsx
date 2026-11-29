"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { AdminDashboardStats } from "@/components/admin-dashboard-stats";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CapacityBadge } from "@/components/capacity-badge";
import { Button } from "@/components/ui/button";

const ROLES = ["Admin", "CaseManager", "ProviderContact", "Viewer"] as const;
type Role = (typeof ROLES)[number];

export default function AdminPage() {
  const user = useQuery(api.users.getCurrentUser);
  const stats = useQuery(api.referrals.getAdminStats, user === undefined ? "skip" : {});
  const providers = useQuery(api.providers.list, user === undefined ? "skip" : {});
  const team = useQuery(api.users.list, user === undefined ? "skip" : {});
  const updateRole = useMutation(api.users.updateRole);
  const setActive = useMutation(api.users.setActive);

  if (user === undefined) {
    return <div className="p-6 space-y-6"><Skeleton className="h-8 w-48" /><Skeleton className="h-64 w-full" /></div>;
  }

  if (user?.role !== "Admin") {
    return <div className="p-6"><h1 className="text-xl font-bold text-destructive">Access Denied</h1><p className="text-muted-foreground">You need Admin privileges to view this page.</p></div>;
  }

  const topProviders = (stats?.topProviders ?? []).slice(0, 5);

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>
      <AdminDashboardStats />

      <div>
        <h2 className="text-lg font-semibold mb-3">Top Providers</h2>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Organization</TableHead>
                <TableHead>Referrals</TableHead>
                <TableHead>Capacity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topProviders.map((p: any, i: number) => (
                <TableRow key={i}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>{p.count}</TableCell>
                  <TableCell><CapacityBadge capacity={p.capacity ?? "Available"} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-1">Team</h2>
        <p className="text-sm text-muted-foreground mb-3">New sign-ups wait here as inactive Viewers until you activate them.</p>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Access</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(team ?? []).map((u) => (
                <TableRow key={u._id}>
                  <TableCell className="font-medium">{u.name}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    {u._id === user._id ? (
                      u.role
                    ) : (
                      <select
                        aria-label={`Role for ${u.name}`}
                        className="h-8 rounded-md border bg-background px-2 text-sm"
                        value={u.role}
                        onChange={(e) =>
                          updateRole({ userId: u._id, role: e.target.value as Role, providerId: u.providerId }).catch(console.error)
                        }
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    )}
                  </TableCell>
                  <TableCell>
                    {u._id === user._id ? (
                      <span className="text-xs text-muted-foreground">You</span>
                    ) : (
                      <Button
                        size="sm"
                        variant={u.isActive ? "outline" : "default"}
                        onClick={() => setActive({ userId: u._id, isActive: !u.isActive }).catch(console.error)}
                      >
                        {u.isActive ? "Deactivate" : "Activate"}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
