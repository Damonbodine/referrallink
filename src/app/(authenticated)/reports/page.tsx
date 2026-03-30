"use client";

import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ReportsPage() {
  const user = useQuery(api.users.getCurrentUser);
  const volumeByMonth = useQuery(api.reports.referralVolumeByMonth, user === undefined ? "skip" : {});
  const providerPerf = useQuery(api.reports.providerPerformance, user === undefined ? "skip" : {});
  const caseManagerLoad = useQuery(api.reports.caseManagerWorkload, user === undefined ? "skip" : {});

  if (user === undefined) {
    return <div className="p-6 space-y-6"><Skeleton className="h-8 w-48" /><Skeleton className="h-96 w-full" /></div>;
  }

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold">Reports</h1>
      <Tabs defaultValue="volume">
        <TabsList>
          <TabsTrigger value="volume">Referral Volume</TabsTrigger>
          <TabsTrigger value="providers">Provider Performance</TabsTrigger>
          <TabsTrigger value="caseload">Case Manager Workload</TabsTrigger>
        </TabsList>

        <TabsContent value="volume">
          <Card>
            <CardHeader><CardTitle>Monthly Referral Volume</CardTitle></CardHeader>
            <CardContent>
              {!volumeByMonth ? <Skeleton className="h-48 w-full" /> : volumeByMonth.length === 0 ? <p className="text-muted-foreground">No data.</p> : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader><TableRow><TableHead>Month</TableHead><TableHead>Count</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {volumeByMonth.map((row: any, i: number) => (
                        <TableRow key={i}><TableCell>{row.month}</TableCell><TableCell>{row.count}</TableCell></TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="providers">
          <Card>
            <CardHeader><CardTitle>Provider Performance</CardTitle></CardHeader>
            <CardContent>
              {!providerPerf ? <Skeleton className="h-48 w-full" /> : providerPerf.length === 0 ? <p className="text-muted-foreground">No data.</p> : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader><TableRow><TableHead>Provider</TableHead><TableHead>Total</TableHead><TableHead>Completed</TableHead><TableHead>Rate</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {providerPerf.map((row: any, i: number) => (
                        <TableRow key={i}>
                          <TableCell className="font-medium">{row.providerName}</TableCell>
                          <TableCell>{row.total}</TableCell>
                          <TableCell>{row.completed}</TableCell>
                          <TableCell>{row.total > 0 ? Math.round((row.completed / row.total) * 100) : 0}%</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="caseload">
          <Card>
            <CardHeader><CardTitle>Case Manager Workload</CardTitle></CardHeader>
            <CardContent>
              {!caseManagerLoad ? <Skeleton className="h-48 w-full" /> : caseManagerLoad.length === 0 ? <p className="text-muted-foreground">No data.</p> : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader><TableRow><TableHead>Case Manager</TableHead><TableHead>Active Clients</TableHead><TableHead>Open Referrals</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {caseManagerLoad.map((row: any, i: number) => (
                        <TableRow key={i}>
                          <TableCell className="font-medium">{row.name}</TableCell>
                          <TableCell>{row.activeClients}</TableCell>
                          <TableCell>{row.openReferrals}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}