import { NextResponse } from 'next/server';
import { poolPromise } from '../../../lib/db'; 
import sql from 'mssql'; // Memastikan import modul mssql utama

export async function GET(request: Request, { params }: { params: Promise<{ no_asset: string }> }) {
  try {
    // 1. SOLUSI NEXT.JS: Wajib di-await karena params berbentuk Promise di Next.js terbaru
    const resolvedParams = await params;
    const no_asset = String(resolvedParams.no_asset).trim(); 
    
    const pool = await poolPromise;

    // 2. SOLUSI MSSQL: Pastikan menggunakan sql.VarChar yang valid dari driver mssql
    const result = await pool.request()
      .input('no_asset', sql.VarChar, no_asset)
      .query('SELECT TOP 1 Status, name, sn, merk, condition FROM [dbo].[record] WHERE no_asset = @no_asset');

    if (!result || result.recordset.length === 0) {
      return NextResponse.json({ 
        message: `Gagal: No. Aset [${no_asset}] belum pernah didaftarkan (IN) di sistem!` 
      }, { status: 404 });
    }

    const assetData = result.recordset[0];

    // Validasi Logika: Jika statusnya saat ini sudah 'out', beri tahu frontend
    if (assetData.Status === 'out') {
      return NextResponse.json({ 
        message: `Gagal: Barang [${assetData.name || 'Tanpa Nama'}] dengan No. Aset [${no_asset}] saat ini statusnya sudah posisi OUT!` 
      }, { status: 400 });
    }

    // Kembalikan data untuk auto-fill di frontend
    return NextResponse.json({
      name: assetData.name || '',
      sn: assetData.sn || '',
      merk: assetData.merk || '',
      condition: assetData.condition || 'Good'
    }, { status: 200 });

  } catch (error: any) {
    console.error('⚠️ DETAIL ERROR API GET ASSET:', error);
    return NextResponse.json({ 
      message: 'Gagal memproses data aset.', 
      error_detail: error.message 
    }, { status: 500 });
  }
}