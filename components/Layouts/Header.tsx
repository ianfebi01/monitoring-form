"use client";

import React from "react";
import { Bell, RefreshCw, Calendar } from "lucide-react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";

import { SidebarContent } from "@/components/Layouts/Sidebar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";

interface HeaderProps {
  title?: string;
  description?: string;
}

export default function Header( {
  title = "Ringkasan Dashboard",
  description = "Pemantauan real-time implementasi SPS4 & pemakaian material",
}: HeaderProps ) {
  const currentDate = format( new Date(), "EEEE, dd MMMM yyyy", { locale : idLocale } );

  const { data: session } = useSession();

  return (
    <header className="h-16 px-4 md:px-8 border-b border-navy/10 bg-white/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-20 shadow-sm">
      <div className="flex items-center gap-4">
        {!!session?.user && (
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost"
size="icon"
className="md:hidden"
              >
              <Menu className="h-5 w-5 text-navy" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left"
className="w-64 p-0 border-r border-navy/10 bg-navy text-white flex flex-col"
          >
            <SidebarContent />
          </SheetContent>
        </Sheet>
        )}
        <div>
          <h2 className="text-base font-semibold text-navy tracking-tight">
            {title}
          </h2>
          <p className="text-xs text-navy-light hidden sm:block">{description}</p>
        </div>
      </div>

      {!!session?.user && (
        <div className="flex items-center gap-2 md:gap-4">
          {/* Date Display Badge */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-navy/10 text-xs text-navy font-mono">
            <Calendar className="h-3.5 w-3.5 text-navy-light" />
            <span>{currentDate}</span>
          </div>

          {/* Action icons */}
          <Button
            variant="outline"
            size="icon"
            onClick={() => window.location.reload()}
            title="Muat Ulang Data"
          >
            <RefreshCw className="h-4 w-4 text-navy-light" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="relative"
            title="Notifikasi"
          >
            <Bell className="h-4 w-4 text-navy-light" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-navy" />
          </Button>
        </div>
      )}
    </header>
  );
}
