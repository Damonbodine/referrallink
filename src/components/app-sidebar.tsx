"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { cn } from "@/lib/utils";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { LayoutDashboard, ArrowRightLeft, Users, Building2, FileBarChart, ShieldCheck, Inbox } from "lucide-react";

const navItems = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["Admin", "CaseManager", "Viewer"] },
  { title: "Admin", href: "/admin", icon: ShieldCheck, roles: ["Admin"] },
  { title: "Referrals", href: "/referrals", icon: ArrowRightLeft, roles: ["Admin", "CaseManager", "Viewer"] },
  { title: "Clients", href: "/clients", icon: Users, roles: ["Admin", "CaseManager", "Viewer"] },
  { title: "Providers", href: "/providers", icon: Building2, roles: ["Admin", "CaseManager", "Viewer"] },
  { title: "My Referrals", href: "/provider-referrals", icon: Inbox, roles: ["ProviderContact"] },
  { title: "Reports", href: "/reports", icon: FileBarChart, roles: ["Admin", "Viewer"] },
];

export function AppSidebar() {
  const pathname = usePathname();
  const user = useQuery(api.users.getCurrentUser);

  const visibleItems = navItems.filter(
    (item) => !user?.role || item.roles.includes(user.role)
  );

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-active/20 px-4 py-3">
        <Link href="/dashboard" className="flex items-center gap-2">
          <ArrowRightLeft className="h-6 w-6 text-sidebar-foreground" />
          <span className="text-lg font-bold text-sidebar-foreground">ReferralLink</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton render={<Link href={item.href} />} isActive={pathname === item.href || pathname.startsWith(item.href + "/")}>
                    <item.icon className="h-4 w-4" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-active/20 px-4 py-3">
        {user && (
          <div className="text-sm text-sidebar-foreground/70">
            <p className="font-medium text-sidebar-foreground">{user.name}</p>
            <p className="text-xs">{user.role}</p>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}