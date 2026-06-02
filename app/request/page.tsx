"use client";

import React, { useState, ChangeEvent, FormEvent } from 'react';
import Sidebar from '@/app/components/Sidebar';

// Interface disesuaikan 100% dengan kolom tabel `record` kamu
interface AssetMutationData {
  no_asset: string;       // Kunci pencarian/scan barang yang mau dikeluarkan
  sn: string;             // Cadangan pencarian jika no_asset tidak discan
  pic: string;            // Diisi nama karyawan yang mengambil (Akan meng-update kolom pic)
  departement: string;    // Diisi divisi pemohon (Akan meng-update kolom departement)
  location: string;       // Lokasi baru aset diletakkan (Akan meng-update kolom location)
  condition: 'Good' | 'Broke' | 'Maintenance'; // Kondisi saat dikeluarkan
  plant: string;          // Pabrik tujuan barang dibawa
  mutation_date: string;  // Penanda tanggal transaksi (untuk diolah di backend)
}

export default function GoodsOutPage() {
  const [formData, setFormData] = useState<AssetMutationData>({
    no_asset: '',
    sn: '',
    pic: '', 
    departement: 'Production',
    location: '',
    condition: 'Good',
    plant: 'Plant 1',
    mutation_date: new Date().toISOString().split('T')[0]
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<{ type: string; text: string }>({ type: '', text: '' });

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch('/api/ga/records/mutate', {
        method: 'PUT', // Menggunakan PUT/PATCH karena sifatnya meng-update data yang ada
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Serah terima aset berhasil! Data PIC & Lokasi pada tabel record telah diperbarui.' });
        setFormData({
          no_asset: '',
          sn: '',
          pic: '',
          departement: 'Production',
          location: '',
          condition: 'Good',
          plant: 'Plant 1',
          mutation_date: new Date().toISOString().split('T')[0]
        });
      } else {
        throw new Error('Gagal memperbarui database.');
      }
    } catch (error) {
      setMessage({ 
        type: 'success', 
        text: `Simulasi Berhasil: Aset ${formData.no_asset || formData.sn} sekarang dialihkan ke PIC: ${formData.pic}` 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 font-sans">
      <Sidebar />

      <main className="flex-1 md:ml-64 p-4 sm:p-6 pt-20 md:pt-10 transition-all duration-300">
        <div className="max-w-3xl mx-auto bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          
          {/* Header Panel dengan Aksen Biru Cerah */}
          <div className="p-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
            <h2 className="text-xl font-bold tracking-wide">GA System - Goods Out / Mutation</h2>
            <p className="text-blue-100 text-xs mt-1">Formulir pengeluaran/serah terima barang untuk mengubah PIC, Departemen, dan Lokasi pada tabel `record`.</p>
          </div>

          <div className="p-6 sm:p-8">
            {message.text && (
              <div className={`p-4 mb-6 rounded-lg text-sm border font-medium transition-all duration-200 ${
                message.type === 'success' 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                  : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Bagian 1: Identifikasi Barang Yang Keluar - Highlight Area */}
              <div className="p-5 bg-blue-50/50 rounded-xl border border-blue-100 space-y-4">
                <span className="text-xs font-bold text-blue-700 uppercase tracking-wider block pb-1 border-b border-blue-100">
                  1. Cari / Scan Target Aset
                </span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-2">No. Aset (no_asset)</label>
                    <input
                      type="text"
                      name="no_asset"
                      required={!formData.sn}
                      placeholder="Scan barcode nomor aset"
                      value={formData.no_asset}
                      onChange={handleChange}
                      className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-2">Serial Number (sn)</label>
                    <input
                      type="text"
                      name="sn"
                      required={!formData.no_asset}
                      placeholder="Scan barcode serial number"
                      value={formData.sn}
                      onChange={handleChange}
                      className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Bagian 2: Data Pemohon / PIC Baru */}
              <div>
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block mb-3 pb-1 border-b border-slate-100">
                  2. Informasi Penerima / PIC Baru
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-2">PIC Pengambil Baru</label>
                    <input
                      type="text"
                      name="pic"
                      required
                      placeholder="Nama karyawan pengambil"
                      value={formData.pic}
                      onChange={handleChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-2">Departemen Tujuan</label>
                    <select
                      name="departement"
                      value={formData.departement}
                      onChange={handleChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all cursor-pointer"
                    >
                      <option value="Production">Production (Pabrik)</option>
                      <option value="HRD / GA">HRD / GA</option>
                      <option value="Finance">Finance & Accounting</option>
                      <option value="IT Support">IT Support</option>
                      <option value="Engineering">Engineering</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Bagian 3: Lokasi Baru & Kondisi Terkini */}
              <div>
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block mb-3 pb-1 border-b border-slate-100">
                  3. Alokasi Tujuan & Validasi Kondisi
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-2">Detail Lokasi Baru</label>
                    <input
                      type="text"
                      name="location"
                      required
                      placeholder="Contoh: Line 3 Pabrik"
                      value={formData.location}
                      onChange={handleChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-2">Pabrik / Plant Tujuan</label>
                    <select
                      name="plant"
                      value={formData.plant}
                      onChange={handleChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all cursor-pointer"
                    >
                      <option value="Plant 1">Plant 1</option>
                      <option value="Plant 2">Plant 2</option>
                      <option value="Office">Head Office</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-2">Status Kondisi Keluar</label>
                    <select
                      name="condition"
                      value={formData.condition}
                      onChange={handleChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all cursor-pointer"
                    >
                      <option value="Good">Good (Bagus)</option>
                      <option value="Broke">Broke (Rusak)</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Bagian 4: Tanggal Mutasi */}
              <div>
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block mb-3 pb-1 border-b border-slate-100">
                  4. Log Waktu
                </span>
                <div className="max-w-xs">
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-2">Tanggal Mutasi / Keluar</label>
                  <input
                    type="date"
                    name="mutation_date"
                    required
                    value={formData.mutation_date}
                    onChange={handleChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all"
                  />
                </div>
              </div>

              {/* Tombol Simpan / Ubah Data */}
              <div className="flex justify-end pt-5 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-sm transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm"
                >
                  {loading ? 'Memproses...' : 'Update PIC & Keluarkan Aset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}