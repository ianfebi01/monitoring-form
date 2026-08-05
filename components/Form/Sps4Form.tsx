'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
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
} from 'lucide-react';
import {
  POSKO_OPTIONS,
  SHIFT_OPTIONS,
  REGU_OPTIONS,
  LAPOR_VIA_OPTIONS,
  MATERIAL_LIST,
} from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface MaterialQuantity {
  name: string;
  quantity: number;
}

export default function Sps4Form() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form State
  const [reportDate, setReportDate] = useState(new Date().toISOString().slice(0, 10));
  const [shift, setShift] = useState<'P' | 'S' | 'M'>('P');
  const [reportNumber, setReportNumber] = useState('');
  const [subject, setSubject] = useState('');
  const [address, setAddress] = useState('');
  const [officer1, setOfficer1] = useState('');
  const [officer2, setOfficer2] = useState('');
  const [post, setPost] = useState<string>(POSKO_OPTIONS[0]);
  const [team, setTeam] = useState<string>(REGU_OPTIONS[0]);
  const [reportedVia, setReportedVia] = useState<string>(LAPOR_VIA_OPTIONS[0]);

  // Materials State
  const [materialQuantities, setMaterialQuantities] = useState<Record<string, number>>({});
  const [materialSearch, setMaterialSearch] = useState('');

  // File Attachments State
  const [flyerFiles, setFlyerFiles] = useState<File[]>([]);
  const [ratingFile, setRatingFile] = useState<File | null>(null);
  const [executionFiles, setExecutionFiles] = useState<File[]>([]);

  // Quantity control helpers
  const handleQuantityChange = (name: string, delta: number) => {
    setMaterialQuantities((prev) => {
      const current = prev[name] || 0;
      const next = Math.max(0, current + delta);
      const updated = { ...prev };
      if (next === 0) {
        delete updated[name];
      } else {
        updated[name] = next;
      }
      return updated;
    });
  };

  const handleFileUpload = async (files: File[]) => {
    if (!files.length) return [];
    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));

    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'File upload failed');
    return data.urls as string[];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const selectedMaterials: MaterialQuantity[] = Object.entries(materialQuantities).map(
        ([name, quantity]) => ({ name, quantity })
      );

      if (selectedMaterials.length === 0) {
        throw new Error('Pilih minimal 1 material yang terpakai');
      }

      let flyerUrls: string[] = [];
      let ratingUrl: string | null = null;
      let executionUrls: string[] = [];

      if (flyerFiles.length > 0) {
        flyerUrls = await handleFileUpload(flyerFiles);
      }
      if (ratingFile) {
        const ratingUrls = await handleFileUpload([ratingFile]);
        ratingUrl = ratingUrls[0] || null;
      }
      if (executionFiles.length > 0) {
        executionUrls = await handleFileUpload(executionFiles);
      }

      const payload = {
        report_date: reportDate,
        shift,
        report_number: reportNumber,
        subject,
        address,
        officer_1: officer1,
        officer_2: officer2,
        post,
        team,
        reported_via: reportedVia,
        materials: selectedMaterials,
        safety_flyer_evidences: flyerUrls,
        star_rating_evidence: ratingUrl,
        sps4_execution_evidences: executionUrls,
      };

      const res = await fetch('/api/sps4', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit report');

      setSuccessMsg('Form Implementasi SPS4 berhasil dikirim!');
      setTimeout(() => {
        router.push('/sps4');
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kesalahan saat pengiriman form');
    } finally {
      setLoading(false);
    }
  };

  const filteredMaterials = MATERIAL_LIST.filter((item) =>
    item.toLowerCase().includes(materialSearch.toLowerCase())
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl mx-auto pb-12">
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
              Formulir laporan pelaksanaan SPS4 dan pemakaian material unit. Harap mengisi seluruh pertanyaan bertanda asterisk (<span className="text-destructive font-bold">*</span>).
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
            1. Detail Laporan Utama
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* TANGGAL */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              TANGGAL <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <Input
                type="date"
                required
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="pl-10"
              />
              <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
          </div>

          {/* SHIFT */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              SHIFT <span className="text-destructive">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {SHIFT_OPTIONS.map((s) => (
                <Button
                  type="button"
                  key={s.value}
                  variant={shift === s.value ? 'default' : 'outline'}
                  onClick={() => setShift(s.value as any)}
                  className="w-full text-xs"
                >
                  {s.label}
                </Button>
              ))}
            </div>
          </div>

          {/* NO LAPORAN */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              NO LAPORAN <span className="text-destructive">*</span>
            </label>
            <Input
              type="text"
              required
              placeholder="Masukkan nomor laporan..."
              value={reportNumber}
              onChange={(e) => setReportNumber(e.target.value)}
            />
          </div>

          {/* LAPOR VIA */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              LAPOR VIA <span className="text-destructive">*</span>
            </label>
            <Select value={reportedVia} onValueChange={setReportedVia}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih lapor via..." />
              </SelectTrigger>
              <SelectContent>
                {LAPOR_VIA_OPTIONS.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* PERIHAL */}
          <div className="md:col-span-2 space-y-1">
            <label className="text-xs font-medium">
              PERIHAL <span className="text-destructive">*</span>
            </label>
            <Input
              type="text"
              required
              placeholder="Deskripsi singkat perihal gangguan / pekerjaan..."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          {/* ALAMAT */}
          <div className="md:col-span-2 space-y-1">
            <label className="text-xs font-medium">
              ALAMAT <span className="text-destructive">*</span>
            </label>
            <Textarea
              required
              rows={2}
              placeholder="Alamat lengkap lokasi..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="resize-none"
            />
          </div>

          {/* PETUGAS 1 */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              PETUGAS 1 <span className="text-destructive">*</span>
            </label>
            <Input
              type="text"
              required
              placeholder="Nama Petugas 1..."
              value={officer1}
              onChange={(e) => setOfficer1(e.target.value)}
            />
          </div>

          {/* PETUGAS 2 */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              PETUGAS 2 <span className="text-destructive">*</span>
            </label>
            <Input
              type="text"
              required
              placeholder="Nama Petugas 2..."
              value={officer2}
              onChange={(e) => setOfficer2(e.target.value)}
            />
          </div>

          {/* POSKO */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              POSKO <span className="text-destructive">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {POSKO_OPTIONS.map((p) => (
                <Button
                  type="button"
                  key={p}
                  variant={post === p ? 'default' : 'outline'}
                  onClick={() => setPost(p)}
                  className="w-full text-xs"
                >
                  {p}
                </Button>
              ))}
            </div>
          </div>

          {/* REGU (PENGATUR) */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              REGU (PENGATUR) <span className="text-destructive">*</span>
            </label>
            <Select value={team} onValueChange={setTeam}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih regu..." />
              </SelectTrigger>
              <SelectContent>
                {REGU_OPTIONS.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Section 2: Material Selection */}
      <Card className="shadow-sm">
        <CardHeader className="border-b pb-3 mb-4 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
              <Package className="h-4 w-4 text-muted-foreground" />
              2. Daftar Material Terpakai
            </CardTitle>
            <CardDescription className="text-[11px] mt-0.5">
              Pilih dan tentukan jumlah material yang digunakan pada lokasi pekerjaan.
            </CardDescription>
          </div>
          <div className="text-xs font-mono px-2.5 py-1 rounded-full bg-muted border text-foreground font-semibold">
            {Object.keys(materialQuantities).length} item dipilih
          </div>
        </CardHeader>
        
        <CardContent className="space-y-5">
          {/* Material Search Filter */}
          <div className="relative">
            <Input
              type="text"
              placeholder="Cari jenis material..."
              value={materialSearch}
              onChange={(e) => setMaterialSearch(e.target.value)}
              className="pl-9"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          </div>

          {/* Selected Summary Pills */}
          {Object.keys(materialQuantities).length > 0 && (
            <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-muted/50 border">
              {Object.entries(materialQuantities).map(([name, qty]) => (
                <span
                  key={name}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-primary text-primary-foreground text-xs font-medium"
                >
                  <span>{name}</span>
                  <span className="bg-white/20 px-1.5 py-0.5 rounded text-[10px] font-bold">
                    x{qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(name, -qty)}
                    className="hover:text-destructive-foreground transition-colors ml-1"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Material Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-96 overflow-y-auto pr-1">
            {filteredMaterials.map((mat) => {
              const qty = materialQuantities[mat] || 0;
              return (
                <div
                  key={mat}
                  className={`p-3 rounded-xl border transition-all flex flex-col justify-between ${
                    qty > 0
                      ? 'bg-muted/50 border-primary shadow-xs'
                      : 'bg-card hover:border-primary/50'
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
                        onClick={() => handleQuantityChange(mat, -1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <Button
                        type="button"
                        variant="default"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => handleQuantityChange(mat, 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Section 3: Evidence File Attachments */}
      <Card className="shadow-sm">
        <CardHeader className="border-b pb-3 mb-4">
          <CardTitle className="text-sm font-semibold uppercase tracking-wider flex items-center gap-2">
            <Upload className="h-4 w-4 text-muted-foreground" />
            3. Upload Eviden Bukti Laporan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Eviden Sosialisasi Flyer */}
          <div className="p-4 rounded-xl bg-muted/30 border">
            <label className="block text-xs font-semibold mb-1">
              EVIDEN SOSIALISASI FLYER KESELAMATAN & CCV <span className="text-destructive">*</span>
            </label>
            <p className="text-[11px] text-muted-foreground mb-3">
              Upload maksimum 5 file yang didukung (Gambar/PDF). Maks 10 MB per file.
            </p>
            <Input
              type="file"
              multiple
              accept="image/*,.pdf"
              onChange={(e) => setFlyerFiles(Array.from(e.target.files || []))}
              className="text-xs cursor-pointer h-auto py-2"
            />
            {flyerFiles.length > 0 && (
              <p className="text-[11px] font-mono mt-2">
                {flyerFiles.length} file dipilih: {flyerFiles.map((f) => f.name).join(', ')}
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
              onChange={(e) => setRatingFile(e.target.files?.[0] || null)}
              className="text-xs cursor-pointer h-auto py-2"
            />
            {ratingFile && (
              <p className="text-[11px] font-mono mt-2">
                File dipilih: {ratingFile.name}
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
              onChange={(e) => setExecutionFiles(Array.from(e.target.files || []))}
              className="text-xs cursor-pointer h-auto py-2"
            />
            {executionFiles.length > 0 && (
              <p className="text-[11px] font-mono mt-2">
                {executionFiles.length} file dipilih: {executionFiles.map((f) => f.name).join(', ')}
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
          onClick={() => router.push('/sps4')}
        >
          Batal
        </Button>

        <Button
          type="submit"
          disabled={loading}
        >
          {loading ? 'Mengirim Data...' : 'Kirim Form SPS4'}
        </Button>
      </div>
    </form>
  );
}
