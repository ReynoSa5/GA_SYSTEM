"use client";

import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation'; 
import Sidebar from '@/app/components/Sidebar';

interface AssetRecordData {
  name: string;
  sn: string;
  merk: string;
  no_asset: string;
  condition: 'Good' | 'Broke' | 'Maintenance';
  location: string;
  plant: string;
  pic: string;
  departement: string;
  purchase_date: string;
  link: string;
  Status: 'in' | 'out';
}

export default function InputStockPage() {
  const router = useRouter(); 
  const [activeTab, setActiveTab] = useState<'in' | 'out'>('in');
  const [loading, setLoading] = useState<boolean>(false);
  const [isChecking, setIsChecking] = useState<boolean>(true); 
  const [message, setMessage] = useState<{ type: 'success' | 'error' | ''; text: string }>({ type: '', text: '' });
  
  const [isFetchingAsset, setIsFetchingAsset] = useState<boolean>(false);

  const getInitialPlant = () => {
    if (typeof window !== 'undefined') {
      const session = localStorage.getItem('user_session');
      if (session) {
        const parsedSession = JSON.parse(session);
        return parsedSession.plant || 'Plant 1';
      }
    }
    return 'Plant 1';
  };

  const [formData, setFormData] = useState<AssetRecordData>({
    name: '',
    sn: '',
    merk: '',
    no_asset: '',
    condition: 'Good',
    location: '',
    plant: getInitialPlant(),
    pic: 'GA Storage',
    departement: 'HRD / GA',
    purchase_date: new Date().toISOString().split('T')[0],
    link: '',
    Status: 'in'
  });

  // ================= LOGIKA AUTO FETCH PAS SCAN BARCODE =================
  useEffect(() => {
    if (activeTab !== 'out' || !formData.no_asset.trim()) return;

    const delayDebounceFn = setTimeout(async () => {
      setIsFetchingAsset(true);
      setMessage({ type: '', text: '' });

      try {
        const response = await fetch(`/api/assets/${encodeURIComponent(formData.no_asset.trim())}`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Gagal mengambil data aset.');
        }

        setFormData((prev) => ({
          ...prev,
          name: result.name || '',
          merk: result.merk || '',
          sn: result.sn || '',
          condition: result.condition || 'Good'
        }));

      } catch (error: any) {
        setFormData((prev) => ({
          ...prev,
          name: '',
          merk: '',
          sn: '',
          condition: 'Good'
        }));
        setMessage({ type: 'error', text: error.message });
      } finally {
        setIsFetchingAsset(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [formData.no_asset, activeTab]);
  // ======================================================================

  useEffect(() => {
    const hasToken = document.cookie.split('; ').find(row => row.startsWith('token='));
    
    if (!hasToken) {
      router.push('/login');
    } else {
      setIsChecking(false);
      
      const session = localStorage.getItem('user_session');
      if (session) {
        const parsedSession = JSON.parse(session);
        setFormData((prev) => ({
          ...prev,
          plant: parsedSession.plant || 'Plant 1'
        }));
      }
    }
  }, [activeTab]);

  const handleTabChange = (tab: 'in' | 'out') => {
    setActiveTab(tab);
    setMessage({ type: '', text: '' });
    setFormData((prev) => ({
      ...prev,
      Status: tab,
      name: '',
      sn: '',
      merk: '',
      no_asset: '',
      condition: 'Good',
      link: '',
      pic: tab === 'out' ? '' : 'GA Storage',
      departement: tab === 'out' ? '' : 'HRD / GA',
      location: ''
    }));
  };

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

    const endpoint = activeTab === 'in' ? '/api/records/in' : '/api/records/out';
    const httpMethod = 'POST';

    try {
      if (activeTab === 'out' && !formData.name) {
        throw new Error('Gagal: Selesaikan scan No. Aset yang valid terlebih dahulu!');
      }

      const response = await fetch(endpoint, {
        method: httpMethod,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Gagal menyimpan data ke SQL Server.');
      }

      setMessage({
        type: 'success',
        text: result.message || `Data Transaksi Barang ${activeTab.toUpperCase()} berhasil disimpan!`
      });

      setFormData({
        name: '',
        sn: '',
        merk: '',
        no_asset: '',
        condition: 'Good',
        location: '',
        plant: formData.plant,
        pic: activeTab === 'in' ? 'GA Storage' : '',
        departement: activeTab === 'in' ? 'HRD / GA' : '',
        purchase_date: new Date().toISOString().split('T')[0],
        link: '',
        Status: activeTab
      });

    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.message || 'Terjadi gangguan koneksi sistem ke database.'
      });
    } finally { 
      setLoading(false);
    }
  };

  if (isChecking) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 text-center font-sans">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
        <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase max-w-xs block">
          Memverifikasi Enkripsi Sesi Server...
        </span>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 font-sans antialiased">
      <Sidebar />

      {/* md:ml-64 disesuaikan agar pas dengan lebar desktop sidebar Anda, pt-24 memastikan layout aman di mobile screen saat header mobile muncul */}
      <main className="flex-1 md:ml-64 p-3 sm:p-6 pt-24 md:pt-10 transition-all duration-300 w-full overflow-x-hidden">
        <div className="max-w-3xl mx-auto bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">

          {/* Header Dashboard Area */}
          <div className="p-4 sm:p-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg sm:text-xl font-bold tracking-wide">GA System - Goods Receipt</h2>
                <p className="text-blue-100 text-[11px] sm:text-xs mt-1 leading-relaxed">
                  {activeTab === 'in'
                    ? 'Registrasi dan input data barang baru ke dalam master records inventaris.'
                    : 'Pencatatan log mutasi barang keluar dari records inventaris (Baris Baru).'}
                </p>
              </div>

              {/* Toggle Tab Button yang Finger-Friendly di HP */}
              <div className="flex bg-white/10 p-1 rounded-xl border border-white/10 shrink-0 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => handleTabChange('in')}
                  className={`flex-1 sm:flex-none text-center px-5 py-2 sm:py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all cursor-pointer ${activeTab === 'in'
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-blue-100 hover:text-white'
                    }`}
                >
                  📥 IN
                </button>
                <button
                  type="button"
                  onClick={() => handleTabChange('out')}
                  className={`flex-1 sm:flex-none text-center px-5 py-2 sm:py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all cursor-pointer ${activeTab === 'out'
                      ? 'bg-white text-blue-700 shadow-sm'
                      : 'text-blue-100 hover:text-white'
                    }`}
                >
                  📤 OUT
                </button>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-6 md:p-8">
            {message.text && (
              <div className={`p-4 mb-6 rounded-lg text-xs sm:text-sm border font-medium transition-all duration-200 break-words ${message.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">

              {/* SEKSI 1 */}
              <div className="space-y-3">
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block pb-1 border-b border-slate-100">
                  1. Detail Spesifikasi Barang
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">Nama Barang</label>
                    <input
                      type="text"
                      name="name"
                      required={activeTab === 'in'}
                      disabled={activeTab === 'out'}
                      placeholder={activeTab === 'in' ? "Masukan Nama Barang" : isFetchingAsset ? "Mencari data..." : "Otomatis ditarik dari scan No. Aset"}
                      value={formData.name}
                      onChange={handleChange}
                      className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none text-slate-800 transition-all ${activeTab === 'out' ? 'bg-slate-100 cursor-not-allowed border-slate-200 font-medium text-slate-500' : 'bg-slate-50 border-slate-200 focus:border-blue-500 focus:bg-white'
                        }`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">Merk / Brand</label>
                    <input
                      type="text"
                      name="merk"
                      required={activeTab === 'in'}
                      disabled={activeTab === 'out'}
                      placeholder={activeTab === 'in' ? "Masukan Merk" : isFetchingAsset ? "Mencari data..." : "Otomatis ditarik dari scan No. Aset"}
                      value={formData.merk}
                      onChange={handleChange}
                      className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none text-slate-800 transition-all ${activeTab === 'out' ? 'bg-slate-100 cursor-not-allowed border-slate-200 font-medium text-slate-500' : 'bg-slate-50 border-slate-200 focus:border-blue-500 focus:bg-white'
                        }`}
                    />
                  </div>
                </div>
              </div>

              {/* SEKSI 2 */}
              <div className="space-y-3">
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block pb-1 border-b border-slate-100">
                  2. Labeling & Identifikasi (Scan Area)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5 flex flex-wrap items-center gap-1">
                      <span>No. Aset Internal (SCAN DISINI)</span> 
                      {isFetchingAsset && <span className="text-blue-500 text-[10px] lowercase animate-pulse">(loading...)</span>}
                    </label>
                    <input
                      type="text"
                      name="no_asset"
                      required
                      autoFocus
                      inputMode="text"
                      placeholder="Masukan No Aset"
                      value={formData.no_asset}
                      onChange={handleChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 font-mono text-base tracking-wider transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">Serial Number (sn)</label>
                    <input
                      type="text"
                      name="sn"
                      required={activeTab === 'in'}
                      disabled={activeTab === 'out'}
                      placeholder={activeTab === 'in' ? "Masukan SN" : isFetchingAsset ? "Mencari data..." : "Otomatis Terbaca"}
                      value={formData.sn}
                      onChange={handleChange}
                      className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none text-slate-800 transition-all ${activeTab === 'out' ? 'bg-slate-100 cursor-not-allowed border-slate-200 font-medium text-slate-500' : 'bg-slate-50 border-slate-200 focus:border-blue-500 focus:bg-white'
                        }`}
                    />
                  </div>
                </div>
              </div>

              {/* SEKSI 3 */}
              <div className="space-y-3">
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block pb-1 border-b border-slate-100">
                  3. Manajemen Lokasi & Kondisi
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">Kondisi Barang</label>
                    <select
                      name="condition"
                      value={formData.condition}
                      onChange={handleChange}
                      disabled={activeTab === 'out'}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white text-slate-800 cursor-pointer disabled:bg-slate-100 disabled:cursor-not-allowed font-medium disabled:text-slate-500 h-[42px]"
                    >
                      <option value="Good">Good (Bagus)</option>
                      <option value="Broke">Broke (Rusak)</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">
                      {activeTab === 'in' ? 'Detail Lokasi / Rak' : 'Tujuan Pengiriman'}
                    </label>
                    <input
                      type="text"
                      name="location"
                      required
                      placeholder={activeTab === 'in' ? "Masukan Lokasi Rak" : "Contoh: Ruang Meeting Line 3"}
                      value={formData.location}
                      onChange={handleChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">Area / Plant</label>
                    <select
                      name="plant"
                      value={formData.plant}
                      onChange={handleChange}
                      className="w-full bg-slate-100 border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-600 font-medium cursor-not-allowed h-[42px]"
                      disabled
                    >
                      <option value="Plant 1">Plant 1</option>
                      <option value="Plant 2">Plant 2</option>
                      <option value="Office">Head Office</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SEKSI 4 */}
              <div className="space-y-3">
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block pb-1 border-b border-slate-100">
                  4. Penanggung Jawab & Legalitas
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">
                      {activeTab === 'in' ? 'PIC Custodian (Penyimpan)' : 'PIC Pemohon / Pengambil'}
                    </label>
                    <input
                      type="text"
                      name="pic"
                      required
                      placeholder={activeTab === 'in' ? "Nama penanggung jawab gudang" : "Nama karyawan yang mengambil"}
                      value={formData.pic}
                      onChange={handleChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">Departemen Tujuan/Asal</label>
                    <input
                      type="text"
                      name="departement"
                      required
                      placeholder="Contoh: Production / HRD / GA"
                      value={formData.departement}
                      onChange={handleChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">Tanggal Mutasi</label>
                    <input
                      type="date"
                      name="purchase_date"
                      required
                      value={formData.purchase_date}
                      onChange={handleChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all h-[42px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">Link Attachment / Surat Jalan</label>
                    <input
                      type="url"
                      name="link"
                      placeholder="https://drive.google.com/..."
                      value={formData.link}
                      onChange={handleChange}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Bagian Button Aksi */}
              <div className="flex justify-end pt-5 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={loading || isFetchingAsset}
                  className="w-full sm:w-auto px-6 py-3 sm:py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-sm transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm text-center"
                >
                  {loading ? 'Memproses Data...' : `Simpan Log Barang ${activeTab.toUpperCase()}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}