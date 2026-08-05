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
      <div className="rounded-2xl border border-navy/15 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="p-2.5 rounded-xl bg-navy text-white">
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-navy uppercase tracking-wide">
              IMPLEMENTASI SPS4
            </h3>
            <p className="text-xs text-navy-light mt-1">
              Formulir laporan pelaksanaan SPS4 dan pemakaian material unit. Harap mengisi seluruh pertanyaan bertanda asterisk (<span className="text-rose-500 font-bold">*</span>).
            </p>
          </div>
        </div>
      </div>

      {/* Alert Messages */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-500" />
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
      <div className="rounded-2xl border border-navy/10 bg-white p-6 space-y-6 shadow-sm">
        <div className="border-b border-navy/10 pb-3 flex items-center justify-between">
          <h4 className="text-sm font-semibold text-navy uppercase tracking-wider flex items-center gap-2">
            <FileText className="h-4 w-4 text-navy-light" />
            1. Detail Laporan Utama
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* TANGGAL */}
          <div>
            <label className="block text-xs font-medium text-navy mb-1">
              TANGGAL <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="date"
                required
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white-secondary border border-navy/15 rounded-xl text-xs text-navy focus:outline-none focus:border-navy"
              />
              <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-light" />
            </div>
          </div>

          {/* SHIFT */}
          <div>
            <label className="block text-xs font-medium text-navy mb-1">
              SHIFT <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {SHIFT_OPTIONS.map((s) => (
                <button
                  type="button"
                  key={s.value}
                  onClick={() => setShift(s.value as any)}
                  className={`py-2 px-3 rounded-xl border text-xs font-medium transition-all ${
                    shift === s.value
                      ? 'bg-navy border-navy text-white'
                      : 'bg-white-secondary border-navy/15 text-navy hover:bg-white'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* NO LAPORAN */}
          <div>
            <label className="block text-xs font-medium text-navy mb-1">
              NO LAPORAN <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Masukkan nomor laporan..."
              value={reportNumber}
              onChange={(e) => setReportNumber(e.target.value)}
              className="w-full px-4 py-2.5 bg-white-secondary border border-navy/15 rounded-xl text-xs text-navy placeholder:text-navy-light/50 focus:outline-none focus:border-navy"
            />
          </div>

          {/* LAPOR VIA */}
          <div>
            <label className="block text-xs font-medium text-navy mb-1">
              LAPOR VIA <span className="text-rose-500">*</span>
            </label>
            <select
              value={reportedVia}
              onChange={(e) => setReportedVia(e.target.value)}
              className="w-full px-4 py-2.5 bg-white-secondary border border-navy/15 rounded-xl text-xs text-navy focus:outline-none focus:border-navy"
            >
              {LAPOR_VIA_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* PERIHAL */}
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-navy mb-1">
              PERIHAL <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Deskripsi singkat perihal gangguan / pekerjaan..."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-4 py-2.5 bg-white-secondary border border-navy/15 rounded-xl text-xs text-navy placeholder:text-navy-light/50 focus:outline-none focus:border-navy"
            />
          </div>

          {/* ALAMAT */}
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-navy mb-1">
              ALAMAT <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={2}
              placeholder="Alamat lengkap lokasi..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-4 py-2.5 bg-white-secondary border border-navy/15 rounded-xl text-xs text-navy placeholder:text-navy-light/50 focus:outline-none focus:border-navy resize-none"
            />
          </div>

          {/* PETUGAS 1 */}
          <div>
            <label className="block text-xs font-medium text-navy mb-1">
              PETUGAS 1 <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Nama Petugas 1..."
              value={officer1}
              onChange={(e) => setOfficer1(e.target.value)}
              className="w-full px-4 py-2.5 bg-white-secondary border border-navy/15 rounded-xl text-xs text-navy placeholder:text-navy-light/50 focus:outline-none focus:border-navy"
            />
          </div>

          {/* PETUGAS 2 */}
          <div>
            <label className="block text-xs font-medium text-navy mb-1">
              PETUGAS 2 <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Nama Petugas 2..."
              value={officer2}
              onChange={(e) => setOfficer2(e.target.value)}
              className="w-full px-4 py-2.5 bg-white-secondary border border-navy/15 rounded-xl text-xs text-navy placeholder:text-navy-light/50 focus:outline-none focus:border-navy"
            />
          </div>

          {/* POSKO */}
          <div>
            <label className="block text-xs font-medium text-navy mb-1">
              POSKO <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {POSKO_OPTIONS.map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setPost(p)}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all ${
                    post === p
                      ? 'bg-navy-secondary border-navy-secondary text-white'
                      : 'bg-white-secondary border-navy/15 text-navy hover:bg-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* REGU (PENGATUR) */}
          <div>
            <label className="block text-xs font-medium text-navy mb-1">
              REGU (PENGATUR) <span className="text-rose-500">*</span>
            </label>
            <select
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              className="w-full px-4 py-2.5 bg-white-secondary border border-navy/15 rounded-xl text-xs text-navy focus:outline-none focus:border-navy"
            >
              {REGU_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Section 2: Material Selection */}
      <div className="rounded-2xl border border-navy/10 bg-white p-6 space-y-5 shadow-sm">
        <div className="border-b border-navy/10 pb-3 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-semibold text-navy uppercase tracking-wider flex items-center gap-2">
              <Package className="h-4 w-4 text-navy-light" />
              2. Daftar Material Terpakai
            </h4>
            <p className="text-[11px] text-navy-light mt-0.5">
              Pilih dan tentukan jumlah material yang digunakan pada lokasi pekerjaan.
            </p>
          </div>
          <div className="text-xs font-mono px-2.5 py-1 rounded-full bg-white-secondary border border-navy/10 text-navy font-semibold">
            {Object.keys(materialQuantities).length} item dipilih
          </div>
        </div>

        {/* Material Search Filter */}
        <div className="relative">
          <input
            type="text"
            placeholder="Cari jenis material..."
            value={materialSearch}
            onChange={(e) => setMaterialSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white-secondary border border-navy/15 rounded-xl text-xs text-navy placeholder:text-navy-light/50 focus:outline-none focus:border-navy"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-navy-light" />
        </div>

        {/* Selected Summary Pills */}
        {Object.keys(materialQuantities).length > 0 && (
          <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-white-secondary border border-navy/10">
            {Object.entries(materialQuantities).map(([name, qty]) => (
              <span
                key={name}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-navy text-white text-xs font-medium"
              >
                <span>{name}</span>
                <span className="bg-white/20 px-1.5 py-0.5 rounded text-[10px] font-bold text-white">
                  x{qty}
                </span>
                <button
                  type="button"
                  onClick={() => handleQuantityChange(name, -qty)}
                  className="hover:text-rose-300 transition-colors ml-1"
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
                    ? 'bg-white-secondary border-navy shadow-xs'
                    : 'bg-white border-navy/10 hover:border-navy/30'
                }`}
              >
                <span className="text-xs font-medium text-navy leading-tight">
                  {mat}
                </span>

                <div className="flex items-center justify-between mt-3 pt-2 border-t border-navy/10">
                  <span className="text-[10px] text-navy-light font-mono">
                    Qty: <strong className="text-navy">{qty}</strong>
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={qty === 0}
                      onClick={() => handleQuantityChange(mat, -1)}
                      className="h-7 w-7 rounded-lg bg-white-secondary hover:bg-navy/10 disabled:opacity-30 disabled:cursor-not-allowed border border-navy/15 flex items-center justify-center text-navy transition-colors"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(mat, 1)}
                      className="h-7 w-7 rounded-lg bg-navy hover:bg-navy-secondary border border-transparent flex items-center justify-center text-white transition-colors"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 3: Evidence File Attachments */}
      <div className="rounded-2xl border border-navy/10 bg-white p-6 space-y-6 shadow-sm">
        <div className="border-b border-navy/10 pb-3">
          <h4 className="text-sm font-semibold text-navy uppercase tracking-wider flex items-center gap-2">
            <Upload className="h-4 w-4 text-navy-light" />
            3. Upload Eviden Bukti Laporan
          </h4>
        </div>

        <div className="space-y-6">
          {/* Eviden Sosialisasi Flyer */}
          <div className="p-4 rounded-xl bg-white-secondary border border-navy/10">
            <label className="block text-xs font-semibold text-navy mb-1">
              EVIDEN SOSIALISASI FLYER KESELAMATAN & CCV <span className="text-rose-500">*</span>
            </label>
            <p className="text-[11px] text-navy-light mb-3">
              Upload maksimum 5 file yang didukung (Gambar/PDF). Maks 10 MB per file.
            </p>
            <input
              type="file"
              multiple
              accept="image/*,.pdf"
              onChange={(e) => setFlyerFiles(Array.from(e.target.files || []))}
              className="text-xs text-navy file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-navy file:text-white hover:file:bg-navy-secondary cursor-pointer"
            />
            {flyerFiles.length > 0 && (
              <p className="text-[11px] text-navy font-mono mt-2">
                {flyerFiles.length} file dipilih: {flyerFiles.map((f) => f.name).join(', ')}
              </p>
            )}
          </div>

          {/* Eviden Rating Bintang 5 */}
          <div className="p-4 rounded-xl bg-white-secondary border border-navy/10">
            <label className="block text-xs font-semibold text-navy mb-1 flex items-center gap-1.5">
              <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
              EVIDEN RATING BINTANG 5
            </label>
            <p className="text-[11px] text-navy-light mb-3">
              Upload 1 file yang didukung. Maks 10 MB.
            </p>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setRatingFile(e.target.files?.[0] || null)}
              className="text-xs text-navy file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-navy file:text-white hover:file:bg-navy-secondary cursor-pointer"
            />
            {ratingFile && (
              <p className="text-[11px] text-navy font-mono mt-2">
                File dipilih: {ratingFile.name}
              </p>
            )}
          </div>

          {/* Pelaksanaan SPS4 */}
          <div className="p-4 rounded-xl bg-white-secondary border border-navy/10">
            <label className="block text-xs font-semibold text-navy mb-1">
              PELAKSANAAN SPS4 <span className="text-rose-500">*</span>
            </label>
            <p className="text-[11px] text-navy-light mb-3">
              Upload maksimum 10 file yang didukung. Maks 10 MB per file.
            </p>
            <input
              type="file"
              multiple
              accept="image/*,.pdf"
              onChange={(e) => setExecutionFiles(Array.from(e.target.files || []))}
              className="text-xs text-navy file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-navy file:text-white hover:file:bg-navy-secondary cursor-pointer"
            />
            {executionFiles.length > 0 && (
              <p className="text-[11px] text-navy font-mono mt-2">
                {executionFiles.length} file dipilih: {executionFiles.map((f) => f.name).join(', ')}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex items-center justify-end gap-4 pt-4">
        <button
          type="button"
          onClick={() => router.push('/sps4')}
          className="button button-secondary"
        >
          Batal
        </button>

        <button
          type="submit"
          disabled={loading}
          className="button button-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Mengirim Data...' : 'Kirim Form SPS4'}
        </button>
      </div>
    </form>
  );
}
