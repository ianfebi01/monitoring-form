"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  LayoutDashboard,
  ClipboardList,
  Boxes,
  Zap,
  ChevronRight,
  LogOut,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
}

const navItems: NavItem[] = [
  {
    title : "Dashboard Overview",
    href  : "/",
    icon  : LayoutDashboard,
  },
  {
    title : "Implementasi SPS4",
    href  : "/sps4",
    icon  : ClipboardList,
  },
  {
    title : "TL WO & Pemakaian Material",
    href  : "/material-usage",
    icon  : Boxes,
  },
  {
    title : "Manajemen Admin",
    href  : "/settings/users",
    icon  : Users,
  },
  {
    title : "Manajemen Petugas",
    href  : "/settings/officers",
    icon  : Users,
  },
];

export function SidebarContent() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <>
      {/* Brand Header */}
      <div className="h-16 px-6 border-b border-navy-secondary/60 flex items-center gap-3 bg-navy shrink-0">
        <div className="flex items-center justify-center size-10">
          <Zap className="h-5 w-5 fill-white text-white" />
        </div>
        <div>
          <h1 className="font-medium text-sm text-white tracking-tight leading-none">
            Monitoring Form
          </h1>
          <span className="text-[10px] text-white/70 font-mono uppercase tracking-wider">
            SPS4 & Material Unit
          </span>
        </div>
      </div>

      {/* Navigation Menu */}
      {!!session?.user && (
        <div className="flex-1 py-6 px-3 space-y-1 overflow-y-auto bg-navy">
          {navItems.map( ( item ) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-color duration-200 outline-0 focus-visible:outline-0 focus:ring-0",
                  isActive
                    ? "bg-navy-secondary text-white shadow-sm"
                    : "text-white/80 hover:text-white hover:bg-navy-secondary/50",
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      isActive
                        ? "text-white"
                        : "text-white/60 group-hover:text-white",
                    )}
                  />
                  {item.title}
                </div>
                {item.badge && (
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase",
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-white/10 text-white/70 group-hover:bg-white/20 group-hover:text-white",
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          } )}
        </div>
      )}

      {/* Footer Profile */}
      {!!session?.user && (
        <div className="p-4 border-t border-navy-secondary/60 bg-navy/95 shrink-0">
          <div className="flex items-center gap-3 mb-4">
            <Avatar className="h-9 w-9 border border-white/20">
              <AvatarImage src={session?.user?.image || ""} />
              <AvatarFallback className="bg-navy-light text-white text-xs">
                {session?.user?.name?.charAt( 0 ) || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col overflow-hidden">
              <span className="text-xs font-medium text-white truncate">
                {session?.user?.name || "User"}
              </span>
              <span className="text-[10px] text-white/60 truncate font-mono">
                {session?.user?.email || ""}
              </span>
            </div>
          </div>

          <Separator className="bg-white/10 mb-2" />

          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-white/80 hover:text-white hover:bg-white/10 text-xs"
            onClick={() => signOut( { callbackUrl : "/login" } )}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Keluar
          </Button>
        </div>
      )}
    </>
  );
}

export default function Sidebar() {
  return (
    <aside className="hidden md:flex w-64 border-r border-navy/10 bg-navy text-white flex-col h-screen sticky top-0 z-30 shadow-xl">
      <SidebarContent />
    </aside>
  );
}
