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
              Form pemakaian material ini digunakan oleh unit pada saat ada pekerjaan penggunaan material. Form ini diisi pada saat di lokasi agar rekap material realtime.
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

        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* NOMOR GANGGUAN */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              NOMOR GANGGUAN <span className="text-destructive">*</span>
            </label>
            <Input
              type="text"
              required
              placeholder="Masukkan nomor gangguan..."
              value={outageNumber}
              onChange={(e) => setOutageNumber(e.target.value)}
            />
          </div>

          {/* ID PELANGGAN */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              ID PELANGGAN <span className="text-destructive">*</span>
            </label>
            <Input
              type="text"
              required
              placeholder="Masukkan ID Pelanggan..."
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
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
              placeholder="Alamat lokasi..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="resize-none"
            />
          </div>

          {/* POSKO */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              POSKO <span className="text-destructive">*</span>
            </label>
            <Select value={post} onValueChange={setPost}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih posko..." />
              </SelectTrigger>
              <SelectContent>
                {POSKO_OPTIONS.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* PETUGAS */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              PETUGAS <span className="text-destructive">*</span>
            </label>
            <Input
              type="text"
              required
              placeholder="Nama Petugas..."
              value={officer}
              onChange={(e) => setOfficer(e.target.value)}
            />
          </div>

          {/* TANGGAL */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              TANGGAL <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <Input
                type="date"
                required
                value={usageDate}
                onChange={(e) => setUsageDate(e.target.value)}
                className="pl-10"
              />
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
          </div>

          {/* NO LG */}
          <div className="space-y-1">
            <label className="text-xs font-medium">
              NO LG <span className="text-destructive">*</span>
            </label>
            <Input
              type="text"
              required
              placeholder="Nomor LG..."
              value={lgNumber}
              onChange={(e) => setLgNumber(e.target.value)}
            />
          </div>

          {/* MATERIAL TERPAKAI */}
          <div className="md:col-span-2 space-y-1">
            <label className="text-xs font-medium">
              MATERIAL TERPAKAI <span className="text-destructive">*</span>
            </label>
            <Select value={materialUsed} onValueChange={setMaterialUsed}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih material..." />
              </SelectTrigger>
              <SelectContent>
                {MATERIAL_LIST.map((mat) => (
                  <SelectItem key={mat} value={mat}>
                    {mat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* JUMLAH MATERIAL */}
          <div className="md:col-span-2 space-y-1">
            <label className="text-xs font-medium">
              JUMLAH MATERIAL <span className="text-destructive">*</span>
            </label>
            <Input
              type="number"
              min={1}
              required
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 1)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-4 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/material-usage')}
        >
          Batal
        </Button>

        <Button
          type="submit"
          disabled={loading}
        >
          {loading ? 'Menyimpan...' : 'Simpan Pemakaian Material'}
        </Button>
      </div>
    </form>
  );
}
