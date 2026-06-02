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

  // 1. STATE PAGINATION NEW
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10; // Tentukan mau berapa baris per halaman

  // State untuk 6 kriteria filter sesuai permintaan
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
    setCurrentPage(1); // 🔥 Reset ke halaman 1 setiap kali user mengetik filter baru
  };

  // Logika Multi-Filtering 6 Komponen (Case Insensitive)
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

  // 2. LOGIKA MATEMATIKA PAGINATION
  const totalPages = Math.ceil(filteredAssets.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  
  // Data potongan yang akan di-render di tabel saat ini
  const currentAssets = filteredAssets.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 font-sans">
      <Sidebar />

      <main className="flex-1 md:ml-64 p-4 sm:p-6 pt-20 md:pt-10 transition-all duration-300">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* Main Container - Header */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold tracking-wide">GA System - Stock Tracking</h2>
                  <p className="text-blue-100 text-xs mt-1">
                    Pencarian spesifik status, lokasi, dan penanggung jawab aset (Mode Update Tunggal).
                  </p>
                </div>
                <button 
                  onClick={fetchStockData}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 active:bg-white/30 text-white border border-white/20 rounded-lg text-xs font-bold tracking-wide transition-all cursor-pointer shadow-xs"
                >
                  🔄 Refresh Data
                </button>
              </div>
            </div>

            {/* Summary Banner */}
            <div className="p-4 px-6 border-b border-slate-150 bg-slate-50/50 flex flex-wrap gap-6 text-xs font-semibold text-slate-600">
              <div>TOTAL ASET: <span className="font-mono text-sm font-bold text-slate-900 ml-1">{loading ? '...' : summary.totalAssets}</span></div>
              <div className="text-slate-300">|</div>
              <div>READY (IN): <span className="font-mono text-sm font-bold text-emerald-600 ml-1">{loading ? '...' : summary.totalIn}</span></div>
              <div className="text-slate-300">|</div>
              <div>DIPAKAI (OUT): <span className="font-mono text-sm font-bold text-amber-600 ml-1">{loading ? '...' : summary.totalOut}</span></div>
            </div>

            {/* FILTER PANEL */}
            <div className="p-5 border-b border-slate-200 bg-white">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block mb-3">
                🔍 Filter & Pencarian Multikolom
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {/* 1. Filter Nama */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">5. Nama Barang</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Cari nama..."
                    value={filters.name}
                    onChange={handleFilterChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                  />
                </div>

                {/* 2. Filter Merk */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">2. Merk / Brand</label>
                  <input
                    type="text"
                    name="merk"
                    placeholder="Cari merk..."
                    value={filters.merk}
                    onChange={handleFilterChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                  />
                </div>

                {/* 3. Filter No Asset */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">4. No. Asset</label>
                  <input
                    type="text"
                    name="no_asset"
                    placeholder="Cari no aset..."
                    value={filters.no_asset}
                    onChange={handleFilterChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-mono focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                  />
                </div>

                {/* 4. Filter SN */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">6. Serial Number</label>
                  <input
                    type="text"
                    name="sn"
                    placeholder="Cari SN..."
                    value={filters.sn}
                    onChange={handleFilterChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                  />
                </div>

                {/* 5. Filter Lokasi */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">1. Lokasi / Rak</label>
                  <input
                    type="text"
                    name="location"
                    placeholder="Cari lokasi..."
                    value={filters.location}
                    onChange={handleFilterChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                  />
                </div>

                {/* 6. Filter Kondisi */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">3. Kondisi</label>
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

            {/* Tabel Detail Tracking */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 text-[11px] uppercase font-bold tracking-wider border-b border-slate-200">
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
                    // 🔥 MENGGUNAKAN currentAssets YANG SUDAH DIPOTONG (SLICED)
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
                            asset.Status === 'in' 
                              ? 'bg-emerald-100 text-emerald-800' 
                              : 'bg-amber-100 text-amber-800'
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

            {/* 🛠️ 3. UI BAR PAGINATION (Ditambahkan di bawah tabel) */}
            {!loading && filteredAssets.length > 0 && (
              <div className="p-4 px-6 bg-slate-50/50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-slate-500">
                <div>
                  Menampilkan <span className="text-slate-800 font-bold">{indexOfFirstItem + 1}</span> sampai{' '}
                  <span className="text-slate-800 font-bold">
                    {Math.min(indexOfLastItem, filteredAssets.length)}
                  </span>{' '}
                  dari <span className="text-slate-800 font-bold">{filteredAssets.length}</span> asset terfilter
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs cursor-pointer"
                  >
                    ◀ Prev
                  </button>

                  <div className="flex items-center px-3 py-1.5 bg-slate-200/60 rounded-lg font-bold text-slate-700">
                    Halaman {currentPage} dari {totalPages || 1}
                  </div>

                  <button
                    type="button"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages || totalPages === 0}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs cursor-pointer"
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