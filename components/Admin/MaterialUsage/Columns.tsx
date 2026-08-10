import { ColumnDef } from '@tanstack/react-table';
import { MaterialUsageRecord } from './types';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, Trash2 } from 'lucide-react';

interface GetColumnsProps {
  onView: ( record: MaterialUsageRecord ) => void;
  onDelete: ( id: string ) => void;
}

export const getColumns = ( { onView, onDelete }: GetColumnsProps ): ColumnDef<MaterialUsageRecord>[] => [
  {
    accessorKey : 'created_at',
    header      : 'Waktu Input',
    cell        : ( { row } ) => (
      <span className="text-muted-foreground text-[11px] font-mono">
        {format( new Date( row.original.created_at ), 'dd MMM yy HH:mm', { locale : idLocale } )}
      </span>
    ),
  },
  {
    accessorKey : 'usage_date',
    header      : 'Tanggal',
    cell        : ( { row } ) => (
      <span className="font-mono font-medium">
        {format( new Date( row.original.usage_date ), 'dd MMM yyyy', { locale : idLocale } )}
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
    accessorKey : 'customer_name',
    header      : 'Nama Pelanggan',
    cell        : ( { row } ) => (
      <span className="font-medium text-[11px] max-w-32 truncate block"
title={row.original.customer_name ?? undefined}
      >
        {row.original.customer_name}
      </span>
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
    header      : 'Material',
    cell        : ( { row } ) => (
      <span className="font-medium text-xs">
        {row.original.material_used}
      </span>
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
            onView( row.original );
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
            onDelete( row.original.id );
          }}
          title="Delete Record"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    ),
  },
];
