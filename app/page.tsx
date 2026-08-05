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

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch('/api/stats');
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (err) {
        console.error('Failed to load dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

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
          <div className="glass-card glass-card-hover p-5 rounded-2xl relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-navy-light uppercase tracking-wider">
                  Total Laporan SPS4
                </p>
                <h3 className="text-2xl font-black text-navy mt-1 font-mono">
                  {loading ? '...' : stats?.summary?.totalSps4 || 0}
                </h3>
              </div>
              <div className="p-3 rounded-xl bg-navy/10 border border-navy/20 text-navy">
                <ClipboardList className="h-6 w-6 text-navy" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1.5 text-[11px] text-navy font-medium">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Realtime SPS4 database count</span>
            </div>
          </div>

          {/* Card 2: Material Usage Logs */}
          <div className="glass-card glass-card-hover p-5 rounded-2xl relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-navy-light uppercase tracking-wider">
                  Log Pemakaian Material
                </p>
                <h3 className="text-2xl font-black text-navy mt-1 font-mono">
                  {loading ? '...' : stats?.summary?.totalMatUsage || 0}
                </h3>
              </div>
              <div className="p-3 rounded-xl bg-navy-secondary/10 border border-navy-secondary/20 text-navy-secondary">
                <Boxes className="h-6 w-6 text-navy-secondary" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1.5 text-[11px] text-navy-secondary font-medium">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Material items tracked</span>
            </div>
          </div>

          {/* Card 3: Posko Coverage */}
          <div className="glass-card glass-card-hover p-5 rounded-2xl relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-navy-light uppercase tracking-wider">
                  Posko Operasional
                </p>
                <h3 className="text-2xl font-black text-navy mt-1 font-mono">
                  2 <span className="text-xs font-normal text-navy-light">Posko</span>
                </h3>
              </div>
              <div className="p-3 rounded-xl bg-navy-light/10 border border-navy-light/20 text-navy-light">
                <MapPin className="h-6 w-6 text-navy-light" />
              </div>
            </div>
            <div className="mt-4 text-[11px] text-navy-light font-mono font-semibold">
              CILEDUG & BINTARO
            </div>
          </div>

          {/* Card 4: Verified Evidences */}
          <div className="glass-card glass-card-hover p-5 rounded-2xl relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-navy-light uppercase tracking-wider">
                  Verified Evidences
                </p>
                <h3 className="text-2xl font-black text-navy mt-1 font-mono">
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
          </div>
        </div>

        {/* Quick Actions Bar */}
        <div className="rounded-2xl border border-navy/10 bg-white p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white-secondary text-navy">
              <Clock className="h-5 w-5 text-navy" />
            </div>
            <div>
              <p className="text-xs font-semibold text-navy">Submit Form Baru</p>
              <p className="text-[11px] text-navy-light">Pilih jenis formulir yang ingin diisi langsung di lokasi</p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Link
              href="/sps4/new"
              className="button button-primary flex-1 sm:flex-initial"
            >
              <PlusCircle className="h-4 w-4" />
              <span>+ Form SPS4</span>
            </Link>
            <Link
              href="/material-usage/new"
              className="button button-secondary flex-1 sm:flex-initial"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>+ Form Material</span>
            </Link>
          </div>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Submission Timeline */}
          <div className="lg:col-span-2 rounded-2xl border border-navy/10 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-semibold text-navy">Tren Pengiriman Laporan SPS4</h4>
                <p className="text-xs text-navy-light">Jumlah pengisian form berdasarkan waktu</p>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-white-secondary text-navy border border-navy/10">
                ECharts Interactive
              </span>
            </div>
            <SubmissionsChart data={stats?.submissionTimeline} />
          </div>

          {/* Shift Distribution */}
          <div className="rounded-2xl border border-navy/10 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-semibold text-navy">Distribusi Shift</h4>
                <p className="text-xs text-navy-light">Pagi (P), Siang (S), Malam (M)</p>
              </div>
            </div>
            <ShiftDistributionChart data={stats?.shiftData} />
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Material Consumption */}
          <div className="rounded-2xl border border-navy/10 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-semibold text-navy">Top 5 Material Paling Banyak Terpakai</h4>
                <p className="text-xs text-navy-light">Peringkat jumlah item yang terpasang/terpakai</p>
              </div>
            </div>
            <MaterialUsageChart data={stats?.topMaterials} />
          </div>

          {/* Posko Comparison */}
          <div className="rounded-2xl border border-navy/10 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-semibold text-navy">Perbandingan Aktivitas Posko</h4>
                <p className="text-xs text-navy-light">Ciledug vs Bintaro (Laporan & Pemakaian Material)</p>
              </div>
            </div>
            <PoskoComparisonChart data={stats?.postComparison} />
          </div>
        </div>
      </div>
    </div>
  );
}
