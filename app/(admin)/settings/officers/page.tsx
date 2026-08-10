'use client';

import React, { useState } from 'react';
import Header from '@/components/Layouts/Header';
import DataTable from '@/components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { PlusCircle, Pencil, Trash2, Loader2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

interface Officer {
  _id: string;
  name: string;
  createdAt: string;
  updatedAt?: string;
}

export default function OfficersPage() {
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState( false );
  const [isEditOpen, setIsEditOpen] = useState( false );
  const [selectedOfficer, setSelectedOfficer] = useState<Officer | null>( null );
  const [officerName, setOfficerName] = useState( '' );
  const [errorMsg, setErrorMsg] = useState( '' );

  const { data: officers = [], isLoading: isFetching } = useQuery<Officer[]>( {
    queryKey : ['officers'],
    queryFn  : async () => {
      const res = await fetch( '/api/officers' );
      if ( !res.ok ) throw new Error( 'Failed to fetch' );
      
return await res.json();
    }
  } );

  const createMutation = useMutation( {
    mutationFn : async ( name: string ) => {
      const res = await fetch( '/api/officers', {
        method  : 'POST',
        headers : { 'Content-Type' : 'application/json' },
        body    : JSON.stringify( { name } )
      } );
      const data = await res.json();
      if ( !res.ok ) throw new Error( data.error || 'Failed to create officer' );
      
return data;
    },
    onSuccess : () => {
      queryClient.invalidateQueries( { queryKey : ['officers'] } );
      setIsAddOpen( false );
      setOfficerName( '' );
      setErrorMsg( '' );
    },
    onError : ( err: any ) => {
      setErrorMsg( err.message );
    }
  } );

  const updateMutation = useMutation( {
    mutationFn : async ( { id, name }: { id: string, name: string } ) => {
      const res = await fetch( `/api/officers/${id}`, {
        method  : 'PUT',
        headers : { 'Content-Type' : 'application/json' },
        body    : JSON.stringify( { name } )
      } );
      const data = await res.json();
      if ( !res.ok ) throw new Error( data.error || 'Failed to update officer' );
      
return data;
    },
    onSuccess : () => {
      queryClient.invalidateQueries( { queryKey : ['officers'] } );
      setIsEditOpen( false );
      setSelectedOfficer( null );
      setOfficerName( '' );
      setErrorMsg( '' );
    },
    onError : ( err: any ) => {
      setErrorMsg( err.message );
    }
  } );

  const deleteMutation = useMutation( {
    mutationFn : async ( id: string ) => {
      const res = await fetch( `/api/officers/${id}`, { method : 'DELETE' } );
      if ( !res.ok ) throw new Error( 'Failed to delete' );
    },
    onSuccess : () => {
      queryClient.invalidateQueries( { queryKey : ['officers'] } );
    },
    onError : ( err ) => {
      console.error( 'Error deleting officer:', err );
    }
  } );

  const handleCreate = () => {
    if ( !officerName.trim() ) return;
    createMutation.mutate( officerName );
  };

  const handleUpdate = () => {
    if ( !officerName.trim() || !selectedOfficer ) return;
    updateMutation.mutate( { id : selectedOfficer._id, name : officerName } );
  };

  const handleDelete = ( id: string, name: string ) => {
    if ( !confirm( `Apakah Anda yakin ingin menghapus petugas "${name}"?` ) ) return;
    deleteMutation.mutate( id );
  };

  const openEditModal = ( officer: Officer ) => {
    setSelectedOfficer( officer );
    setOfficerName( officer.name );
    setErrorMsg( '' );
    setIsEditOpen( true );
  };

  const columns: ColumnDef<Officer>[] = [
    {
      accessorKey : 'name',
      header      : 'Nama Petugas',
      cell        : ( { row } ) => (
        <span className="font-semibold text-sm">
          {row.original.name}
        </span>
      ),
    },
    {
      accessorKey : 'createdAt',
      header      : 'Waktu Dibuat',
      cell        : ( { row } ) => (
        <span className="text-muted-foreground text-[11px] font-mono">
          {row.original.createdAt ? format( new Date( row.original.createdAt ), 'dd MMM yy HH:mm', { locale : idLocale } ) : '-'}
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
            onClick={() => openEditModal( row.original )}
            title="Edit Petugas"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="destructive"
            size="icon"
            className="h-7 w-7"
            onClick={() => handleDelete( row.original._id, row.original.name )}
            title="Delete Petugas"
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
        title="Manajemen Petugas"
        description="Kelola daftar petugas yang akan muncul pada dropdown form SPS4 dan Pemakaian Material"
      />

      <div className="p-8 space-y-6 max-w-7xl mx-auto">
        {isFetching ? (
          <div className="flex flex-col items-center justify-center h-64 border rounded-xl bg-card">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
            <p className="text-sm text-muted-foreground">Memuat data petugas...</p>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={officers}
            searchPlaceholder="Cari nama petugas..."
            exportFileName="Daftar_Petugas"
            defaultSorting={[{ id : 'name', desc : false }]}
            renderToolbar={
              <Button onClick={() => {
                setOfficerName( '' );
                setErrorMsg( '' );
                setIsAddOpen( true );
              }}
              >
                <PlusCircle className="mr-2 h-4 w-4" />
                Tambah Petugas
              </Button>
            }
          />
        )}
      </div>

      {/* Add Modal */}
      <Dialog open={isAddOpen}
        onOpenChange={setIsAddOpen}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Tambah Petugas Baru</DialogTitle>
            <DialogDescription>
              Masukkan nama petugas untuk ditambahkan ke dalam daftar.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            {errorMsg && <p className="text-destructive text-sm">{errorMsg}</p>}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold">Nama Petugas</label>
              <Input
                value={officerName}
                onChange={( e ) => setOfficerName( e.target.value )}
                placeholder="Misal: Budi Santoso"
                autoFocus
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline"
              onClick={() => setIsAddOpen( false )}
            >
              Batal
            </Button>
            <Button onClick={handleCreate}
              disabled={createMutation.isPending || !officerName.trim()}
            >
              {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Simpan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={isEditOpen}
        onOpenChange={setIsEditOpen}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Petugas</DialogTitle>
            <DialogDescription>
              Ubah nama petugas yang dipilih.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            {errorMsg && <p className="text-destructive text-sm">{errorMsg}</p>}
            <div className="space-y-2">
              <label className="text-xs font-semibold">Nama Petugas</label>
              <Input
                value={officerName}
                onChange={( e ) => setOfficerName( e.target.value )}
                placeholder="Misal: Budi Santoso"
                autoFocus
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline"
              onClick={() => setIsEditOpen( false )}
            >
              Batal
            </Button>
            <Button onClick={handleUpdate}
              disabled={updateMutation.isPending || !officerName.trim() || officerName === selectedOfficer?.name}
            >
              {updateMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Simpan Perubahan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
