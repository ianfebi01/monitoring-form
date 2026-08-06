'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Layouts/Header';
import DataTable from '@/components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { PlusCircle, Trash2, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, Package } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface MaterialUsageRecord {
  id: string;
  outage_number: string;
  address: string;
  post: string;
  officer?: string;
  officer_1?: string;
  officer_2?: string | null;
  usage_date: string;
  customer_id: string;
  material_used: string;
  quantity: number;
  lg_number: string;
  created_at: string;
}

export default function MaterialUsageListPage() {
  const queryClient = useQueryClient();
  const [selectedRecord, setSelectedRecord] = useState<MaterialUsageRecord | null>( null );

  const { data: records = [], isLoading } = useQuery<MaterialUsageRecord[]>( {
    queryKey : ['materialUsage'],
    queryFn  : async () => {
      const res = await fetch( '/api/material-usage' );
      if ( !res.ok ) throw new Error( 'Failed to fetch' );
      const json = await res.json();
      
return json.data || [];
    }
  } );

  const deleteMutation = useMutation( {
    mutationFn : async ( id: string ) => {
      const res = await fetch( `/api/material-usage/${id}`, { method : 'DELETE' } );
      if ( !res.ok ) throw new Error( 'Failed to delete' );
    },
    onSuccess : () => {
      queryClient.invalidateQueries( { queryKey : ['materialUsage'] } );
    },
    onError : ( err ) => {
      console.error( 'Error deleting material record:', err );
    }
  } );

  const handleDelete = ( id: string ) => {
    if ( !confirm( 'Apakah Anda yakin ingin menghapus data ini?' ) ) return;
    deleteMutation.mutate( id );
  };

  const columns: ColumnDef<MaterialUsageRecord>[] = [
    {
      accessorKey : 'created_at',
      header      : 'Waktu Input',
      cell        : ( { row } ) => (
        <span className="text-muted-foreground text-[11px] font-mono">
          {format( new Date( row.original.created_at ), 'dd MMM yy HH:mm' )}
        </span>
      ),
    },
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
      accessorKey : 'address',
      header      : 'Alamat',
      cell        : ( { row } ) => (
        <span className="text-[11px] max-w-37.5 truncate block"
title={row.original.address}
        >
          {row.original.address}
        </span>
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
      id     : 'officer',
      header : 'Petugas',
      cell   : ( { row } ) => {
        const primary = row.original.officer_1 || row.original.officer;
        const secondary = row.original.officer_2;
        
return (
          <div className="flex flex-col">
            <span className="text-muted-foreground text-[11px] font-medium">{primary}</span>
            {secondary && <span className="text-muted-foreground/70 text-[10px]">{secondary}</span>}
          </div>
        );
      },
    },
    {
      id     : 'actions',
      header : 'Actions',
      cell   : ( { row } ) => (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            onClick={( e ) => {
              e.stopPropagation();
              setSelectedRecord( row.original );
            }}
            title="View Details"
          >
            <Eye className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="destructive"
            size="icon"
            className="h-7 w-7"
            onClick={( e ) => {
              e.stopPropagation();
              handleDelete( row.original.id );
            }}
            title="Delete Record"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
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
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 border rounded-xl bg-card">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
            <p className="text-sm text-muted-foreground">Memuat data pemakaian material...</p>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={records}
            onRowClick={( record ) => setSelectedRecord( record )}
            searchPlaceholder="Cari no laporan, perihal, petugas, posko..."
            exportFileName="Pemakaian_Material_Export"
            defaultSorting={[{ id: 'created_at', desc: true }]}
            renderToolbar={
              <Button asChild>
                <Link href="/material-usage/new"
                  target="_blank"
                >
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Input Material Usage
                </Link>
              </Button>
            }
          />
        )}
      </div>

      <Dialog open={!!selectedRecord}
        onOpenChange={( open ) => !open && setSelectedRecord( null )}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
          <DialogHeader className="border-b pb-4 pr-10">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-secondary text-secondary-foreground">
                <Package className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-base font-bold">
                  Detail Penggunaan Material: {selectedRecord?.material_used}
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Posko {selectedRecord?.post} • Petugas {selectedRecord?.officer_1 || selectedRecord?.officer}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <ScrollArea className="flex-1 pr-4">
            {selectedRecord && (
              <div className="space-y-6 pt-4 pb-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground block text-xs">Tanggal:</span>
                    <span className="font-mono font-semibold">
                      {format( new Date( selectedRecord.usage_date ), 'yyyy-MM-dd' )}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs">Petugas 1:</span>
                    <span className="font-medium">
                      {selectedRecord.officer_1 || selectedRecord.officer}
                    </span>
                  </div>
                  {selectedRecord.officer_2 && (
                    <div>
                      <span className="text-muted-foreground block text-xs">Petugas 2:</span>
                      <span className="font-medium">
                        {selectedRecord.officer_2}
                      </span>
                    </div>
                  )}
                  <div>
                    <span className="text-muted-foreground block text-xs">ID Pelanggan:</span>
                    <span className="font-mono">{selectedRecord.customer_id}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs">No Gangguan:</span>
                    <span className="font-mono font-medium">
                      {selectedRecord.outage_number}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs">No LG:</span>
                    <span className="font-mono">{selectedRecord.lg_number}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-muted-foreground block text-xs">Alamat:</span>
                    <span>{selectedRecord.address}</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-muted/50 border">
                  <h4 className="text-xs font-semibold mb-3 flex items-center gap-2">
                    <Package className="h-4 w-4 text-muted-foreground" />
                    Material Terpakai
                  </h4>
                  <div className="flex items-center gap-2">
                    <Badge variant="default"
                      className="font-mono text-sm px-3 py-1"
                    >
                      {selectedRecord.material_used} <strong className="ml-2 opacity-80">x{selectedRecord.quantity}</strong>
                    </Badge>
                  </div>
                </div>
              </div>
            )}
          </ScrollArea>

          <div className="flex justify-end pt-4 border-t">
            <Button onClick={() => setSelectedRecord( null )}>
              Tutup
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
