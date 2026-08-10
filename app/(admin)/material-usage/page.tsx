"use client";

import React, { useState } from "react";
import Link from "next/link";
import Header from "@/components/Layouts/Header";
import DataTable from "@/components/DataTable";
import { PlusCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MaterialUsageRecord } from "@/components/Admin/MaterialUsage/types";
import { getColumns } from "@/components/Admin/MaterialUsage/Columns";
import { DetailsModal } from "@/components/Admin/MaterialUsage/DetailsModal";

export default function MaterialUsageListPage() {
  const queryClient = useQueryClient();
  const [selectedRecord, setSelectedRecord] =
    useState<MaterialUsageRecord | null>( null );

  const { data: records = [], isLoading } = useQuery<MaterialUsageRecord[]>( {
    queryKey : ["materialUsage"],
    queryFn  : async () => {
      const res = await fetch( "/api/material-usage" );
      if ( !res.ok ) throw new Error( "Failed to fetch" );
      const json = await res.json();

      return json.data || [];
    },
  } );

  const deleteMutation = useMutation( {
    mutationFn : async ( id: string ) => {
      const res = await fetch( `/api/material-usage/${id}`, {
        method : "DELETE",
      } );
      if ( !res.ok ) throw new Error( "Failed to delete" );
    },
    onSuccess : () => {
      queryClient.invalidateQueries( { queryKey : ["materialUsage"] } );
    },
    onError : ( err ) => {
      console.error( "Error deleting material record:", err );
    },
  } );

  const handleDelete = ( id: string ) => {
    if ( !confirm( "Apakah Anda yakin ingin menghapus data ini?" ) ) return;
    deleteMutation.mutate( id );
  };

  const columns = getColumns( {
    onView   : setSelectedRecord,
    onDelete : handleDelete,
  } );

  return (
    <div className="flex-1 pb-12">
      <Header
        title="Material Usage"
        description="Kelola dan pantau seluruh data pemakaian material di lapangan"
      />

      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex justify-between items-center bg-card p-5 rounded-2xl border shadow-sm">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Daftar Pemakaian
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Data pemakaian material terbaru
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-semibold text-primary">
              {isLoading ? "-" : records.length}
            </p>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
              Total Laporan
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-24 bg-card border rounded-2xl shadow-sm">
            <div className="text-center space-y-3">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
              <p className="text-sm text-muted-foreground">
                Memuat data pemakaian material...
              </p>
            </div>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={records}
            onRowClick={( record ) => setSelectedRecord( record )}
            searchPlaceholder="Cari no laporan, perihal, petugas, posko..."
            exportFileName="Pemakaian_Material_Export"
            defaultSorting={[{ id : "created_at", desc : true }]}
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

      <DetailsModal
        record={selectedRecord}
        onClose={() => setSelectedRecord( null )}
      />
    </div>
  );
}
