'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Layouts/Header';
import DataTable from '@/components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { PlusCircle, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

interface MaterialUsageRecord {
  id: number;
  outage_number: string;
  address: string;
  post: string;
  officer: string;
  usage_date: string;
  customer_id: string;
  material_used: string;
  quantity: number;
  lg_number: string;
  created_at: string;
}

export default function MaterialUsageListPage() {
  const [records, setRecords] = useState<MaterialUsageRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/material-usage');
      if (res.ok) {
        const json = await res.json();
        setRecords(json.data || []);
      }
    } catch (err) {
      console.error('Error loading material usage records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus data ini?')) return;
    try {
      const res = await fetch(`/api/material-usage/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setRecords((prev) => prev.filter((r) => r.id !== id));
      }
    } catch (err) {
      console.error('Error deleting material record:', err);
    }
  };

  const columns: ColumnDef<MaterialUsageRecord>[] = [
    {
      accessorKey: 'usage_date',
      header: 'Tanggal',
      cell: ({ row }) => (
        <span className="font-mono text-navy font-medium">
          {format(new Date(row.original.usage_date), 'yyyy-MM-dd')}
        </span>
      ),
    },
    {
      accessorKey: 'outage_number',
      header: 'No Gangguan',
      cell: ({ row }) => (
        <span className="font-mono font-semibold text-navy">
          {row.original.outage_number}
        </span>
      ),
    },
    {
      accessorKey: 'customer_id',
      header: 'ID Pelanggan',
      cell: ({ row }) => (
        <span className="font-mono text-navy">{row.original.customer_id}</span>
      ),
    },
    {
      accessorKey: 'material_used',
      header: 'Material Terpakai',
      cell: ({ row }) => (
        <span className="font-medium text-navy">{row.original.material_used}</span>
      ),
    },
    {
      accessorKey: 'quantity',
      header: 'Jumlah',
      cell: ({ row }) => (
        <span className="font-mono font-bold text-white bg-navy border border-navy px-2.5 py-1 rounded-lg">
          x{row.original.quantity}
        </span>
      ),
    },
    {
      accessorKey: 'lg_number',
      header: 'No LG',
      cell: ({ row }) => (
        <span className="font-mono text-navy-light text-[11px]">{row.original.lg_number}</span>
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
      accessorKey: 'officer',
      header: 'Petugas',
      cell: ({ row }) => (
        <span className="text-navy-light text-[11px]">{row.original.officer}</span>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <button
          onClick={() => handleDelete(row.original.id)}
          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 transition-colors"
          title="Delete Record"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      ),
    },
  ];

  return (
    <div className="flex-1 pb-12">
      <Header
        title="Rekap Pemakaian Material"
        description="Daftar realtime penggunaan material pada lokasi pekerjaan"
      />

      <div className="p-8 space-y-6 max-w-7xl mx-auto">
        <DataTable
          columns={columns}
          data={records}
          searchPlaceholder="Cari no gangguan, ID pelanggan, material, no LG..."
          exportFileName="Pemakaian_Material_Export"
          renderToolbar={
            <Link
              href="/material-usage/new"
              className="button button-primary"
            >
              <PlusCircle className="h-4 w-4" />
              <span>+ Input Material</span>
            </Link>
          }
        />
      </div>
    </div>
  );
}
