'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ClipboardList,
  Boxes,
  PlusCircle,
  FileSpreadsheet,
  Zap,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
}

const navItems: NavItem[] = [
  {
    title: 'Dashboard Overview',
    href: '/',
    icon: LayoutDashboard,
  },
  {
    title: 'Implementasi SPS4',
    href: '/sps4',
    icon: ClipboardList,
    badge: 'Form 1',
  },
  {
    title: 'New SPS4 Submission',
    href: '/sps4/new',
    icon: PlusCircle,
  },
  {
    title: 'Pemakaian Material',
    href: '/material-usage',
    icon: Boxes,
    badge: 'Form 2',
  },
  {
    title: 'New Material Entry',
    href: '/material-usage/new',
    icon: FileSpreadsheet,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r border-navy/10 bg-navy text-white flex flex-col h-screen sticky top-0 z-30 shadow-xl">
      {/* Brand Header */}
      <div className="h-16 px-6 border-b border-navy-secondary/60 flex items-center gap-3 bg-navy">
        <div className="h-10 w-10 rounded-xl bg-white text-navy flex items-center justify-center shadow-md font-bold">
          <Zap className="h-5 w-5 fill-navy text-navy" />
        </div>
        <div>
          <h1 className="font-bold text-sm text-white tracking-tight leading-none">
            MONITORING FORM
          </h1>
          <span className="text-[10px] text-white/70 font-mono uppercase tracking-wider">
            SPS4 & Material Unit
          </span>
        </div>
      </div>

      {/* Navigation Menu */}
      <div className="flex-1 py-6 px-3 space-y-1 overflow-y-auto bg-navy">
        <div className="px-3 pb-2 text-[10px] font-semibold text-white/50 uppercase tracking-wider">
          Main Navigation
        </div>

        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-color duration-200 outline-0 focus-visible:outline-0 focus:ring-0',
                isActive
                  ? 'bg-navy-secondary text-white shadow-sm'
                  : 'text-white/80 hover:text-white hover:bg-navy-secondary/50'
              )}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={cn(
                    'h-4 w-4 transition-transform duration-200 group-hover:scale-110',
                    isActive ? 'text-white' : 'text-white/70 group-hover:text-white'
                  )}
                />
                <span>{item.title}</span>
              </div>

              {item.badge ? (
                <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-navy-light/40 text-white border border-white/10">
                  {item.badge}
                </span>
              ) : (
                <ChevronRight
                  className={cn(
                    'h-3.5 w-3.5 opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0',
                    isActive && 'opacity-100 translate-x-0 text-white'
                  )}
                />
              )}
            </Link>
          );
        })}
      </div>

      {/* Footer Profile */}
      <div className="p-4 border-t border-navy-secondary/60 bg-navy-secondary/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-navy-light/30 border border-white/20 flex items-center justify-center text-xs font-medium text-white">
              IF
            </div>
            <div>
              <p className="text-xs font-medium text-white">ianfebi01</p>
              <p className="text-[10px] text-white/60 font-mono">auth disabled</p>
            </div>
          </div>
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" title="System Operational" />
        </div>
      </div>
    </aside>
  );
}
