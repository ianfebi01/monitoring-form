'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Layouts/Header';
import DataTable from '@/components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { PlusCircle, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface MaterialUsageRecord {
  id: string;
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
  const [records, setRecords] = useState<MaterialUsageRecord[]>( [] );
  const [loading, setLoading] = useState( true );

  const fetchRecords = async () => {
    setLoading( true );
    try {
      const res = await fetch( '/api/material-usage' );
      if ( res.ok ) {
        const json = await res.json();
        setRecords( json.data || [] );
      }
    } catch ( err ) {
      console.error( 'Error loading material usage records:', err );
    } finally {
      setLoading( false );
    }
  };

  useEffect( () => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchRecords();
  }, [] );

  const handleDelete = async ( id: string ) => {
    if ( !confirm( 'Apakah Anda yakin ingin menghapus data ini?' ) ) return;
    try {
      const res = await fetch( `/api/material-usage/${id}`, { method : 'DELETE' } );
      if ( res.ok ) {
        setRecords( ( prev ) => prev.filter( ( r ) => r.id !== id ) );
      }
    } catch ( err ) {
      console.error( 'Error deleting material record:', err );
    }
  };

  const columns: ColumnDef<MaterialUsageRecord>[] = [
    {
      accessorKey : 'usage_date',
      header      : 'Tanggal',
      cell        : ( { row } ) => (
        <span className="font-mono font-medium">
          {format( new Date( row.original.usage_date ), 'yyyy-MM-dd' )}
        </span>
      ),
    },
    {
      accessorKey : 'outage_number',
      header      : 'No Gangguan',
      cell        : ( { row } ) => (
        <span className="font-mono font-semibold">
          {row.original.outage_number}
        </span>
      ),
    },
    {
      accessorKey : 'customer_id',
      header      : 'ID Pelanggan',
      cell        : ( { row } ) => (
        <span className="font-mono">{row.original.customer_id}</span>
      ),
    },
    {
      accessorKey : 'material_used',
      header      : 'Material Terpakai',
      cell        : ( { row } ) => (
        <span className="font-medium">{row.original.material_used}</span>
      ),
    },
    {
      accessorKey : 'quantity',
      header      : 'Jumlah',
      cell        : ( { row } ) => (
        <Badge variant="default"
          className="font-mono font-bold"
        >
          x{row.original.quantity}
        </Badge>
      ),
    },
    {
      accessorKey : 'lg_number',
      header      : 'No LG',
      cell        : ( { row } ) => (
        <span className="font-mono text-muted-foreground text-[11px]">{row.original.lg_number}</span>
      ),
    },
    {
      accessorKey : 'post',
      header      : 'Posko',
      cell        : ( { row } ) => (
        <Badge variant="outline"
          className="font-semibold"
        >
          {row.original.post}
        </Badge>
      ),
    },
    {
      accessorKey : 'officer',
      header      : 'Petugas',
      cell        : ( { row } ) => (
        <span className="text-muted-foreground text-[11px]">{row.original.officer}</span>
      ),
    },
    {
      id     : 'actions',
      header : 'Actions',
      cell   : ( { row } ) => (
        <Button
          variant="destructive"
          size="icon"
          className="h-7 w-7"
          onClick={() => handleDelete( row.original.id )}
          title="Delete Record"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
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
            <Button asChild>
              <Link href="/material-usage/new"
                target="_blank"
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                Input Material
              </Link>
            </Button>
          }
        />
      </div>
    </div>
  );
}
