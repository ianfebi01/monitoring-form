'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Boxes,
  Calendar,
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
} from 'lucide-react';
import { POSKO_OPTIONS, MATERIAL_LIST } from '@/lib/constants';

export default function MaterialUsageForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form state
  const [outageNumber, setOutageNumber] = useState('');
  const [address, setAddress] = useState('');
  const [post, setPost] = useState<string>(POSKO_OPTIONS[0]);
  const [officer, setOfficer] = useState('');
  const [usageDate, setUsageDate] = useState(new Date().toISOString().slice(0, 10));
  const [customerId, setCustomerId] = useState('');
  const [materialUsed, setMaterialUsed] = useState<string>(MATERIAL_LIST[0]);
  const [quantity, setQuantity] = useState(1);
  const [lgNumber, setLgNumber] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const payload = {
        outage_number: outageNumber,
        address,
        post,
        officer,
        usage_date: usageDate,
        customer_id: customerId,
        material_used: materialUsed,
        quantity,
        lg_number: lgNumber,
      };

      const res = await fetch('/api/material-usage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to record material usage');

      setSuccessMsg('Form Pemakaian Material berhasil disimpan!');
      setTimeout(() => {
        router.push('/material-usage');
      }, 1200);
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kesalahan saat menyimpan data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-3xl mx-auto pb-12">
      {/* Top Banner Notice */}
      <div className="rounded-2xl border border-navy/15 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="p-2.5 rounded-xl bg-navy text-white">
            <Boxes className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-navy uppercase tracking-wide">
              FORM PEMAKAIAN MATERIAL
            </h3>
            <p className="text-xs text-navy-light mt-1">
              Form pemakaian material ini digunakan oleh unit pada saat ada pekerjaan penggunaan material. Form ini diisi pada saat di lokasi agar rekap material realtime.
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

      {/* Main Form Fields */}
      <div className="rounded-2xl border border-navy/10 bg-white p-6 space-y-5 shadow-sm">
        <div className="border-b border-navy/10 pb-3">
          <h4 className="text-sm font-semibold text-navy uppercase tracking-wider flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-navy-light" />
            Detail Pemakaian Material
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* NOMOR GANGGUAN */}
          <div>
            <label className="block text-xs font-medium text-navy mb-1">
              NOMOR GANGGUAN <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Masukkan nomor gangguan..."
              value={outageNumber}
              onChange={(e) => setOutageNumber(e.target.value)}
              className="w-full px-4 py-2.5 bg-white-secondary border border-navy/15 rounded-xl text-xs text-navy placeholder:text-navy-light/50 focus:outline-none focus:border-navy"
            />
          </div>

          {/* ID PELANGGAN */}
          <div>
            <label className="block text-xs font-medium text-navy mb-1">
              ID PELANGGAN <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Masukkan ID Pelanggan..."
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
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
              placeholder="Alamat lokasi..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-4 py-2.5 bg-white-secondary border border-navy/15 rounded-xl text-xs text-navy placeholder:text-navy-light/50 focus:outline-none focus:border-navy resize-none"
            />
          </div>

          {/* POSKO */}
          <div>
            <label className="block text-xs font-medium text-navy mb-1">
              POSKO <span className="text-rose-500">*</span>
            </label>
            <select
              value={post}
              onChange={(e) => setPost(e.target.value)}
              className="w-full px-4 py-2.5 bg-white-secondary border border-navy/15 rounded-xl text-xs text-navy focus:outline-none focus:border-navy"
            >
              {POSKO_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {/* PETUGAS */}
          <div>
            <label className="block text-xs font-medium text-navy mb-1">
              PETUGAS <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Nama Petugas..."
              value={officer}
              onChange={(e) => setOfficer(e.target.value)}
              className="w-full px-4 py-2.5 bg-white-secondary border border-navy/15 rounded-xl text-xs text-navy placeholder:text-navy-light/50 focus:outline-none focus:border-navy"
            />
          </div>

          {/* TANGGAL */}
          <div>
            <label className="block text-xs font-medium text-navy mb-1">
              TANGGAL <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="date"
                required
                value={usageDate}
                onChange={(e) => setUsageDate(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white-secondary border border-navy/15 rounded-xl text-xs text-navy focus:outline-none focus:border-navy"
              />
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-light" />
            </div>
          </div>

          {/* NO LG */}
          <div>
            <label className="block text-xs font-medium text-navy mb-1">
              NO LG <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Nomor LG..."
              value={lgNumber}
              onChange={(e) => setLgNumber(e.target.value)}
              className="w-full px-4 py-2.5 bg-white-secondary border border-navy/15 rounded-xl text-xs text-navy placeholder:text-navy-light/50 focus:outline-none focus:border-navy"
            />
          </div>

          {/* MATERIAL TERPAKAI */}
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-navy mb-1">
              MATERIAL TERPAKAI <span className="text-rose-500">*</span>
            </label>
            <select
              value={materialUsed}
              onChange={(e) => setMaterialUsed(e.target.value)}
              className="w-full px-4 py-2.5 bg-white-secondary border border-navy/15 rounded-xl text-xs text-navy focus:outline-none focus:border-navy"
            >
              {MATERIAL_LIST.map((mat) => (
                <option key={mat} value={mat}>
                  {mat}
                </option>
              ))}
            </select>
          </div>

          {/* JUMLAH MATERIAL */}
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-navy mb-1">
              JUMLAH MATERIAL <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min={1}
              required
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 1)}
              className="w-full px-4 py-2.5 bg-white-secondary border border-navy/15 rounded-xl text-xs text-navy focus:outline-none focus:border-navy"
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-4 pt-4">
        <button
          type="button"
          onClick={() => router.push('/material-usage')}
          className="button button-secondary"
        >
          Batal
        </button>

        <button
          type="submit"
          disabled={loading}
          className="button button-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Menyimpan...' : 'Simpan Pemakaian Material'}
        </button>
      </div>
    </form>
  );
}
