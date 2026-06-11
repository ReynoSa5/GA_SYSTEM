"use client";

import React, { useState, ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    rememberMe: false
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  
  // State tambahan untuk show/hide password di HP
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.username,
          password: formData.password
        }),
      });

      const contentType = response.headers.get('content-type');
      
      if (!response.ok) {
        if (contentType && contentType.includes('application/json')) {
          const result = await response.json();
          throw new Error(result.message || 'Gagal masuk ke sistem.');
        } else {
          throw new Error(`Server Error (${response.status}): Masalah koneksi internal database server.`);
        }
      }

      if (contentType && contentType.includes('application/json')) {
        const result = await response.json();
        
        const cookieMaxAge = formData.rememberMe ? 7 * 24 * 60 * 60 : 24 * 60 * 60; // 7 Hari atau 1 Hari
        document.cookie = `token=${result.userSession.token || 'authenticated'}; path=/; max-age=${cookieMaxAge}; SameSite=Strict;`;

        localStorage.setItem('user_session', JSON.stringify(result.userSession));
        
        router.push('/stock');
      } else {
        throw new Error('Format respon dari server tidak valid (Bukan JSON).');
      }

    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan sistem.');
    } finally { 
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans select-none">
      
      {/* 💻 SISI KIRI: Hanya Muncul di PC / Tablet Besar (Layar >= 1024px) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 to-blue-800 p-12 flex-col justify-between text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent_50%)]" />
        
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center font-bold text-blue-600 text-xl shadow-md">
            G
          </div>
          <div>
            <span className="font-bold text-base tracking-wide block leading-none">GA SYSTEM</span>
            <span className="text-[10px] text-blue-200 font-semibold tracking-wider uppercase">PT. GAS ELECTRONIC</span>
          </div>
        </div>

        <div className="space-y-4 max-w-md relative z-10">
          <h2 className="text-3xl font-extrabold tracking-tight leading-tight">
            Sistem Manajemen Stok & Pelacakan Lot Internal
          </h2>
          <p className="text-blue-100 text-sm leading-relaxed">
            Monitor pergerakan aset, mutasi barang antar plant, analisis aging stock, dan pelacakan lot produksi secara real-time dan terintegrasi.
          </p>
        </div>

        <div className="border-t border-white/20 pt-4 flex justify-between text-xs text-blue-200 relative z-10">
          <span>Host Node: <strong className="text-white font-medium">gas-server2</strong></span>
          <span>Environment: <strong className="text-white font-medium">Production</strong></span>
        </div>
      </div>

      {/* 📱 SISI KANAN / UTAMA: Responsif Sempurna dari Layar HP Terkecil sampai Layar Monitor PC */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 lg:p-12 bg-slate-50">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          
          {/* Header Aplikasi Mobile (Hanya muncul di HP/Tablet) */}
          <div className="flex lg:hidden items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-lg shadow-sm">
              G
            </div>
            <div>
              <h1 className="font-bold text-sm text-slate-800 leading-none">GA SYSTEM</h1>
              <span className="text-[10px] text-blue-600 font-semibold tracking-wider uppercase">Stock & Trace</span>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-lg sm:text-xl font-bold text-slate-800 tracking-tight">Selamat Datang Kembali</h3>
            <p className="text-xs text-slate-400 mt-1">Silakan masuk menggunakan kredensial akun server internal Anda.</p>
          </div>

          {error && (
            <div className="p-3 mb-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2 animate-shake">
              <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span className="break-words flex-1">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Input Username */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Username / NIK</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </span>
                <input
                  type="text"
                  name="username"
                  required
                  placeholder="Masukkan username Anda"
                  value={formData.username}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all"
                />
              </div>
            </div>

            {/* Input Password + Toggle Lihat Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all font-mono"
                />
                {/* Tombol Mata (Sangat berguna di Layar HP) */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Opsi Tambahan (Remember Me & Lupa Password) */}
            <div className="flex items-center justify-between pt-1 gap-2">
              <label className="flex items-center gap-2 cursor-pointer select-none py-1">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500/20 cursor-pointer transition-all"
                />
                <span className="text-xs font-medium text-slate-500 touch-none">Ingat saya</span>
              </label>
              <span className="text-xs font-medium text-blue-600 hover:underline cursor-pointer whitespace-nowrap">
                Lupa password?
              </span>
            </div>

            {/* Tombol Submit Utama */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 sm:py-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-sm tracking-wide transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-md shadow-blue-500/10 flex items-center justify-center gap-2 active:scale-[0.99]"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>MEMVERIFIKASI...</span>
                  </>
                ) : (
                  'MASUK SEKARANG'
                )}
              </button>
            </div>
          </form>

          {/* Footer Mobile Info (Hanya di HP, taruh di bawah form) */}
          <div className="mt-8 pt-4 border-t border-slate-100 flex lg:hidden justify-between text-[10px] text-slate-400 font-medium">
            <span>Node: gas-server2</span>
            <span>Env: Production</span>
          </div>

          <p className="text-center text-[10px] text-slate-400 mt-6 lg:mt-8">
            &copy; 2026 IT Systems Development. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}