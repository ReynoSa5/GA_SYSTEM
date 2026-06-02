import { NextResponse } from 'next/server';
import { poolPromise } from '../../../lib/db'; 
import sql from 'mssql';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    const { 
      no_asset, 
      plant, 
      pic, 
      departement, 
      purchase_date, 
      link,
      location
    } = body;

    // 1. Validasi Input: Kolom krusial tidak boleh kosong
    if (!no_asset || !plant || !pic || !departement) {
      return NextResponse.json(
        { message: 'Gagal: No Aset, Plant, PIC Pengambil, dan Departemen wajib diisi!' },
        { status: 400 }
      );
    }

    const pool = await poolPromise;

    // 2. Cek apakah barang tersebut sudah didaftarkan (IN) sebelumnya
    // Perbaikan: Pakai sql.VarChar tanpa kurung ukuran (100)
    const checkAsset = await pool.request()
      .input('no_asset', sql.VarChar, no_asset)
      .query('SELECT TOP 1 Status, name FROM [dbo].[record] WHERE no_asset = @no_asset');

    // Jika nomor aset tidak ditemukan sama sekali di database
    if (!checkAsset || checkAsset.recordset.length === 0) {
      return NextResponse.json(
        { message: `Gagal: No. Aset [${no_asset}] belum pernah didaftarkan (IN) di sistem!` },
        { status: 404 }
      );
    }

    const currentStatus = checkAsset.recordset[0].Status;
    const dbName = checkAsset.recordset[0].name;

    // Validasi Logika: Kalau statusnya saat ini sudah 'out', jangan di-out-kan lagi
    if (currentStatus === 'out') {
      return NextResponse.json(
        { message: `Gagal: Barang [${dbName || 'Tanpa Nama'}] dengan No. Aset [${no_asset}] saat ini statusnya sudah posisi OUT!` },
        { status: 400 }
      );
    }

    // 3. Sinkronisasi Format Tanggal
    const now = new Date();
    const formattedPurchaseDate = purchase_date ? new Date(purchase_date) : now;

    // 4. Eksekusi UPDATE: Mengubah baris data yang sudah ada berdasarkan no_asset
    const queryUpdateOut = `
      UPDATE [dbo].[record]
      SET 
        location = @location,
        plant = @plant,
        pic = @pic,
        departement = @departement,
        purchase_date = @purchase_date,
        link = @link,
        Status = 'out',
        updatedAt = @updatedAt
      OUTPUT INSERTED.*
      WHERE no_asset = @no_asset
    `;

    // Perbaikan masal: Semua sql.VarChar(ukuran) diubah menjadi sql.VarChar biasa
    const result = await pool.request()
      .input('no_asset', sql.VarChar, no_asset)
      .input('location', sql.VarChar, location || '-') 
      .input('plant', sql.VarChar, plant) 
      .input('pic', sql.VarChar, pic) 
      .input('departement', sql.VarChar, departement) 
      .input('purchase_date', sql.Date, formattedPurchaseDate) 
      .input('link', sql.VarChar, link || null)
      .input('updatedAt', sql.DateTime2, now) 
      .query(queryUpdateOut);

    const updatedRecord = result.recordset[0];

    return NextResponse.json(
      { message: `Sukses: Status Barang Keluar [${dbName || ''}] berhasil diperbarui!`, data: updatedRecord },
      { status: 200 }
    );

  } catch (error: any) {
    console.error('⚠️ DETAIL ERROR API OUT:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan pada server database.', error: error.message },
      { status: 500 }
    );
  }
}