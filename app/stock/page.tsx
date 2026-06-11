"use client";

import React, { useState, useEffect } from 'react';
import Sidebar from '@/app/components/Sidebar';

interface AssetItem {
  no_asset: string;
  name: string;
  merk: string;
  sn: string;
  condition: string;
  location: string;
  Status: 'in' | 'out';
  pic: string;
  departement: string;
  plant: string;
}

interface Summary {
  totalAssets: number;
  totalIn: number;
  totalOut: number;
}

export default function StockTrackingPage() {
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [summary, setSummary] = useState<Summary>({ totalAssets: 0, totalIn: 0, totalOut: 0 });
  const [loading, setLoading] = useState<boolean>(true);

  // PAGINATION STATE
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10; 

  // State Filter 6 Kriteria
  const [filters, setFilters] = useState({
    location: '',
    merk: '',
    condition: '',
    no_asset: '',
    name: '',
    sn: ''
  });

  const fetchStockData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/records/stats');
      if (res.ok) {
        const data = await res.json();
        setAssets(data.assetList || []);
        setSummary(data.summary || { totalAssets: 0, totalIn: 0, totalOut: 0 });
      }
    } catch (err) {
      console.error('Gagal memuat data tracking:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStockData();
  }, []);

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
    setCurrentPage(1); 
  };

  // Logika Multi-Filtering (Case Insensitive)
  const filteredAssets = assets.filter(asset => {
    return (
      (asset.location?.toLowerCase() || '').includes(filters.location.toLowerCase()) &&
      (asset.merk?.toLowerCase() || '').includes(filters.merk.toLowerCase()) &&
      (filters.condition === '' || asset.condition === filters.condition) &&
      (asset.no_asset?.toLowerCase() || '').includes(filters.no_asset.toLowerCase()) &&
      (asset.name?.toLowerCase() || '').includes(filters.name.toLowerCase()) &&
      (asset.sn?.toLowerCase() || '').includes(filters.sn.toLowerCase())
    );
  });

  // LOGIKA PAGINATION
  const totalPages = Math.ceil(filteredAssets.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentAssets = filteredAssets.slice(indexOfFirstItem, indexOfLastItem);

  return (
    // overflow-x-hidden di paling luar biar aman dari scroll horizontal liar di mobile
    <div className="flex min-h-screen bg-slate-50 text-slate-800 font-sans select-none overflow-x-hidden">
      <Sidebar />

      {/* Area Utama Konten */}
      {/* 🛠️ FIX 1: Ditambahkan `w-full min-w-0` agar flexbox gak memaksakan lebar desktop di HP */}
      {/* 🛠️ FIX 2: Mengubah pt-20 ke pt-18 agar jarak konten dari top bar mobile pas & proporsional */}
      <main className="flex-1 w-full min-w-0 md:ml-64 p-3 sm:p-6 pt-18 md:pt-6 transition-all duration-300">
        <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
          
          {/* CONTAINER 1: HEADER & BANNER SUMMARY */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 sm:p-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold tracking-wide">GA System - Stock Tracking</h2>
                  <p className="text-blue-100 text-[11px] sm:text-xs mt-1">
                    Pencarian spesifik status, lokasi, dan penanggung jawab aset internal secara real-time.
                  </p>
                </div>
                <button 
                  onClick={fetchStockData}
                  className="w-full sm:w-auto px-4 py-2 bg-white/10 hover:bg-white/20 active:bg-white/30 text-white border border-white/20 rounded-lg text-xs font-bold tracking-wide transition-all cursor-pointer shadow-xs text-center flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <span>🔄</span> Refresh Data
                </button>
              </div>
            </div>

            {/* Banner Angka Ringkasan Stok */}
            <div className="p-4 px-4 sm:px-6 border-b border-slate-200 bg-slate-50/50 grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-2 sm:gap-6 text-[10px] sm:text-xs font-semibold text-slate-500 text-center sm:text-left">
              <div>
                <span className="block sm:inline text-slate-400 sm:text-slate-500">TOTAL ASET</span> 
                <span className="font-mono text-xs sm:text-sm font-bold text-slate-900 sm:ml-1 block sm:inline">{loading ? '...' : summary.totalAssets}</span>
              </div>
              <div className="hidden sm:block text-slate-300">|</div>
              <div>
                <span className="block sm:inline text-slate-400 sm:text-slate-500">READY (IN)</span> 
                <span className="font-mono text-xs sm:text-sm font-bold text-emerald-600 sm:ml-1 block sm:inline">{loading ? '...' : summary.totalIn}</span>
              </div>
              <div className="hidden sm:block text-slate-300">|</div>
              <div>
                <span className="block sm:inline text-slate-400 sm:text-slate-500">DIPAKAI (OUT)</span> 
                <span className="font-mono text-xs sm:text-sm font-bold text-amber-600 sm:ml-1 block sm:inline">{loading ? '...' : summary.totalOut}</span>
              </div>
            </div>

            {/* PANEL INPUT FILTER 6 KOLOM */}
            <div className="p-4 sm:p-5 bg-white">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block mb-3">
                🔍 Filter & Pencarian Multikolom
              </span>
              {/* 🛠️ FIX 3: Grid diubah dari grid-cols-2 ke grid-cols-1 pada HP super kecil agar tidak penyok */}
              <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 sm:gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Nama Barang</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Cari nama..."
                    value={filters.name}
                    onChange={handleFilterChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Merk / Brand</label>
                  <input
                    type="text"
                    name="merk"
                    placeholder="Cari merk..."
                    value={filters.merk}
                    onChange={handleFilterChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">No. Asset</label>
                  <input
                    type="text"
                    name="no_asset"
                    placeholder="GA-xxxx"
                    value={filters.no_asset}
                    onChange={handleFilterChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-mono focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Serial Number</label>
                  <input
                    type="text"
                    name="sn"
                    placeholder="Cari SN..."
                    value={filters.sn}
                    onChange={handleFilterChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Lokasi / Rak</label>
                  <input
                    type="text"
                    name="location"
                    placeholder="Cari lokasi..."
                    value={filters.location}
                    onChange={handleFilterChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Kondisi</label>
                  <select
                    name="condition"
                    value={filters.condition}
                    onChange={handleFilterChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white cursor-pointer transition-all"
                  >
                    <option value="">Semua</option>
                    <option value="Good">Good</option>
                    <option value="Broke">Broke</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* CONTAINER 2: KONTEN DATA UTAMA */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            
            {/* 💻 VERSI DESKTOP: Tabel Tradisional (Hanya aktif di Layar Lebar >= sm) */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-[11px] uppercase font-bold tracking-wider border-b border-slate-200">
                    <th className="p-3 pl-6">No. Asset</th>
                    <th className="p-3">Nama Barang</th>
                    <th className="p-3">Merk</th>
                    <th className="p-3">S/N</th>
                    <th className="p-3 text-center">Kondisi</th>
                    <th className="p-3">Lokasi / Posisi</th>
                    <th className="p-3 text-center">Status</th>
                    <th className="p-3 pr-6">PIC Pengguna</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="p-10 text-center text-slate-400 font-medium">
                        Memuat data detail logistik...
                      </td>
                    </tr>
                  ) : currentAssets.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-10 text-center text-slate-400 font-medium">
                        Tidak ada unit asset yang cocok dengan kombinasi filter di atas.
                      </td>
                    </tr>
                  ) : (
                    currentAssets.map((asset, index) => (
                      <tr key={index} className="hover:bg-slate-50/60 transition-colors">
                        <td className="p-3 pl-6 font-mono font-bold text-blue-600">{asset.no_asset}</td>
                        <td className="p-3 font-semibold text-slate-900">{asset.name}</td>
                        <td className="p-3 text-slate-500 font-medium">{asset.merk || '-'}</td>
                        <td className="p-3 font-mono text-slate-500">{asset.sn || '-'}</td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            asset.condition === 'Good' ? 'bg-green-50 text-green-700 border border-green-200' :
                            asset.condition === 'Broke' ? 'bg-red-50 text-red-700 border border-red-200' :
                            'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}>
                            {asset.condition}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600">
                          <span className="font-medium">{asset.location}</span>
                          <span className="text-[10px] block text-slate-400">{asset.plant}</span>
                        </td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 rounded-sm font-extrabold text-[10px] uppercase tracking-wide ${
                            asset.Status === 'in' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {asset.Status === 'in' ? '📥 IN' : '📤 OUT'}
                          </span>
                        </td>
                        <td className="p-3 pr-6 text-slate-700 font-medium">
                          {asset.Status === 'out' ? (
                            <div>
                              <p className="font-bold">{asset.pic}</p>
                              <p className="text-[10px] text-slate-400">{asset.departement}</p>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">Di Gudang (GA)</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* 📱 VERSI MOBILE: Berubah Menjadi List Card Elegan (Hanya Muncul di Layar HP < sm) */}
            <div className="block sm:hidden divide-y divide-slate-100 bg-white">
              {loading ? (
                <div className="p-8 text-center text-slate-400 text-xs font-medium">
                  Memuat data detail logistik...
                </div>
              ) : currentAssets.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs font-medium">
                  Tidak ada unit asset yang cocok dengan kombinasi filter di atas.
                </div>
              ) : (
                currentAssets.map((asset, index) => (
                  <div key={index} className="p-4 space-y-3 active:bg-slate-50 transition-colors">
                    
                    {/* Baris 1: No Asset & Status Badge */}
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-sm text-blue-600">{asset.no_asset}</span>
                      <div className="flex gap-1.5 items-center">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          asset.condition === 'Good' ? 'bg-green-50 text-green-700 border border-green-200' :
                          asset.condition === 'Broke' ? 'bg-red-50 text-red-700 border border-red-200' :
                          'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {asset.condition}
                        </span>
                        <span className={`px-2 py-0.5 rounded-xs font-black text-[9px] ${
                          asset.Status === 'in' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {asset.Status === 'in' ? '📥 IN' : '📤 OUT'}
                        </span>
                      </div>
                    </div>

                    {/* Baris 2: Nama Barang Utama */}
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{asset.name}</h4>
                      <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                        Brand: {asset.merk || '-'} &bull; S/N: {asset.sn || '-'}
                      </p>
                    </div>

                    {/* Baris 3: Lokasi Fisik & PIC Pengguna */}
                    <div className="bg-slate-50 rounded-lg p-2.5 grid grid-cols-2 gap-2 text-[11px] border border-slate-100">
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase font-bold">Lokasi / Rak</span>
                        <span className="font-semibold text-slate-700 block truncate">{asset.location}</span>
                        <span className="text-[9px] block text-slate-400 font-medium truncate">{asset.plant}</span>
                      </div>
                      <div className="border-l border-slate-200 pl-2.5 min-w-0">
                        <span className="text-slate-400 block text-[9px] uppercase font-bold">PIC Pengguna</span>
                        {asset.Status === 'out' ? (
                          <div className="min-w-0">
                            <span className="font-bold text-slate-800 block truncate">{asset.pic}</span>
                            <span className="text-[9px] block text-slate-400 leading-none mt-0.5 truncate">{asset.departement}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Di Gudang (GA)</span>
                        )}
                      </div>
                    </div>

                  </div>
                ))
              )}
            </div>

            {/* BAR UI PAGINATION */}
            {!loading && filteredAssets.length > 0 && (
              <div className="p-4 px-4 sm:px-6 bg-slate-50/50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-slate-500">
                <div className="text-center sm:text-left order-2 sm:order-1">
                  Menampilkan <span className="text-slate-800 font-bold">{indexOfFirstItem + 1}</span> sampai{' '}
                  <span className="text-slate-800 font-bold">
                    {Math.min(indexOfLastItem, filteredAssets.length)}
                  </span>{' '}
                  dari <span className="text-slate-800 font-bold">{filteredAssets.length}</span> asset
                </div>

                <div className="flex items-center gap-2 order-1 sm:order-2 w-full sm:w-auto justify-between sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs cursor-pointer text-xs flex-1 sm:flex-none text-center"
                  >
                    ◀ Prev
                  </button>

                  <div className="flex items-center px-3 py-1.5 bg-slate-200/70 rounded-lg font-bold text-slate-700 text-xs whitespace-nowrap">
                    {currentPage} / {totalPages || 1}
                  </div>

                  <button
                    type="button"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages || totalPages === 0}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs cursor-pointer text-xs flex-1 sm:flex-none text-center"
                  >
                    Next ▶
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>
      </main>
    </div>
  );
}