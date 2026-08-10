"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQuery } from "@tanstack/react-query";
import {
  Boxes,
  Calendar as CalendarIcon,
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
} from "lucide-react";
import { POSKO_OPTIONS, MATERIAL_LIST } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { format, parseISO } from "date-fns";
import { id } from "date-fns/locale";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn, sanitizeInput } from "@/lib/utils";

const formSchema = z.object( {
  outageNumber : z
    .string()
    .min( 1, "Nomor gangguan wajib diisi" )
    .max( 17, "Maksimal 17 karakter" ),
  customerId : z
    .string()
    .min( 1, "ID Pelanggan wajib diisi" )
    .max( 16, "Maksimal 16 karakter" ),
  customerName : z
    .string()
    .min( 1, "Nama Pelanggan wajib diisi" )
    .max( 100, "Maksimal 100 karakter" ),
  address : z
    .string()
    .min( 1, "Alamat wajib diisi" )
    .max( 255, "Maksimal 255 karakter" ),
  post     : z.string().min( 1, "Posko wajib dipilih" ),
  officer1 : z
    .string()
    .min( 1, "Petugas 1 wajib diisi" )
    .max( 100, "Maksimal 100 karakter" ),
  officer2 : z
    .string()
    .max( 100, "Maksimal 100 karakter" )
    .optional(),
  usageDate : z.string().min( 1, "Tanggal wajib diisi" ),
  lgNumber  : z
    .string()
    .min( 1, "Nomor LG wajib diisi" )
    .max( 50, "Maksimal 50 karakter" ),
  materialUsed : z.string().min( 1, "Material wajib dipilih" ),
  quantity     : z.preprocess(
    ( val ) =>
      val === "" || val === undefined || val === null ? undefined : Number( val ),
    z
      .number( {
        required_error     : "Jumlah wajib diisi",
        invalid_type_error : "Jumlah harus berupa angka",
      } )
      .int( "Harus berupa bilangan bulat" )
      .min( 0, "Jumlah minimal 0" )
      .max( 9999, "Maksimal 9999" ),
  ),
} ).refine( ( data ) => {
  if ( data.officer2 && data.officer2 !== "none" ) {
    return data.officer1 !== data.officer2;
  }
  
return true;
}, {
  message : "Petugas 2 tidak boleh sama dengan Petugas 1",
  path    : ["officer2"],
} );

type FormValues = z.infer<typeof formSchema>;

