'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Layouts/Header';
import SubmissionsChart from '@/components/ECharts/SubmissionsChart';
import ShiftDistributionChart from '@/components/ECharts/ShiftDistributionChart';
import MaterialUsageChart from '@/components/ECharts/MaterialUsageChart';
import PoskoComparisonChart from '@/components/ECharts/PoskoComparisonChart';
import {
  ClipboardList,
  Boxes,
  PlusCircle,
  TrendingUp,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  FileSpreadsheet
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function DashboardPage() {
  const [stats, setStats] = useState<any>( null );
  const [loading, setLoading] = useState( true );

  useEffect( () => {
    async function fetchStats() {
      try {
        const res = await fetch( '/api/stats' );
        if ( res.ok ) {
          const data = await res.json();
          setStats( data );
        }
      } catch ( err ) {
        console.error( 'Failed to load dashboard stats:', err );
      } finally {
        setLoading( false );
      }
    }
    fetchStats();
  }, [] );

  return (
    <div className="flex-1 pb-12">
      <Header
        title="Monitoring Executive Dashboard"
        description="Statistik & visualisasi realtime pergerakan SPS4 dan pemakaian material unit"
      />

      <div className="p-8 space-y-8 max-w-7xl mx-auto">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 1: SPS4 Submissions */}
          <Card className="bg-card hover:bg-muted/50 transition-colors border-none shadow-sm relative overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Total Laporan SPS4
                  </p>
                  <h3 className="text-2xl font-black mt-1 font-mono">
                    {loading ? '...' : stats?.summary?.totalSps4 || 0}
                  </h3>
                </div>
                <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                  <ClipboardList className="h-6 w-6" />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-[11px] font-medium text-primary">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>Realtime SPS4 database count</span>
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Material Usage Logs */}
          <Card className="bg-card hover:bg-muted/50 transition-colors border-none shadow-sm relative overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Log Pemakaian Material
                  </p>
                  <h3 className="text-2xl font-black mt-1 font-mono">
                    {loading ? '...' : stats?.summary?.totalMatUsage || 0}
                  </h3>
                </div>
                <div className="p-3 rounded-xl bg-secondary/20 border border-secondary text-secondary-foreground">
                  <Boxes className="h-6 w-6" />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-[11px] font-medium text-secondary-foreground">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>Material items tracked</span>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Posko Coverage */}
          <Card className="bg-card hover:bg-muted/50 transition-colors border-none shadow-sm relative overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Posko Operasional
                  </p>
                  <h3 className="text-2xl font-black mt-1 font-mono">
                    2 <span className="text-xs font-normal text-muted-foreground">Posko</span>
                  </h3>
                </div>
                <div className="p-3 rounded-xl bg-muted border text-muted-foreground">
                  <MapPin className="h-6 w-6" />
                </div>
              </div>
              <div className="mt-4 text-[11px] text-muted-foreground font-mono font-semibold">
                CILEDUG & BINTARO
              </div>
            </CardContent>
          </Card>

          {/* Card 4: Verified Evidences */}
          <Card className="bg-card hover:bg-muted/50 transition-colors border-none shadow-sm relative overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Verified Evidences
                  </p>
                  <h3 className="text-2xl font-black mt-1 font-mono text-emerald-600">
                    100%
                  </h3>
                </div>
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600">
                  <ShieldCheck className="h-6 w-6" />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-1.5 text-[11px] text-emerald-600 font-medium">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Flyer, Rating & Pelaksanaan</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions Bar */}
        <Card className="border-none shadow-sm">
          <CardContent className="p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-muted text-foreground">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold">Submit Form Baru</p>
                <p className="text-[11px] text-muted-foreground">Buka tautan form pengisian untuk pengguna (public view)</p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Button asChild
                className="flex-1 sm:flex-initial"
              >
                <Link href="/sps4/new"
                  target="_blank"
                >
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Form SPS4
                </Link>
              </Button>
              <Button asChild
                variant="secondary"
                className="flex-1 sm:flex-initial"
              >
                <Link href="/material-usage/new"
                  target="_blank"
                >
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  Form Material
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Submission Timeline */}
          <Card className="lg:col-span-2 shadow-sm">
            <CardHeader className="flex flex-row items-start justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="text-sm font-semibold">Tren Pengiriman Laporan SPS4</CardTitle>
                <CardDescription className="text-xs">Jumlah pengisian form berdasarkan waktu</CardDescription>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-muted border font-medium">
                ECharts Interactive
              </span>
            </CardHeader>
            <CardContent>
              <SubmissionsChart data={stats?.submissionTimeline} />
            </CardContent>
          </Card>

          {/* Shift Distribution */}
          <Card className="shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Distribusi Shift</CardTitle>
              <CardDescription className="text-xs">Pagi (P), Siang (S), Malam (M)</CardDescription>
            </CardHeader>
            <CardContent>
              <ShiftDistributionChart data={stats?.shiftData} />
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Material Consumption */}
          <Card className="shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Top 5 Material Paling Banyak Terpakai</CardTitle>
              <CardDescription className="text-xs">Peringkat jumlah item yang terpasang/terpakai</CardDescription>
            </CardHeader>
            <CardContent>
              <MaterialUsageChart data={stats?.topMaterials} />
            </CardContent>
          </Card>

          {/* Posko Comparison */}
          <Card className="shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Perbandingan Aktivitas Posko</CardTitle>
              <CardDescription className="text-xs">Ciledug vs Bintaro (Laporan & Pemakaian Material)</CardDescription>
            </CardHeader>
            <CardContent>
              <PoskoComparisonChart data={stats?.postComparison} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
