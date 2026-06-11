"use client";

import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import Sidebar from '@/app/components/Sidebar';

interface UserData {
  id?: number; 
  name: string;
  username: string;
  password?: string; 
  plant: string;
  role: string;
}

export default function ManagementUserPage() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [submitLoading, setSubmitLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | ''; text: string }>({ type: '', text: '' });
  
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editId, setEditId] = useState<number | null>(null);

  // --- STATE SHOW/HIDE PASSWORD ---
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // Nilai default plant disesuaikan dengan dropdown value
  const [formData, setFormData] = useState<UserData>({
    name: '',
    username: '',
    password: '',
    plant: 'GAS 1', 
    role: 'Operator'
  });

  // --- STATE PAGINATION ---
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10; 

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/users');
      const data = await response.json();
      if (response.ok) {
        const userList = Array.isArray(data) ? data : (data.users || []);
        setUsers(userList);
        setCurrentPage(1); 
      } else {
        throw new Error(data.message || 'Gagal mengambil data user.');
      }
    } catch (error: any) {
      console.error(error);
      setMessage({ type: 'error', text: error.message || 'Gagal memuat daftar user.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // --- LOGIKA PAGINATION ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentUsers = users.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(users.length / itemsPerPage);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitLoading(true);
    setMessage({ type: '', text: '' });

    const endpoint = isEditing ? `/api/users/${editId}` : '/api/users';
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const response = await fetch(endpoint, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Gagal memproses data user ke SQL Server.');
      }

      setMessage({
        type: 'success',
        text: result.message || (isEditing ? 'Data akun berhasil diperbarui!' : 'Akun baru berhasil didaftarkan!')
      });

      handleCancelEdit();
      fetchUsers(); 

    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.message || 'Terjadi gangguan sistem.'
      });
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleEditClick = (user: UserData) => {
    setIsEditing(true);
    setEditId(user.id || null);
    setShowPassword(false);
    setFormData({
      name: user.name,
      username: user.username,
      password: '', 
      plant: user.plant,
      role: user.role
    });
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditId(null);
    setShowPassword(false);
    setFormData({ name: '', username: '', password: '', plant: 'GAS 1', role: 'Operator' });
  };

  const handleDelete = async (id: number, username: string) => {
    if (!confirm(`Apakah lu yakin ingin menghapus akun "${username}"?`)) return;

    try {
      const response = await fetch(`/api/users/${id}`, { method: 'DELETE' });
      const result = await response.json();

      if (!response.ok) throw new Error(result.message || 'Gagal menghapus user.');

      setMessage({ type: 'success', text: `Akun "${username}" berhasil dihapus!` });
      fetchUsers(); 
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 font-sans antialiased">
      {/* SIDEBAR */}
      <Sidebar />

      {/* MAIN CONTENT CONTAINER */}
      <main className="flex-1 md:ml-64 p-3 sm:p-6 pt-24 md:pt-10 transition-all duration-300 space-y-6 w-full overflow-x-hidden">
        <div className="max-w-4xl mx-auto grid grid-cols-1 gap-6">
          
          {/* NOTIFIKASI */}
          {message.text && (
            <div className={`p-4 rounded-xl text-xs sm:text-sm border font-medium transition-all duration-200 break-words ${
              message.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}>
              {message.text}
            </div>
          )}

          {/* SECTION 1: FORM INPUT / EDIT */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden relative">
            
            {/* OVERLAY SKELETON LOADING KETIKA INPUT SEDANG SUBMIT */}
            {submitLoading && (
              <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px] z-10 transition-all duration-200" />
            )}

            <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
              <h2 className="text-base sm:text-lg font-bold tracking-wide">
                {isEditing ? '🔧 EDIT USER ACCOUNT' : '📥 REGISTER NEW ACCOUNT'}
              </h2>
              <p className="text-blue-100 text-[11px] sm:text-xs mt-0.5 leading-relaxed">
                {isEditing ? 'Ubah informasi hak akses atau kredensial user terpilih.' : 'Daftarkan akun kredensial user baru ke dalam database sistem.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">Nama Lengkap</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    </span>
                    <input 
                      type="text" 
                      name="name" 
                      required 
                      disabled={submitLoading}
                      placeholder="Nama Lengkap" 
                      value={formData.name} 
                      onChange={handleChange} 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all disabled:opacity-60 disabled:bg-slate-100 disabled:cursor-not-allowed" 
                    />
                  </div>
                </div>

                {/* Username */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">Username</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </span>
                    <input 
                      type="text" 
                      name="username" 
                      required 
                      disabled={submitLoading}
                      placeholder="Username" 
                      value={formData.username} 
                      onChange={handleChange} 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 font-mono transition-all disabled:opacity-60 disabled:bg-slate-100 disabled:cursor-not-allowed" 
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Password dengan Fitur Mata */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">
                    {isEditing ? 'Password Baru (Opsional)' : 'Password'}
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                    </span>
                    
                    <input 
                      type={showPassword ? "text" : "password"} 
                      name="password" 
                      required={!isEditing} 
                      disabled={submitLoading}
                      placeholder={isEditing ? "••••••••" : "Isi password"} 
                      value={formData.password} 
                      onChange={handleChange} 
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 transition-all disabled:opacity-60 disabled:bg-slate-100 disabled:cursor-not-allowed" 
                    />

                    <button
                      type="button"
                      disabled={submitLoading}
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 cursor-pointer focus:outline-none select-none disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      {showPassword ? (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                        </svg>
                      ) : (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                {/* Plant */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">Plant</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h5m-4-14h4m-4 4h4m-4 4h4" /></svg>
                    </span>
                    <select 
                      name="plant" 
                      value={formData.plant} 
                      onChange={handleChange} 
                      disabled={submitLoading}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 cursor-pointer appearance-none h-[42px] disabled:opacity-60 disabled:bg-slate-100 disabled:cursor-not-allowed"
                    >
                      <option value="GAS 1">GAS 1</option>
                      <option value="GAS 4">GAS 4</option>
                      <option value="Head Office">Head Office</option>
                    </select>
                  </div>
                </div>

                {/* Role */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">Hak Akses (Role)</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                    </span>
                    <select 
                      name="role" 
                      value={formData.role} 
                      onChange={handleChange} 
                      disabled={submitLoading}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 text-slate-800 cursor-pointer appearance-none h-[42px] disabled:opacity-60 disabled:bg-slate-100 disabled:cursor-not-allowed"
                    >
                      <option value="Operator">Operator</option>
                      <option value="Admin">Admin</option>
                      <option value="Superadmin">Superadmin</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-end gap-3 pt-3 border-t border-slate-100 relative z-20">
                {isEditing && (
                  <button 
                    type="button" 
                    onClick={handleCancelEdit} 
                    disabled={submitLoading}
                    className="w-full sm:w-auto px-5 py-3 sm:py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs tracking-wider uppercase transition-all text-center disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    BATAL
                  </button>
                )}
                <button 
                  type="submit" 
                  disabled={submitLoading} 
                  className="w-full sm:w-auto px-6 py-3 sm:py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs tracking-wider uppercase shadow-sm transition-all disabled:opacity-75 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-w-[160px]"
                >
                  {submitLoading ? (
                    <>
                      {/* ANIMASI SPINNER LOADING */}
                      <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>MEMPROSES...</span>
                    </>
                  ) : (
                    isEditing ? 'SIMPAN PERUBAHAN' : 'DAFTARKAN USER'
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* SECTION 2: TABEL USER LIST */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-xs sm:text-sm font-bold text-slate-700 uppercase tracking-wide">👥 Registered User List</h3>
              <span className="text-[11px] sm:text-xs font-semibold px-2.5 py-0.5 bg-slate-200 text-slate-600 rounded-full font-mono">Total: {users.length}</span>
            </div>

            <div className="overflow-x-auto w-full adaptive-scrollbar">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                    <th className="py-3 px-4">Nama Lengkap</th>
                    <th className="py-3 px-4">Username</th>
                    <th className="py-3 px-4">Plant</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400 font-medium">Memuat data user...</td>
                    </tr>
                  ) : currentUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400 font-medium">Belum ada user terdaftar.</td>
                    </tr>
                  ) : (
                    currentUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-slate-800 whitespace-nowrap">{user.name}</td>
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-500 whitespace-nowrap">{user.username}</td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide bg-blue-50 text-blue-700 border border-blue-100">
                            {user.plant}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border ${
                            user.role === 'Superadmin' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                            user.role === 'Admin' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' :
                            'bg-slate-100 text-slate-600 border-slate-200'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <div className="flex justify-center items-center gap-2">
                            <button type="button" disabled={submitLoading} onClick={() => handleEditClick(user)} className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 rounded-lg text-xs font-bold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
                              EDIT
                            </button>
                            <button type="button" disabled={submitLoading} onClick={() => user.id && handleDelete(user.id, user.username)} className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-lg text-xs font-bold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
                              HAPUS
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* KONTROL PAGINATION */}
            {totalPages > 1 && (
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-slate-500 font-medium text-center sm:text-left">
                  Menampilkan <span className="font-semibold text-slate-700">{indexOfFirstItem + 1}</span> sampai <span className="font-semibold text-slate-700">{Math.min(indexOfLastItem, users.length)}</span> dari <span className="font-semibold text-slate-700">{users.length}</span> user
                </div>
                
                <div className="flex items-center justify-center gap-1.5 w-full sm:w-auto">
                  <button
                    type="button"
                    disabled={currentPage === 1 || submitLoading}
                    onClick={() => handlePageChange(currentPage - 1)}
                    className="flex-1 sm:flex-none px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-all disabled:opacity-40 disabled:hover:bg-white cursor-pointer select-none"
                  >
                    ‹ Prev
                  </button>

                  <div className="hidden sm:flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        type="button"
                        disabled={submitLoading}
                        onClick={() => handlePageChange(page)}
                        className={`w-8 h-8 rounded-xl text-xs font-bold transition-all cursor-pointer select-none ${
                          currentPage === page
                            ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <div className="sm:hidden text-xs font-bold text-slate-600 px-3 font-mono">
                    {currentPage} / {totalPages}
                  </div>

                  <button
                    type="button"
                    disabled={currentPage === totalPages || submitLoading}
                    onClick={() => handlePageChange(currentPage + 1)}
                    className="flex-1 sm:flex-none px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-all disabled:opacity-40 disabled:hover:bg-white cursor-pointer select-none"
                  >
                    Next ›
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