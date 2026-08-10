"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQuery } from "@tanstack/react-query";
import {
  Calendar as CalendarIcon,
  FileText,
  Upload,
  Plus,
  Minus,
  CheckCircle2,
  AlertCircle,
  Package,
  Star,
  Layers,
  Search,
} from "lucide-react";
import {
  POSKO_OPTIONS,
  SHIFT_OPTIONS,
  REGU_OPTIONS,
  LAPOR_VIA_OPTIONS,
  MATERIAL_LIST,
} from "@/lib/constants";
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

const formSchema = z
  .object( {
    reportDate   : z.string().min( 1, "Tanggal laporan wajib diisi" ),
    shift        : z.enum( ["P", "S", "M"], { required_error : "Shift wajib dipilih" } ),
    reportNumber : z
      .string()
      .min( 1, "Nomor laporan wajib diisi" )
      .max( 50, "Maksimal 50 karakter" ),
    subject : z
      .string()
      .min( 1, "Perihal wajib diisi" )
      .max( 255, "Maksimal 255 karakter" ),
    address : z
      .string()
      .min( 1, "Alamat wajib diisi" )
      .max( 255, "Maksimal 255 karakter" ),
    officer1 : z
      .string()
      .min( 1, "Petugas 1 wajib diisi" )
      .max( 100, "Maksimal 100 karakter" ),
    officer2 : z
      .string()
      .min( 1, "Petugas 2 wajib diisi" )
      .max( 100, "Maksimal 100 karakter" ),
    post        : z.string().min( 1, "Posko wajib dipilih" ),
    team        : z.string().min( 1, "Regu wajib dipilih" ),
    reportedVia : z.string().min( 1, "Lapor via wajib dipilih" ),
    materials   : z
      .record( z.string(), z.number() )
      .refine( ( data ) => Object.keys( data ).length > 0, {
        message : "Pilih minimal 1 material yang terpakai",
      } ),
    flyerFiles : z
      .array( z.any() )
      .min( 1, "Eviden sosialisasi flyer wajib diupload" ),
    ratingFile     : z.any().optional(),
    executionFiles : z.array( z.any() ).min( 1, "Pelaksanaan SPS4 wajib diupload" ),
  } )
  .refine( ( data ) => data.officer1 !== data.officer2, {
    message : "Petugas 2 tidak boleh sama dengan Petugas 1",
    path    : ["officer2"],
  } );

type FormValues = z.infer<typeof formSchema>;

