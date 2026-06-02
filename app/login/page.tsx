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
    <div className="min-h-screen bg-slate-50 flex font-sans">
      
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
            Monitor pergerakan aset, mutasi barang antar plant, analisis aging stock, dan pelacakan lot produksi secara real-time dan terintegrated.
          </p>
        </div>

        <div className="border-t border-white/20 pt-4 flex justify-between text-xs text-blue-200 relative z-10">
          <span>Host Node: <strong className="text-white font-medium">gas-server2</strong></span>
          <span>Environment: <strong className="text-white font-medium">Production</strong></span>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-slate-50">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          
          <div className="flex lg:hidden items-center gap-3 mb-8">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-lg">
              G
            </div>
            <div>
              <h1 className="font-bold text-sm text-slate-800 leading-none">GA SYSTEM</h1>
              <span className="text-[10px] text-blue-600 font-semibold tracking-wider uppercase">Stock & Trace</span>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-bold text-slate-800 tracking-tight">Selamat Datang Kembali</h3>
            <p className="text-xs text-slate-400 mt-1">Silakan masuk menggunakan kredensial akun server internal Anda.</p>
          </div>

          {error && (
            <div className="p-3 mb-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span className="break-words">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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
                  placeholder="Masukkan username "
                  value={formData.username}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </span>
                <input
                  type="password"
                  name="password"
                  required
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500/20 cursor-pointer"
                />
                <span className="text-xs font-medium text-slate-500">Ingat perangkat ini</span>
              </label>
              <span className="text-xs font-medium text-blue-600 hover:underline cursor-pointer">
                Lupa password?
              </span>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-sm transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Memverifikasi...
                  </>
                ) : (
                  'LOGIN'
                )}
              </button>
            </div>
          </form>

          <p className="text-center text-[10px] text-slate-400 mt-8">
            &copy; 2026 IT Systems Development. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}