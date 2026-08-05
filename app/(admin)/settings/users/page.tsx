"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, PlusCircle, Mail, Users, AlertCircle } from "lucide-react";
import { useSession } from "next-auth/react";
import Header from "@/components/Layouts/Header";
import DataTable from "@/components/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

const formSchema = z.object( {
  email : z
    .string()
    .min( 1, "Email wajib diisi" )
    .email( "Format email tidak valid" ),
} );
type FormValues = z.infer<typeof formSchema>;

interface AllowedUser {
  _id: string;
  email: string;
  role: string;
  createdAt: string;
}

export default function AdminManagementPage() {
  const { data: session } = useSession();
  const [users, setUsers] = useState<AllowedUser[]>( [] );
  const [loading, setLoading] = useState( true );

  // Dialog state
  const [isAddDialogOpen, setIsAddDialogOpen] = useState( false );
  const [adding, setAdding] = useState( false );
  const [errorMsg, setErrorMsg] = useState( "" );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>( {
    resolver      : zodResolver( formSchema ),
    defaultValues : { email : "" },
  } );

  const fetchUsers = async () => {
    setLoading( true );
    try {
      const res = await fetch( "/api/allowed-users" );
      if ( res.ok ) {
        const data = await res.json();
        setUsers( data );
      }
    } catch ( err ) {
      console.error( "Failed to fetch users" );
    } finally {
      setLoading( false );
    }
  };

  useEffect( () => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsers();
  }, [] );

  const handleAddUser = async ( values: FormValues ) => {
    setErrorMsg( "" );
    setAdding( true );

    try {
      const res = await fetch( "/api/allowed-users", {
        method  : "POST",
        headers : { "Content-Type" : "application/json" },
        body    : JSON.stringify( { email : values.email } ),
      } );

      const data = await res.json();
      if ( !res.ok ) {
        throw new Error( data.error || "Gagal menambahkan admin" );
      }

      reset();
      setIsAddDialogOpen( false );
      fetchUsers();
    } catch ( err: any ) {
      setErrorMsg( err.message );
    } finally {
      setAdding( false );
    }
  };

  const handleDelete = async ( id: string, email: string ) => {
    if ( email === session?.user?.email ) {
      alert( "Anda tidak bisa menghapus akses Anda sendiri." );
      
      return;
    }

    if ( !confirm( `Apakah Anda yakin ingin menghapus akses untuk ${email}?` ) ) {
      return;
    }

    try {
      const res = await fetch( `/api/allowed-users/${id}`, {
        method : "DELETE",
      } );

      if ( !res.ok ) {
        const data = await res.json();
        throw new Error( data.error || "Gagal menghapus admin" );
      }

      fetchUsers();
    } catch ( err: any ) {
      alert( err.message );
    }
  };

  const columns: ColumnDef<AllowedUser>[] = [
    {
      accessorKey : "email",
      header      : "Alamat Email",
      cell        : ( { row } ) => {
        const isSelf = row.original.email === session?.user?.email;
        
        return (
          <div className="flex items-center gap-2">
            <span className="font-medium text-navy">{row.original.email}</span>
            {isSelf && (
              <Badge
                variant="outline"
                className="bg-emerald-50 text-emerald-600 border-emerald-200 text-[10px]"
              >
                Anda
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      accessorKey : "role",
      header      : "Role",
      cell        : ( { row } ) => (
        <Badge variant="secondary"
          className="capitalize"
        >
          {row.original.role}
        </Badge>
      ),
    },
    {
      accessorKey : "createdAt",
      header      : "Ditambahkan Pada",
      cell        : ( { row } ) => {
        return new Date( row.original.createdAt ).toLocaleDateString( "id-ID", {
          day   : "numeric",
          month : "long",
          year  : "numeric",
        } );
      },
    },
    {
      id     : "actions",
      header : "Aksi",
      cell   : ( { row } ) => {
        const isSelf = row.original.email === session?.user?.email;
        
        return (
          <div className="flex items-center gap-2">
            <Button
              variant="destructive"
              size="icon"
              className="h-7 w-7"
              onClick={() => handleDelete( row.original._id, row.original.email )}
              title="Cabut Akses"
              disabled={isSelf}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="flex-1 pb-12">
      <Header
        title="Manajemen Admin"
        description="Kelola daftar email yang memiliki akses ke dashboard internal sistem"
      />

      <div className="p-8 space-y-6 max-w-7xl mx-auto">
        <DataTable
          columns={columns}
          data={users}
          searchPlaceholder="Cari email admin..."
          exportFileName="Daftar_Admin_Export"
          renderToolbar={
            <Button onClick={() => setIsAddDialogOpen( true )}>
              <PlusCircle className="h-4 w-4 mr-2" />
              Tambah Admin Baru
            </Button>
          }
        />
      </div>

      <Dialog open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
      >
        <DialogContent className="max-w-md">
          <DialogHeader className="border-b pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary text-primary-foreground">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-base font-bold">
                  Tambah Administrator
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Berikan akses dashboard kepada anggota tim baru.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <form
            onSubmit={handleSubmit( handleAddUser )}
            className="space-y-4 pt-4"
          >
            <div className="space-y-1">
              <label className="text-xs font-medium">
                Alamat Email Google <span className="text-destructive">*</span>
              </label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 inset-0 my-auto h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Contoh: budi@gmail.com"
                  className="pl-9 h-9"
                  {...register( "email" )}
                />
              </div>
              {errors.email && (
                <p className="text-[10px] text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>
            {errorMsg && (
              <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-center gap-3">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsAddDialogOpen( false );
                  reset();
                }}
              >
                Batal
              </Button>
              <Button type="submit"
                disabled={adding}
              >
                {adding ? "Menyimpan..." : "Simpan Admin"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
