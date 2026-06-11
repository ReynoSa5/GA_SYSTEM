"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  
  const [isOpen, setIsOpen] = useState<boolean>(false);
  
  const [userData, setUserData] = useState({
    name: 'Loading...',
    plant: 'Checking...'
  });

  // Otomatis tutup sidebar setiap kali user pindah halaman di HP
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const session = localStorage.getItem('user_session');
    if (session) {
      try {
        const parsedSession = JSON.parse(session);
        setUserData({
          name: parsedSession.name || 'User',
          plant: parsedSession.plant || 'Plant 1'
        });
      } catch (e) {
        console.error("Gagal membaca session:", e);
        localStorage.removeItem('user_session');
        router.push('/login');
      }
    } else {
      router.push('/login');
    }
  }, [pathname, router]); 

  const handleLogout = () => {
    localStorage.removeItem('user_session');
    setUserData({ name: 'Loading...', plant: 'Checking...' }); 
    router.push('/login');
  };

  const isStockTrackingActive = pathname === '/stock' || pathname === '/dashboard' || pathname === '/aging';
  const isInputMutasiActive = pathname === '/input' || pathname === '/request';
  const isAccountActive = pathname === '/profile' || pathname === '/account'; 

  const getInitials = (plantName: string) => {
    if (!plantName || plantName === 'Checking...') return 'GA';
    return plantName.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <>
      {/* ================= BUTTON HAMBURGER TOGGLE (TOP BAR HP) ================= */}
      <div className="fixed top-0 left-0 right-0 h-14 bg-white border-b border-slate-200 z-40 flex items-center justify-between px-4 md:hidden shadow-sm">
        <div className="flex items-center gap-2.5">
          {/* 🔥 LOGO GAS BARU UNTUK MOBILE (Disesuaikan agar background kontras) */}
          <div className="h-8 w-auto flex items-center bg-white p-1 rounded">
            <img 
              src="/logo_gas.png" 
              alt="GAS Electronics Logo" 
              className="h-full w-auto object-contain"
            />
          </div>
          <span className="font-bold text-sm tracking-wide text-blue-600">GA SYSTEM</span>
        </div>
        
        <button
          onClick={() => setIsOpen(!isOpen)}
          type="button"
          className="bg-slate-100 p-2 rounded-lg border border-slate-200 text-slate-700 focus:outline-none cursor-pointer hover:bg-slate-200 transition-colors"
        >
          {isOpen ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* ================= BACKDROP GELAP (Hanya Muncul di HP saat Sidebar Terbuka) ================= */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)} 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 md:hidden transition-opacity duration-300"
        />
      )}

      {/* ================= KONTAINER UTAMA SIDEBAR ================= */}
      <aside className={`fixed top-0 left-0 h-screen bg-blue-600 border-r border-blue-700 text-white transition-all duration-300 z-50 flex flex-col pt-14 md:pt-0
        ${isOpen ? 'w-64 translate-x-0 shadow-2xl' : 'w-64 -translate-x-full'} 
        md:w-64 md:translate-x-0`}
      >
        {/* Header/Brand Branding Perusahaan (Hidden di HP karena sudah ada Top Bar) */}
        <div className="h-16 hidden md:flex items-center px-6 border-b border-blue-500/50">
          <div className="flex items-center gap-3">
            {/* 🔥 LOGO GAS BARU UNTUK DESKTOP SIDEBAR */}
            <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center p-1 shadow-sm shrink-0">
              <img 
                src="/logo_gas.png" 
                alt="GAS Electronics Logo" 
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h1 className="font-bold text-sm tracking-wide text-white leading-none">GA SYSTEM</h1>
              <span className="text-[10px] text-blue-200 font-medium tracking-wider uppercase">Stock & Trace</span>
            </div>
          </div>
        </div>

        {/* Menu Items List */}
        <nav className="flex-1 px-4 py-6 space-y-2.5 overflow-y-auto">
          
          <Link
            href="/stock"
            className={`flex items-center gap-3.5 px-5 py-3.5 rounded-xl text-sm font-semibold transition-all duration-150 group cursor-pointer border
              ${isStockTrackingActive
                ? 'bg-white text-blue-700 border-white shadow-md font-bold' 
                : 'text-blue-100 hover:bg-white/10 hover:text-white border-transparent'
              }`}
          >
            <svg className={`w-5 h-5 shrink-0 ${isStockTrackingActive ? 'text-blue-600' : 'text-blue-200 group-hover:text-white'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
            <div className="flex flex-col min-w-0">
              <span className="truncate">Stock Tracking</span>
              <span className={`text-[10px] font-medium leading-none mt-0.5 ${isStockTrackingActive ? 'text-blue-500/80' : 'text-blue-200'}`}>
                Dashboard & Data Stok
              </span>
            </div>
          </Link>

          {/* MENU 2: INPUT MUTASI IN OUT */}
          <Link
            href="/input"
            className={`flex items-center gap-3.5 px-5 py-3.5 rounded-xl text-sm font-semibold transition-all duration-150 group cursor-pointer border
              ${isInputMutasiActive
                ? 'bg-white text-blue-700 border-white shadow-md font-bold' 
                : 'text-blue-100 hover:bg-white/10 hover:text-white border-transparent'
              }`}
          >
            <svg className={`w-5 h-5 shrink-0 ${isInputMutasiActive ? 'text-blue-600' : 'text-blue-200 group-hover:text-white'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
            <div className="flex flex-col min-w-0">
              <span className="truncate">Input Transaksi (In/Out)</span>
              <span className={`text-[10px] font-medium leading-none mt-0.5 ${isInputMutasiActive ? 'text-blue-500/80' : 'text-blue-200'}`}>
                Log Masuk & Keluar Barang
              </span>
            </div>
          </Link>

          {/* MENU 3: MANAJEMEN AKUN */}
          <Link
            href="/profile"
            className={`flex items-center gap-3.5 px-5 py-3.5 rounded-xl text-sm font-semibold transition-all duration-150 group cursor-pointer border
              ${isAccountActive
                ? 'bg-white text-blue-700 border-white shadow-md font-bold' 
                : 'text-blue-100 hover:bg-white/10 hover:text-white border-transparent'
              }`}
          >
            <svg className={`w-5 h-5 shrink-0 ${isAccountActive ? 'text-blue-600' : 'text-blue-200 group-hover:text-white'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <div className="flex flex-col min-w-0">
              <span className="truncate">Manajemen Akun</span>
              <span className={`text-[10px] font-medium leading-none mt-0.5 ${isAccountActive ? 'text-blue-500/80' : 'text-blue-200'}`}>
                Pengaturan Profil & Sistem
              </span>
            </div>
          </Link>

        </nav>

        {/* SECTION BOTTOM: INFO USER & LOGOUT */}
        <div className="border-t border-blue-500/50 bg-blue-700/30 p-4 flex flex-col gap-3">
          
          {/* Info Profil User */}
          <div className="flex items-center gap-3 px-2 bg-blue-950/20 p-3 rounded-xl border border-white/5">
            <div className="w-9 h-9 rounded-full bg-amber-400 border border-amber-300 flex items-center justify-center text-xs font-bold text-blue-950 shrink-0 shadow-sm">
              {getInitials(userData.plant)}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-white truncate">{userData.name}</p>
              <p className="text-[10px] bg-white/20 text-white font-extrabold px-1.5 py-0.5 rounded-md inline-block tracking-wide mt-0.5 uppercase border border-white/10">
                📍 {userData.plant}
              </p>
            </div>
          </div>

          <div className="border-t border-blue-500/20 my-0.5" />

          {/* Tombol Logout */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-bold bg-rose-600 hover:bg-rose-700 text-white transition-all duration-150 shadow-sm cursor-pointer group"
          >
            <svg className="w-4 h-4 text-rose-100 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>LOGOUT</span>
          </button>

        </div>
      </aside>
    </>
  );
}