'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Layouts/Header';
import DataTable from '@/components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import {
  PlusCircle,
  Eye,
  Trash2,
  Layers,
  Package,
} from 'lucide-react';
import { format } from 'date-fns';

interface Sps4Report {
  id: number;
  report_date: string;
  shift: string;
  report_number: string;
  subject: string;
  address: string;
  officer_1: string;
  officer_2: string;
  post: string;
  team: string;
  reported_via: string;
  materials: { name: string; quantity: number }[];
  safety_flyer_evidences: string[];
  star_rating_evidence: string | null;
  sps4_execution_evidences: string[];
  created_at: string;
}

export default function Sps4ListPage() {
  const [reports, setReports] = useState<Sps4Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<Sps4Report | null>(null);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/sps4');
      if (res.ok) {
        const json = await res.json();
        setReports(json.data || []);
      }
    } catch (err) {
      console.error('Error loading SPS4 data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus laporan ini?')) return;
    try {
      const res = await fetch(`/api/sps4/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setReports((prev) => prev.filter((r) => r.id !== id));
        if (selectedReport?.id === id) setSelectedReport(null);
      }
    } catch (err) {
      console.error('Error deleting report:', err);
    }
  };

  const columns: ColumnDef<Sps4Report>[] = [
    {
      accessorKey: 'report_date',
      header: 'Tanggal',
      cell: ({ row }) => (
        <span className="font-mono text-navy font-medium">
          {format(new Date(row.original.report_date), 'yyyy-MM-dd')}
        </span>
      ),
    },
    {
      accessorKey: 'shift',
      header: 'Shift',
      cell: ({ row }) => {
        const s = row.original.shift;
        const colorClass =
          s === 'P'
            ? 'bg-navy/10 text-navy border-navy/30'
            : s === 'S'
            ? 'bg-navy-secondary/10 text-navy-secondary border-navy-secondary/30'
            : 'bg-amber-500/10 text-amber-700 border-amber-500/30';
        return (
          <span className={`px-2.5 py-1 rounded-full border text-[10px] font-bold font-mono ${colorClass}`}>
            {s === 'P' ? 'Pagi (P)' : s === 'S' ? 'Siang (S)' : 'Malam (M)'}
          </span>
        );
      },
    },
    {
      accessorKey: 'report_number',
      header: 'No Laporan',
      cell: ({ row }) => (
        <span className="font-mono font-semibold text-navy">
          {row.original.report_number}
        </span>
      ),
    },
    {
      accessorKey: 'subject',
      header: 'Perihal',
      cell: ({ row }) => (
        <div className="max-w-xs truncate text-navy" title={row.original.subject}>
          {row.original.subject}
        </div>
      ),
    },
    {
      accessorKey: 'post',
      header: 'Posko',
      cell: ({ row }) => (
        <span className="px-2 py-0.5 rounded bg-white-secondary border border-navy/15 font-semibold text-navy">
          {row.original.post}
        </span>
      ),
    },
    {
      accessorKey: 'team',
      header: 'Regu',
      cell: ({ row }) => (
        <span className="text-navy-light text-[11px]">{row.original.team}</span>
      ),
    },
    {
      accessorKey: 'reported_via',
      header: 'Lapor Via',
      cell: ({ row }) => (
        <span className="text-navy-light font-mono text-[11px]">
          {row.original.reported_via}
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectedReport(row.original)}
            className="p-1.5 rounded-lg bg-navy/10 hover:bg-navy/20 border border-navy/20 text-navy transition-colors"
            title="View Details"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => handleDelete(row.original.id)}
            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 transition-colors"
            title="Delete Record"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex-1 pb-12">
      <Header
        title="Implementasi SPS4 Reports"
        description="Kelola dan tinjau seluruh formulir pengisian SPS4 yang telah disubmit"
      />

      <div className="p-8 space-y-6 max-w-7xl mx-auto">
        <DataTable
          columns={columns}
          data={reports}
          searchPlaceholder="Cari no laporan, perihal, petugas, posko..."
          exportFileName="Implementasi_SPS4_Export"
          renderToolbar={
            <Link
              href="/sps4/new"
              className="button button-primary"
            >
              <PlusCircle className="h-4 w-4" />
              <span>+ Form SPS4 Baru</span>
            </Link>
          }
        />
      </div>

      {/* Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-navy/15 rounded-2xl max-w-2xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl text-navy">
            <div className="flex items-center justify-between border-b border-navy/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-navy text-white">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-navy">
                    Detail SPS4: {selectedReport.report_number}
                  </h3>
                  <p className="text-xs text-navy-light">
                    Posko {selectedReport.post} • Regu {selectedReport.team}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="text-navy-light hover:text-navy text-xl font-bold"
              >
                &times;
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-navy-light block">Tanggal:</span>
                <span className="text-navy font-mono font-semibold">
                  {format(new Date(selectedReport.report_date), 'yyyy-MM-dd')}
                </span>
              </div>
              <div>
                <span className="text-navy-light block">Shift:</span>
                <span className="text-navy font-medium">
                  {selectedReport.shift === 'P'
                    ? 'Pagi'
                    : selectedReport.shift === 'S'
                    ? 'Siang'
                    : 'Malam'}
                </span>
              </div>
              <div>
                <span className="text-navy-light block">Petugas 1:</span>
                <span className="text-navy">{selectedReport.officer_1}</span>
              </div>
              <div>
                <span className="text-navy-light block">Petugas 2:</span>
                <span className="text-navy">{selectedReport.officer_2}</span>
              </div>
              <div className="col-span-2">
                <span className="text-navy-light block">Perihal:</span>
                <span className="text-navy font-medium">{selectedReport.subject}</span>
              </div>
              <div className="col-span-2">
                <span className="text-navy-light block">Alamat:</span>
                <span className="text-navy">{selectedReport.address}</span>
              </div>
            </div>

            {/* Material breakdown */}
            <div className="p-4 rounded-xl bg-white-secondary border border-navy/10">
              <h4 className="text-xs font-semibold text-navy mb-3 flex items-center gap-2">
                <Package className="h-4 w-4 text-navy-light" />
                Material Terpakai ({selectedReport.materials?.length || 0} items)
              </h4>
              <div className="flex flex-wrap gap-2">
                {selectedReport.materials?.map((m, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-navy text-white text-xs font-mono"
                  >
                    {m.name} <strong className="text-white/80">x{m.quantity}</strong>
                  </span>
                ))}
              </div>
            </div>

            {/* Uploaded File Evidences */}
            <div className="space-y-2 text-xs">
              <h4 className="font-semibold text-navy">File Evidences</h4>
              {selectedReport.star_rating_evidence && (
                <p className="text-amber-600 font-medium">
                  ★ Eviden Rating Bintang 5:{' '}
                  <a
                    href={selectedReport.star_rating_evidence}
                    target="_blank"
                    rel="noreferrer"
                    className="underline text-navy font-bold"
                  >
                    View File
                  </a>
                </p>
              )}
              {selectedReport.safety_flyer_evidences?.length > 0 && (
                <p className="text-navy">
                  Flyer Keselamatan ({selectedReport.safety_flyer_evidences.length} files):{' '}
                  {selectedReport.safety_flyer_evidences.map((url, i) => (
                    <a
                      key={i}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="underline text-navy font-semibold mr-2"
                    >
                      File #{i + 1}
                    </a>
                  ))}
                </p>
              )}
              {selectedReport.sps4_execution_evidences?.length > 0 && (
                <p className="text-navy">
                  Pelaksanaan SPS4 ({selectedReport.sps4_execution_evidences.length} files):{' '}
                  {selectedReport.sps4_execution_evidences.map((url, i) => (
                    <a
                      key={i}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="underline text-navy font-semibold mr-2"
                    >
                      File #{i + 1}
                    </a>
                  ))}
                </p>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedReport(null)}
                className="button button-primary"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
