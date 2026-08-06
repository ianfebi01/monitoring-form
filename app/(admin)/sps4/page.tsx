'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Layouts/Header';
import DataTable from '@/components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import {
  Eye,
  Layers,
  Package,
  PlusCircle,
  Trash2,
  Loader2,
} from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface Sps4Report {
  id: string;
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
  const queryClient = useQueryClient();
  const [selectedReport, setSelectedReport] = useState<Sps4Report | null>( null );

  const { data: reports = [], isLoading } = useQuery<Sps4Report[]>( {
    queryKey : ['sps4Reports'],
    queryFn  : async () => {
      const res = await fetch( '/api/sps4' );
      if ( !res.ok ) throw new Error( 'Failed to fetch' );
      const json = await res.json();
      
return json.data || [];
    }
  } );

  const deleteMutation = useMutation( {
    mutationFn : async ( id: string ) => {
      const res = await fetch( `/api/sps4/${id}`, { method : 'DELETE' } );
      if ( !res.ok ) throw new Error( 'Failed to delete' );
    },
    onSuccess : ( _, deletedId ) => {
      queryClient.invalidateQueries( { queryKey : ['sps4Reports'] } );
      if ( selectedReport?.id === deletedId ) setSelectedReport( null );
    },
    onError : ( err ) => {
      console.error( 'Error deleting report:', err );
    }
  } );

  const handleDelete = ( id: string ) => {
    if ( !confirm( 'Apakah Anda yakin ingin menghapus laporan ini?' ) ) return;
    deleteMutation.mutate( id );
  };

  const columns: ColumnDef<Sps4Report>[] = [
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
      accessorKey : 'report_date',
      header      : 'Tanggal',
      cell        : ( { row } ) => (
        <span className="font-mono font-medium">
          {format( new Date( row.original.report_date ), 'yyyy-MM-dd' )}
        </span>
      ),
    },
    {
      accessorKey : 'shift',
      header      : 'Shift',
      cell        : ( { row } ) => {
        const s = row.original.shift;
        const variant = s === 'P' ? 'default' : s === 'S' ? 'secondary' : 'destructive';
        
        return (
          <Badge variant={variant}
            className="font-mono text-[10px]"
          >
            {s === 'P' ? 'Pagi (P)' : s === 'S' ? 'Siang (S)' : 'Malam (M)'}
          </Badge>
        );
      },
    },
    {
      accessorKey : 'report_number',
      header      : 'No Laporan',
      cell        : ( { row } ) => (
        <span className="font-mono font-semibold">
          {row.original.report_number}
        </span>
      ),
    },
    {
      accessorKey : 'subject',
      header      : 'Perihal',
      cell        : ( { row } ) => (
        <div className="max-w-xs truncate"
          title={row.original.subject}
        >
          {row.original.subject}
        </div>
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
      accessorKey : 'team',
      header      : 'Regu',
      cell        : ( { row } ) => (
        <span className="text-muted-foreground text-[11px]">{row.original.team}</span>
      ),
    },
    {
      accessorKey : 'reported_via',
      header      : 'Lapor Via',
      cell        : ( { row } ) => (
        <span className="text-muted-foreground font-mono text-[11px]">
          {row.original.reported_via}
        </span>
      ),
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
              setSelectedReport( row.original );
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
        title="Implementasi SPS4 Reports"
        description="Kelola dan tinjau seluruh formulir pengisian SPS4 yang telah disubmit"
      />

      <div className="p-8 space-y-6 max-w-7xl mx-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 border rounded-xl bg-card">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
            <p className="text-sm text-muted-foreground">Memuat data Implementasi SPS4...</p>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={reports}
            onRowClick={( report ) => setSelectedReport( report )}
            searchPlaceholder="Cari no laporan, perihal, petugas, posko..."
            exportFileName="Implementasi_SPS4_Export"
            defaultSorting={[{ id : 'created_at', desc : true }]}
            renderToolbar={
              <Button asChild>
                <Link href="/sps4/new"
                  target="_blank"
                >
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Input SPS4
                </Link>
              </Button>
            }
          />
        )}
      </div>

      {/* Detail Modal */}
      <Dialog open={!!selectedReport}
        onOpenChange={( open ) => !open && setSelectedReport( null )}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
          <DialogHeader className="border-b pb-4 pr-10">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary text-primary-foreground">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-base font-bold">
                  Detail SPS4: {selectedReport?.report_number}
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Posko {selectedReport?.post} • Regu {selectedReport?.team}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <ScrollArea className="flex-1 pr-4">
            {selectedReport && (
              <div className="space-y-6 pt-4 pb-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground block text-xs">Tanggal:</span>
                    <span className="font-mono font-semibold">
                      {format( new Date( selectedReport.report_date ), 'yyyy-MM-dd' )}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs">Shift:</span>
                    <span className="font-medium">
                      {selectedReport.shift === 'P'
                        ? 'Pagi'
                        : selectedReport.shift === 'S'
                          ? 'Siang'
                          : 'Malam'}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs">Petugas 1:</span>
                    <span>{selectedReport.officer_1}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs">Petugas 2:</span>
                    <span>{selectedReport.officer_2}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-muted-foreground block text-xs">Perihal:</span>
                    <span className="font-medium">{selectedReport.subject}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-muted-foreground block text-xs">Alamat:</span>
                    <span>{selectedReport.address}</span>
                  </div>
                </div>

                {/* Material breakdown */}
                <div className="p-4 rounded-xl bg-muted/50 border">
                  <h4 className="text-xs font-semibold mb-3 flex items-center gap-2">
                    <Package className="h-4 w-4 text-muted-foreground" />
                    Material Terpakai ({selectedReport.materials?.length || 0} items)
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedReport.materials?.map( ( m, idx ) => (
                      <Badge key={idx}
                        variant="default"
                        className="font-mono"
                      >
                        {m.name} <strong className="ml-1 opacity-80">x{m.quantity}</strong>
                      </Badge>
                    ) )}
                  </div>
                </div>

                {/* Uploaded File Evidences */}
                <div className="space-y-2 text-sm">
                  <h4 className="font-semibold text-xs text-muted-foreground">File Evidences</h4>
                  {selectedReport.star_rating_evidence && (
                    <p className="text-amber-600 font-medium">
                      ★ Eviden Rating Bintang 5:{' '}
                      <a
                        href={selectedReport.star_rating_evidence.startsWith('/uploads') ? `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.replace(/\/$/, '') || ''}${selectedReport.star_rating_evidence}` : selectedReport.star_rating_evidence}
                        target="_blank"
                        rel="noreferrer"
                        className="underline font-bold text-foreground"
                      >
                        View File
                      </a>
                    </p>
                  )}
                  {selectedReport.safety_flyer_evidences?.length > 0 && (
                    <p>
                      Flyer Keselamatan ({selectedReport.safety_flyer_evidences.length} files):{' '}
                      {selectedReport.safety_flyer_evidences.map( ( url, i ) => (
                        <a
                          key={i}
                          href={url.startsWith('/uploads') ? `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.replace(/\/$/, '') || ''}${url}` : url}
                          target="_blank"
                          rel="noreferrer"
                          className="underline font-semibold mr-2 text-primary hover:text-primary/80"
                        >
                          File #{i + 1}
                        </a>
                      ) )}
                    </p>
                  )}
                  {selectedReport.sps4_execution_evidences?.length > 0 && (
                    <p>
                      Pelaksanaan SPS4 ({selectedReport.sps4_execution_evidences.length} files):{' '}
                      {selectedReport.sps4_execution_evidences.map( ( url, i ) => (
                        <a
                          key={i}
                          href={url.startsWith('/uploads') ? `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.replace(/\/$/, '') || ''}${url}` : url}
                          target="_blank"
                          rel="noreferrer"
                          className="underline font-semibold mr-2 text-primary hover:text-primary/80"
                        >
                          File #{i + 1}
                        </a>
                      ) )}
                    </p>
                  )}
                </div>
              </div>
            )}
          </ScrollArea>

          <div className="flex justify-end pt-4 border-t">
            <Button onClick={() => setSelectedReport( null )}>
              Tutup
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
