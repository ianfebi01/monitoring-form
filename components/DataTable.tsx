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

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  searchPlaceholder?: string;
  exportFileName?: string;
  onRowClick?: (row: TData) => void;
  renderToolbar?: React.ReactNode;
}

export default function DataTable<TData, TValue>({
  columns,
  data,
  searchPlaceholder = 'Search records...',
  exportFileName = 'ExportData',
  onRowClick,
  renderToolbar,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      globalFilter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  });

  const exportToExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Data Sheet');

    // Extract headers
    const headers = columns
      .map((col) => (col.header as string) || '')
      .filter((h) => h && h !== 'Actions');
    worksheet.addRow(headers);

    // Extract rows
    table.getFilteredRowModel().rows.forEach((row) => {
      const rowData = row.getAllCells().map((cell) => {
        const val = cell.getValue();
        if (typeof val === 'object') return JSON.stringify(val);
        return val ?? '';
      });
      worksheet.addRow(rowData);
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${exportFileName}_${new Date().toISOString().slice(0, 10)}.xlsx`;
    link.click();
  };

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-light" />
          <input
            type="text"
            value={globalFilter ?? ''}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full pl-9 pr-4 py-2 bg-white border border-navy/15 rounded-xl text-xs text-navy placeholder:text-navy-light/60 focus:outline-none focus:border-navy focus:ring-1 focus:ring-navy transition-all shadow-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          {renderToolbar}

          <button
            onClick={exportToExcel}
            className="button button-secondary"
            title="Export Excel"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
            <span>Export XLSX</span>
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="rounded-xl border border-navy/15 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full caption-bottom text-sm">
            <thead className="[&_tr]:border-b border-navy/10 text-navy">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="border-b border-navy/10 transition-colors hover:bg-navy/5 data-[state=selected]:bg-navy/10">
                  {headerGroup.headers.map((header) => (
                    <th key={header.id} className="h-12 px-4 text-left align-middle font-medium text-navy has-[[role=checkbox]]:pr-0">
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="[&_tr:last-child]:border-0 bg-white text-navy">
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => onRowClick && onRowClick(row.original)}
                    className={cn(
                      'border-b border-navy/10 transition-colors hover:bg-navy/5 data-[state=selected]:bg-navy/10',
                      onRowClick && 'cursor-pointer'
                    )}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="p-4 align-middle has-[[role=checkbox]]:pr-0">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr className="border-b border-navy/10 transition-colors hover:bg-navy/5 data-[state=selected]:bg-navy/10">
                  <td
                    colSpan={columns.length}
                    className="h-24 text-center align-middle text-navy-light/70"
                  >
                    No records found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Bottom Pagination */}
        <div className="px-4 py-3 flex items-center justify-between text-xs text-navy-light bg-white">
          <div>
            Showing{' '}
            <span className="font-semibold text-navy">
              {table.getState().pagination.pageIndex *
                table.getState().pagination.pageSize +
                1}
            </span>{' '}
            to{' '}
            <span className="font-semibold text-navy">
              {Math.min(
                (table.getState().pagination.pageIndex + 1) *
                  table.getState().pagination.pageSize,
                table.getFilteredRowModel().rows.length
              )}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-navy">
              {table.getFilteredRowModel().rows.length}
            </span>{' '}
            entries
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="p-1.5 rounded-lg border border-navy/15 bg-white text-navy disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white-secondary transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-navy font-mono text-[11px]">
              Page {table.getState().pagination.pageIndex + 1} of{' '}
              {table.getPageCount() || 1}
            </span>
            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="p-1.5 rounded-lg border border-navy/15 bg-white text-navy disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white-secondary transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
