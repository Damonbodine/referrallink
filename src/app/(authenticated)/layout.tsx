"use client";

import { useConvexAuth } from "convex/react";
import { useAuth } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { UserButton } from "@clerk/nextjs";
import { Separator } from "@/components/ui/separator";
import { useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";

function UserSync() {
  const { isAuthenticated } = useConvexAuth();
  const { userId } = useAuth();
  const upsert = useMutation(api.users.upsertFromClerk);
  const user = useQuery(api.users.getCurrentUser);

  useEffect(() => {
    if (isAuthenticated && userId && user === null) {
      upsert({}).catch(console.error);
    }
  }, [isAuthenticated, userId, user, upsert]);

  return null;
}

export default function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const me = useQuery(api.users.getCurrentUser, isAuthenticated ? {} : "skip");

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    redirect("/sign-in");
  }

  if (me && !me.isActive) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-xl font-semibold">Waiting for access</h1>
        <p className="max-w-md text-muted-foreground">
          Your account is set up. An admin needs to activate it before you can see referral data.
        </p>
        <UserButton signInUrl="/sign-in" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <UserSync />
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-14 items-center gap-4 border-b px-6">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />
          <div className="flex-1" />
          <UserButton signInUrl="/sign-in" />
        </header>
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}