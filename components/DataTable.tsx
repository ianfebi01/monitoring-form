'use client';

import React, { useState } from 'react';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from '@tanstack/react-table';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
} from 'lucide-react';
import ExcelJS from 'exceljs';
import { cn } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  searchPlaceholder?: string;
  exportFileName?: string;
  onRowClick?: ( row: TData ) => void;
  renderToolbar?: React.ReactNode;
  defaultSorting?: SortingState;
}

export default function DataTable<TData, TValue>( {
  columns,
  data,
  searchPlaceholder = 'Search records...',
  exportFileName = 'ExportData',
  onRowClick,
  renderToolbar,
  defaultSorting = [],
}: DataTableProps<TData, TValue> ) {
  const [sorting, setSorting] = useState<SortingState>( defaultSorting );
  const [globalFilter, setGlobalFilter] = useState( '' );

  const table = useReactTable( {
    data,
    columns,
    state : {
      sorting,
      globalFilter,
    },
    onSortingChange       : setSorting,
    onGlobalFilterChange  : setGlobalFilter,
    getCoreRowModel       : getCoreRowModel(),
    getSortedRowModel     : getSortedRowModel(),
    getFilteredRowModel   : getFilteredRowModel(),
    getPaginationRowModel : getPaginationRowModel(),
    initialState          : {
      pagination : {
        pageSize : 10,
      },
    },
  } );

  const exportToExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet( 'Data Sheet' );

    // Extract headers
    const headers = columns
      .map( ( col ) => ( col.header as string ) || '' )
      .filter( ( h ) => h && h !== 'Actions' );
    worksheet.addRow( headers );

    // Extract rows
    table.getFilteredRowModel().rows.forEach( ( row ) => {
      const rowData = row.getAllCells().map( ( cell ) => {
        const val = cell.getValue();
        if ( typeof val === 'object' ) return JSON.stringify( val );
        
        return val ?? '';
      } );
      worksheet.addRow( rowData );
    } );

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob( [buffer], {
      type : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    } );
    const url = URL.createObjectURL( blob );
    const link = document.createElement( 'a' );
    link.href = url;
    link.download = `${exportFileName}_${new Date().toISOString().slice( 0, 10 )}.xlsx`;
    link.click();
  };

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            value={globalFilter ?? ''}
            onChange={( e ) => setGlobalFilter( e.target.value )}
            placeholder={searchPlaceholder}
            className="pl-9 w-full"
          />
        </div>

        <div className="flex items-center gap-2">
          {renderToolbar}

          <Button
            variant="outline"
            onClick={exportToExcel}
            title="Ekspor ke Excel"
            className="gap-2 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 border-emerald-200"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span className="hidden sm:inline">Ekspor XLSX</span>
          </Button>
        </div>
      </div>

      {/* Table Container */}
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map( ( headerGroup ) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map( ( header ) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                  </TableHead>
                ) )}
              </TableRow>
            ) )}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map( ( row ) => (
                <TableRow
                  key={row.id}
                  onClick={() => onRowClick && onRowClick( row.original )}
                  className={cn( onRowClick && 'cursor-pointer hover:bg-muted/50' )}
                >
                  {row.getVisibleCells().map( ( cell ) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ) )}
                </TableRow>
              ) )
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  Tidak ada data yang sesuai dengan pencarian.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {/* Bottom Pagination */}
        <div className="px-4 py-3 border-t flex items-center justify-between text-xs text-muted-foreground">
          <div>
            Menampilkan{' '}
            <span className="font-semibold text-foreground">
              {table.getState().pagination.pageIndex *
                table.getState().pagination.pageSize +
                1}
            </span>{' '}
            hingga{' '}
            <span className="font-semibold text-foreground">
              {Math.min(
                ( table.getState().pagination.pageIndex + 1 ) *
                  table.getState().pagination.pageSize,
                table.getFilteredRowModel().rows.length
              )}
            </span>{' '}
            dari{' '}
            <span className="font-semibold text-foreground">
              {table.getFilteredRowModel().rows.length}
            </span>{' '}
            data
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="font-medium text-foreground mx-2">
              Halaman {table.getState().pagination.pageIndex + 1} dari{' '}
              {table.getPageCount() || 1}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