export default function MaterialUsageForm() {
  const router = useRouter();
  const [loading, setLoading] = useState( false );
  const [errorMsg, setErrorMsg] = useState( "" );
  const [successMsg, setSuccessMsg] = useState( "" );
  const [isSubmitted, setIsSubmitted] = useState( false );

  const { data: officers = [], isLoading: officersLoading } = useQuery( {
    queryKey : ['officers'],
    queryFn  : async () => {
      const res = await fetch( '/api/officers' );
      if ( !res.ok ) throw new Error( 'Failed to fetch officers' );
      
return await res.json();
    }
  } );

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>( {
    resolver      : zodResolver( formSchema ),
    defaultValues : {
      outageNumber : "",
      customerId   : "",
      customerName : "",
      address      : "",
      post         : POSKO_OPTIONS[0],
      officer1     : "",
      officer2     : "",
      usageDate    : new Date().toISOString().slice( 0, 10 ),
      lgNumber     : "",
      materialUsed : MATERIAL_LIST[0],
      quantity     : 0,
    },
  } );

  const onSubmit = async ( values: FormValues ) => {
    setLoading( true );
    setErrorMsg( "" );
    setSuccessMsg( "" );

    try {
      const payload = {
        outage_number : sanitizeInput( values.outageNumber ),
        address       : sanitizeInput( values.address ),
        post          : sanitizeInput( values.post ),
        officer_1     : sanitizeInput( values.officer1 ),
        officer_2     : values.officer2 && values.officer2 !== "none" ? sanitizeInput( values.officer2 ) : null,
        usage_date    : sanitizeInput( values.usageDate ),
        customer_id   : sanitizeInput( values.customerId ),
        customer_name : sanitizeInput( values.customerName ),
        material_used : sanitizeInput( values.materialUsed ),
        quantity      : values.quantity,
        lg_number     : sanitizeInput( values.lgNumber ),
      };

      const res = await fetch( "/api/material-usage", {
        method  : "POST",
        headers : { "Content-Type" : "application/json" },
        body    : JSON.stringify( payload ),
      } );

      const data = await res.json();
      if ( !res.ok )
        throw new Error( data.error || "Failed to record material usage" );

      setSuccessMsg( "Form Pemakaian Material berhasil disimpan!" );
      setIsSubmitted( true );
    } catch ( err: any ) {
      setErrorMsg( err.message || "Terjadi kesalahan saat menyimpan data" );
    } finally {
      setLoading( false );
    }
  };

  if ( isSubmitted ) {
    return (
      <div className="flex flex-col items-center justify-center space-y-6 max-w-2xl mx-auto mt-12">
        <div className="h-24 w-24 bg-emerald-100 rounded-full flex items-center justify-center">
          <CheckCircle2 className="h-12 w-12 text-emerald-600" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-navy">Berhasil Terkirim!</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            {successMsg || "Form Anda telah berhasil disimpan ke dalam sistem."}
          </p>
        </div>
        <div className="flex gap-4 pt-6">
          <Button
            onClick={() => {
              setIsSubmitted( false );
              setSuccessMsg( "" );
              reset();
            }}
            className="px-8"
          >
            Isi Form Lagi
          </Button>
          <Button variant="outline"
onClick={() => router.push( "/" )}
          >
            Ke Beranda
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit( onSubmit )}
      className="space-y-8 max-w-2xl mx-auto"
    >
      {/* Top Banner Notice */}
      <Card className="border-none shadow-sm bg-card">
        <CardContent className="p-5 flex items-start gap-4">
          <div className="p-2.5 rounded-xl bg-navy text-primary-foreground">
            <Boxes className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-base font-bold uppercase tracking-wide">
              FORM PEMAKAIAN MATERIAL
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Form pemakaian material ini digunakan oleh unit pada saat ada
              pekerjaan penggunaan material. Form ini diisi pada saat di lokasi
              agar rekap material realtime.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Alert Messages */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-center gap-3">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-3">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Form Fields */}
      <Card className="shadow-sm">
        <CardHeader className="border-b pb-3 mb-4">
          <CardTitle className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
            Detail Pemakaian Material
          </CardTitle>
        </CardHeader>

        <CardContent className="grid grid-cols-1 gap-5">
          {/* TANGGAL */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              TANGGAL <span className="text-destructive">*</span>
            </label>
            <Controller
              control={control}
              name="usageDate"
              render={( { field } ) => {
                const dateVal = field.value ? parseISO( field.value ) : undefined;

                return (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant={"outline"}
                        className={cn(
                          "w-full justify-start text-left font-normal h-9 px-3",
                          !field.value && "text-muted-foreground",
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value ? (
                          format( dateVal as Date, "dd MMMM yyyy", {
                            locale : id,
                          } )
                        ) : (
                          <span>Pilih tanggal</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0"
align="start"
                    >
                      <Calendar
                        mode="single"
                        selected={dateVal}
                        onSelect={( date ) =>
                          field.onChange( date ? format( date, "yyyy-MM-dd" ) : "" )
                        }
                        locale={id}
                      />
                    </PopoverContent>
                  </Popover>
                );
              }}
            />
            {errors.usageDate && (
              <p className="text-[10px] text-destructive">
                {errors.usageDate.message}
              </p>
            )}
          </div>

          {/* NOMOR GANGGUAN */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              NOMOR GANGGUAN <span className="text-destructive">*</span>
            </label>
            <Input
              type="text"
              maxLength={17}
              placeholder="Masukkan nomor gangguan..."
              {...register( "outageNumber" )}
            />
            {errors.outageNumber && (
              <p className="text-[10px] text-destructive">
                {errors.outageNumber.message}
              </p>
            )}
          </div>

          {/* ID PELANGGAN */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              ID PELANGGAN <span className="text-destructive">*</span>
            </label>
            <Input
              type="text"
              maxLength={16}
              placeholder="Masukkan ID Pelanggan..."
              {...register( "customerId" )}
            />
            {errors.customerId && (
              <p className="text-[10px] text-destructive">
                {errors.customerId.message}
              </p>
            )}
          </div>

          {/* NAMA PELANGGAN */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              NAMA PELANGGAN <span className="text-destructive">*</span>
            </label>
            <Input
              type="text"
              maxLength={100}
              placeholder="Masukkan Nama Pelanggan..."
              {...register( "customerName" )}
            />
            {errors.customerName && (
              <p className="text-[10px] text-destructive">
                {errors.customerName.message}
              </p>
            )}
          </div>

          {/* ALAMAT */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              ALAMAT <span className="text-destructive">*</span>
            </label>
            <Textarea
              rows={2}
              maxLength={255}
              placeholder="Alamat lokasi..."
              className="resize-none"
              {...register( "address" )}
            />
            {errors.address && (
              <p className="text-[10px] text-destructive">
                {errors.address.message}
              </p>
            )}
          </div>

          {/* POSKO */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              POSKO <span className="text-destructive">*</span>
            </label>
            <Controller
              control={control}
              name="post"
              render={( { field } ) => (
                <Select value={field.value}
onValueChange={field.onChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih posko..." />
                  </SelectTrigger>
                  <SelectContent>
                    {POSKO_OPTIONS.map( ( p ) => (
                      <SelectItem key={p}
value={p}
                      >
                        {p}
                      </SelectItem>
                    ) )}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.post && (
              <p className="text-[10px] text-destructive">
                {errors.post.message}
              </p>
            )}
          </div>

          {/* PETUGAS 1 */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              PETUGAS 1 <span className="text-destructive">*</span>
            </label>
            <Controller
              control={control}
              name="officer1"
              render={( { field } ) => (
                <Select value={field.value}
onValueChange={field.onChange}
disabled={officersLoading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={officersLoading ? "Memuat petugas..." : "Pilih Petugas 1..."} />
                  </SelectTrigger>
                  <SelectContent>
                    {officers.map( ( o: any ) => (
                      <SelectItem key={o._id}
value={o.name}
                      >
                        {o.name}
                      </SelectItem>
                    ) )}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.officer1 && (
              <p className="text-[10px] text-destructive">
                {errors.officer1.message}
              </p>
            )}
          </div>

          {/* PETUGAS 2 */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              PETUGAS 2 <span className="text-muted-foreground font-normal">(Opsional)</span>
            </label>
            <Controller
              control={control}
              name="officer2"
              render={( { field } ) => (
                <Select value={field.value || ""}
onValueChange={field.onChange}
disabled={officersLoading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={officersLoading ? "Memuat petugas..." : "Pilih Petugas 2..."} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none"
className="text-muted-foreground italic"
                    >
                      Tidak ada (Kosongkan)
                    </SelectItem>
                    {officers.map( ( o: any ) => (
                      <SelectItem key={o._id}
value={o.name}
                      >
                        {o.name}
                      </SelectItem>
                    ) )}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.officer2 && (
              <p className="text-[10px] text-destructive">
                {errors.officer2.message}
              </p>
            )}
          </div>

          {/* NO LG */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              NO LG <span className="text-destructive">*</span>
            </label>
            <Input
              type="text"
              maxLength={50}
              placeholder="Nomor LG..."
              {...register( "lgNumber" )}
            />
            {errors.lgNumber && (
              <p className="text-[10px] text-destructive">
                {errors.lgNumber.message}
              </p>
            )}
          </div>

          {/* MATERIAL TERPAKAI */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              MATERIAL TERPAKAI <span className="text-destructive">*</span>
            </label>
            <Controller
              control={control}
              name="materialUsed"
              render={( { field } ) => (
                <Select value={field.value}
onValueChange={field.onChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih material..." />
                  </SelectTrigger>
                  <SelectContent>
                    {MATERIAL_LIST.map( ( mat ) => (
                      <SelectItem key={mat}
value={mat}
                      >
                        {mat}
                      </SelectItem>
                    ) )}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.materialUsed && (
              <p className="text-[10px] text-destructive">
                {errors.materialUsed.message}
              </p>
            )}
          </div>

          {/* JUMLAH MATERIAL */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              JUMLAH MATERIAL <span className="text-destructive">*</span>
            </label>
            <Input
              type="number"
              min={0}
              max={9999}
              {...register( "quantity" )}
              onKeyDown={( e ) => {
                if ( ["e", "E", "+", "-", ".", ","].includes( e.key ) ) {
                  e.preventDefault();
                }
              }}
            />
            {errors.quantity && (
              <p className="text-[10px] text-destructive">
                {errors.quantity.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push( "/material-usage" )}
        >
          Batal
        </Button>

        <Button type="submit"
disabled={loading}
        >
          {loading ? "Menyimpan..." : "Simpan Pemakaian Material"}
        </Button>
      </div>
    </form>
  );
}