export default function Sps4Form() {
  const router = useRouter();
  const [loading, setLoading] = useState( false );
  const [errorMsg, setErrorMsg] = useState( "" );
  const [successMsg, setSuccessMsg] = useState( "" );
  const [isSubmitted, setIsSubmitted] = useState( false );

  const { data: officers = [], isLoading: officersLoading } = useQuery( {
    queryKey : ["officers"],
    queryFn  : async () => {
      const res = await fetch( "/api/officers" );
      if ( !res.ok ) throw new Error( "Failed to fetch officers" );

      return await res.json();
    },
  } );

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormValues>( {
    resolver      : zodResolver( formSchema ),
    defaultValues : {
      reportDate     : new Date().toISOString().slice( 0, 10 ),
      shift          : "P",
      reportNumber   : "",
      subject        : "",
      address        : "",
      officer1       : "",
      officer2       : "",
      post           : POSKO_OPTIONS[0],
      team           : REGU_OPTIONS[0],
      reportedVia    : LAPOR_VIA_OPTIONS[0],
      materials      : {},
      flyerFiles     : [],
      ratingFile     : null,
      executionFiles : [],
    },
  } );

  const [materialSearch, setMaterialSearch] = useState( "" );

  const materials = watch( "materials" );
  const flyerFiles = watch( "flyerFiles" );
  const ratingFile = watch( "ratingFile" );
  const executionFiles = watch( "executionFiles" );

  // Quantity control helpers
  const handleQuantityChange = ( name: string, delta: number ) => {
    const current = materials[name] || 0;
    const next = Math.max( 0, current + delta );
    const updated = { ...materials };
    if ( next === 0 ) {
      delete updated[name];
    } else {
      updated[name] = next;
    }
    setValue( "materials", updated, { shouldValidate : true } );
  };

  const handleFileUpload = async ( files: File[] ) => {
    if ( !files.length ) return [];

    const fileMetadata = files.map( ( f ) => ( {
      filename    : f.name,
      contentType : f.type || "application/octet-stream",
    } ) );

    const res = await fetch( "/api/upload", {
      method  : "POST",
      headers : { "Content-Type" : "application/json" },
      body    : JSON.stringify( { files : fileMetadata } ),
    } );

    const data = await res.json();
    if ( !res.ok ) throw new Error( data.error || "Failed to get presigned URLs" );

    const uploadPromises = data.files.map(
      async ( fileData: any, index: number ) => {
        const file = files[index];
        const uploadRes = await fetch( fileData.presignedUrl, {
          method  : "PUT",
          headers : {
            "Content-Type" : file.type || "application/octet-stream",
          },
          body : file,
        } );

        if ( !uploadRes.ok ) {
          throw new Error( `Failed to upload ${file.name}` );
        }

        return fileData.publicUrl as string;
      },
    );

    return await Promise.all( uploadPromises );
  };

  const onSubmit = async ( values: FormValues ) => {
    setLoading( true );
    setErrorMsg( "" );
    setSuccessMsg( "" );

    try {
      const selectedMaterials = Object.entries( values.materials ).map(
        ( [name, quantity] ) => ( { name, quantity } ),
      );

      let flyerUrls: string[] = [];
      let ratingUrl: string | null = null;
      let executionUrls: string[] = [];

      if ( values.flyerFiles.length > 0 ) {
        flyerUrls = await handleFileUpload( values.flyerFiles );
      }
      if ( values.ratingFile ) {
        const ratingUrls = await handleFileUpload( [values.ratingFile] );
        ratingUrl = ratingUrls[0] || null;
      }
      if ( values.executionFiles.length > 0 ) {
        executionUrls = await handleFileUpload( values.executionFiles );
      }

      const payload = {
        report_date              : sanitizeInput( values.reportDate ),
        shift                    : sanitizeInput( values.shift ),
        report_number            : sanitizeInput( values.reportNumber ),
        subject                  : sanitizeInput( values.subject ),
        address                  : sanitizeInput( values.address ),
        officer_1                : sanitizeInput( values.officer1 ),
        officer_2                : sanitizeInput( values.officer2 ),
        post                     : sanitizeInput( values.post ),
        team                     : sanitizeInput( values.team ),
        reported_via             : sanitizeInput( values.reportedVia ),
        materials                : selectedMaterials,
        safety_flyer_evidences   : flyerUrls,
        star_rating_evidence     : ratingUrl,
        sps4_execution_evidences : executionUrls,
      };

      const res = await fetch( "/api/sps4", {
        method  : "POST",
        headers : { "Content-Type" : "application/json" },
        body    : JSON.stringify( payload ),
      } );

      const data = await res.json();
      if ( !res.ok ) throw new Error( data.error || "Failed to submit report" );

      setSuccessMsg( "Form Implementasi SPS4 berhasil dikirim!" );
      setIsSubmitted( true );
    } catch ( err: any ) {
      setErrorMsg( err.message || "Terjadi kesalahan saat pengiriman form" );
    } finally {
      setLoading( false );
    }
  };

  const filteredMaterials = MATERIAL_LIST.filter( ( item ) =>
    item.toLowerCase().includes( materialSearch.toLowerCase() ),
  );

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
        <div className="flex gap-4">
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
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-foreground uppercase tracking-wide">
              IMPLEMENTASI SPS4
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Formulir laporan pelaksanaan SPS4 dan pemakaian material unit.
              Harap mengisi seluruh pertanyaan bertanda asterisk (
              <span className="text-destructive font-bold">*</span>).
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

      {/* Section 1: General Information */}
      <Card className="shadow-sm">
        <CardHeader className="border-b pb-3 mb-4">
          <CardTitle className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted-foreground" />
            Detail Laporan Utama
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
              name="reportDate"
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
            {errors.reportDate && (
              <p className="text-[10px] text-destructive">
                {errors.reportDate.message}
              </p>
            )}
          </div>

          {/* SHIFT */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              SHIFT <span className="text-destructive">*</span>
            </label>
            <Controller
              control={control}
              name="shift"
              render={( { field } ) => (
                <div className="grid grid-cols-3 gap-2">
                  {SHIFT_OPTIONS.map( ( s ) => (
                    <Button
                      type="button"
                      key={s.value}
                      variant={field.value === s.value ? "default" : "outline"}
                      onClick={() => field.onChange( s.value )}
                      className="w-full text-xs"
                    >
                      {s.label}
                    </Button>
                  ) )}
                </div>
              )}
            />
            {errors.shift && (
              <p className="text-[10px] text-destructive">
                {errors.shift.message}
              </p>
            )}
          </div>

          {/* NO LAPORAN */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              NO LAPORAN <span className="text-destructive">*</span>
            </label>
            <Input
              type="text"
              maxLength={50}
              placeholder="Masukkan nomor laporan (contoh: SPS-2023-001)"
              {...register( "reportNumber" )}
            />
            {errors.reportNumber && (
              <p className="text-[10px] text-destructive">
                {errors.reportNumber.message}
              </p>
            )}
          </div>

          {/* LAPOR VIA */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              LAPOR VIA <span className="text-destructive">*</span>
            </label>
            <Controller
              control={control}
              name="reportedVia"
              render={( { field } ) => (
                <Select value={field.value}
onValueChange={field.onChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih lapor via..." />
                  </SelectTrigger>
                  <SelectContent>
                    {LAPOR_VIA_OPTIONS.map( ( opt ) => (
                      <SelectItem key={opt}
value={opt}
                      >
                        {opt}
                      </SelectItem>
                    ) )}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.reportedVia && (
              <p className="text-[10px] text-destructive">
                {errors.reportedVia.message}
              </p>
            )}
          </div>

          {/* PERIHAL */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              PERIHAL <span className="text-destructive">*</span>
            </label>
            <Input
              type="text"
              maxLength={255}
              placeholder="Deskripsi singkat perihal gangguan / pekerjaan..."
              {...register( "subject" )}
            />
            {errors.subject && (
              <p className="text-[10px] text-destructive">
                {errors.subject.message}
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
              placeholder="Alamat lengkap lokasi pekerjaan..."
              className="resize-none"
              {...register( "address" )}
            />
            {errors.address && (
              <p className="text-[10px] text-destructive">
                {errors.address.message}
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
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={officersLoading}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        officersLoading
                          ? "Memuat petugas..."
                          : "Pilih Petugas 1..."
                      }
                    />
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
              PETUGAS 2 <span className="text-destructive">*</span>
            </label>
            <Controller
              control={control}
              name="officer2"
              render={( { field } ) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={officersLoading}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        officersLoading
                          ? "Memuat petugas..."
                          : "Pilih Petugas 2..."
                      }
                    />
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
            {errors.officer2 && (
              <p className="text-[10px] text-destructive">
                {errors.officer2.message}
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
                <div className="grid grid-cols-2 gap-3">
                  {POSKO_OPTIONS.map( ( p ) => (
                    <Button
                      type="button"
                      key={p}
                      variant={field.value === p ? "default" : "outline"}
                      onClick={() => field.onChange( p )}
                      className="w-full text-xs"
                    >
                      {p}
                    </Button>
                  ) )}
                </div>
              )}
            />
            {errors.post && (
              <p className="text-[10px] text-destructive">
                {errors.post.message}
              </p>
            )}
          </div>

          {/* REGU (PENGATUR) */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              REGU (PENGATUR) <span className="text-destructive">*</span>
            </label>
            <Controller
              control={control}
              name="team"
              render={( { field } ) => (
                <Select value={field.value}
onValueChange={field.onChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih regu..." />
                  </SelectTrigger>
                  <SelectContent>
                    {REGU_OPTIONS.map( ( r ) => (
                      <SelectItem key={r}
value={r}
                      >
                        {r}
                      </SelectItem>
                    ) )}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.team && (
              <p className="text-[10px] text-destructive">
                {errors.team.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Section 2: Material Selection */}
      <Card className="shadow-sm">
        <CardHeader className="border-b pb-3 mb-4 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
              <Package className="h-4 w-4 text-muted-foreground" />
              Daftar Material Terpakai
            </CardTitle>
            <CardDescription className="text-[11px] mt-0.5">
              Pilih dan tentukan jumlah material yang digunakan pada lokasi
              pekerjaan.
            </CardDescription>
          </div>
          <div className="text-xs font-mono px-2.5 py-1 rounded-full bg-muted border text-foreground font-semibold">
            {Object.keys( materials ).length} item dipilih
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Error Message for Materials */}
          {errors.materials && (
            <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{( errors.materials as any ).message}</span>
            </div>
          )}

          {/* Material Search Filter */}
          <div className="relative">
            <Input
              type="text"
              placeholder="Cari jenis material..."
              value={materialSearch}
              onChange={( e ) => setMaterialSearch( e.target.value )}
              className="pl-9"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
          </div>

          {/* Selected Summary Pills */}
          {Object.keys( materials ).length > 0 && (
            <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-muted/50 border">
              {Object.entries( materials ).map( ( [name, qty] ) => (
                <span
                  key={name}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-primary text-primary-foreground text-xs font-medium"
                >
                  <span>{name}</span>
                  <span className="bg-white/20 px-1.5 py-0.5 rounded text-[10px] font-bold">
                    x{qty as number}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuantityChange( name, -( qty as number ) )}
                    className="hover:text-destructive-foreground transition-colors ml-1"
                  >
                    &times;
                  </button>
                </span>
              ) )}
            </div>
          )}

          {/* Material Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
            {filteredMaterials.map( ( mat ) => {
              const qty = ( materials[mat] as number ) || 0;

              return (
                <div
                  key={mat}
                  className={`p-3 rounded-xl border transition-all flex flex-col justify-between ${
                    qty > 0
                      ? "bg-muted/50 border-primary shadow-xs"
                      : "bg-card hover:border-primary/50"
                  }`}
                >
                  <span className="text-xs font-medium leading-tight">
                    {mat}
                  </span>

                  <div className="flex items-center justify-between mt-3 pt-2 border-t">
                    <span className="text-[10px] text-muted-foreground font-mono">
                      Qty: <strong className="text-foreground">{qty}</strong>
                    </span>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        disabled={qty === 0}
                        onClick={() => handleQuantityChange( mat, -1 )}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <Button
                        type="button"
                        variant="default"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => handleQuantityChange( mat, 1 )}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            } )}
          </div>
        </CardContent>
      </Card>

      {/* Section 3: Evidence File Attachments */}
      <Card className="shadow-sm">
        <CardHeader className="border-b pb-3 mb-4">
          <CardTitle className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
            <Upload className="h-4 w-4 text-muted-foreground" />
            Upload Eviden Bukti Laporan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Eviden Sosialisasi Flyer */}
          <div className="p-4 rounded-xl bg-muted/30 border">
            <label className="block text-xs font-semibold mb-1">
              EVIDEN SOSIALISASI FLYER KESELAMATAN & CCV{" "}
              <span className="text-destructive">*</span>
            </label>
            <p className="text-[11px] text-muted-foreground mb-3">
              Upload maksimum 5 file yang didukung (Gambar/PDF). Maks 10 MB per
              file.
            </p>
            <Input
              type="file"
              multiple
              accept="image/*,.pdf"
              onChange={( e ) => {
                setValue( "flyerFiles", Array.from( e.target.files || [] ), {
                  shouldValidate : true,
                } );
              }}
              className="text-xs cursor-pointer h-auto py-2"
            />
            {errors.flyerFiles && (
              <p className="text-[10px] text-destructive mt-2">
                {errors.flyerFiles.message}
              </p>
            )}
            {flyerFiles.length > 0 && !errors.flyerFiles && (
              <p className="text-[11px] font-mono mt-2">
                {flyerFiles.length} file dipilih:{" "}
                {flyerFiles.map( ( f: any ) => f.name ).join( ", " )}
              </p>
            )}
          </div>

          {/* Eviden Rating Bintang 5 */}
          <div className="p-4 rounded-xl bg-muted/30 border">
            <label className="block text-xs font-semibold mb-1 flex items-center gap-1.5">
              <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
              EVIDEN RATING BINTANG 5
            </label>
            <p className="text-[11px] text-muted-foreground mb-3">
              Upload 1 file yang didukung. Maks 10 MB.
            </p>
            <Input
              type="file"
              accept="image/*,.pdf"
              onChange={( e ) => {
                setValue( "ratingFile", e.target.files?.[0] || null, {
                  shouldValidate : true,
                } );
              }}
              className="text-xs cursor-pointer h-auto py-2"
            />
            {ratingFile && (
              <p className="text-[11px] font-mono mt-2">
                File dipilih: {( ratingFile as File ).name}
              </p>
            )}
          </div>

          {/* Pelaksanaan SPS4 */}
          <div className="p-4 rounded-xl bg-muted/30 border">
            <label className="block text-xs font-semibold mb-1">
              PELAKSANAAN SPS4 <span className="text-destructive">*</span>
            </label>
            <p className="text-[11px] text-muted-foreground mb-3">
              Upload maksimum 10 file yang didukung. Maks 10 MB per file.
            </p>
            <Input
              type="file"
              multiple
              accept="image/*,.pdf"
              onChange={( e ) => {
                setValue( "executionFiles", Array.from( e.target.files || [] ), {
                  shouldValidate : true,
                } );
              }}
              className="text-xs cursor-pointer h-auto py-2"
            />
            {errors.executionFiles && (
              <p className="text-[10px] text-destructive mt-2">
                {errors.executionFiles.message}
              </p>
            )}
            {executionFiles.length > 0 && !errors.executionFiles && (
              <p className="text-[11px] font-mono mt-2">
                {executionFiles.length} file dipilih:{" "}
                {executionFiles.map( ( f: any ) => f.name ).join( ", " )}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Submit Button */}
      <div className="flex items-center justify-end gap-4 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push( "/sps4" )}
        >
          Batal
        </Button>

        <Button type="submit"
disabled={loading}
        >
          {loading ? "Mengirim Data..." : "Kirim Form SPS4"}
        </Button>
      </div>
    </form>
  );
}
