"use client";

import React from "react";
import { Bell, RefreshCw, Calendar } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";

interface HeaderProps {
  title?: string;
  description?: string;
}

export default function Header( {
  title = "Dashboard Overview",
  description = "Real-time monitoring of SPS4 implementation & material usage",
}: HeaderProps ) {
  const currentDate = format( new Date(), "EEEE, dd MMMM yyyy" );

  const { data: session } = useSession();

  return (
    <header className="h-16 px-8 border-b border-navy/10 bg-white/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-20 shadow-sm">
      <div>
        <h2 className="text-base font-semibold text-navy tracking-tight">
          {title}
        </h2>
        <p className="text-xs text-navy-light">{description}</p>
      </div>

      {!!session?.user && (
        <div className="flex items-center gap-4">
          {/* Date Display Badge */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-navy/10 text-xs text-navy font-mono">
            <Calendar className="h-3.5 w-3.5 text-navy-light" />
            <span>{currentDate}</span>
          </div>

          {/* Action icons */}
          <Button
            variant="outline"
            size="icon"
            onClick={() => window.location.reload()}
            title="Refresh Data"
          >
            <RefreshCw className="h-4 w-4 text-navy-light" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="relative"
            title="Notifications"
          >
            <Bell className="h-4 w-4 text-navy-light" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-navy" />
          </Button>
        </div>
      )}
    </header>
  );
}
