import { NextResponse } from 'next/server';
import { poolPromise } from '../../../lib/db'; // Mengarah ke lib/db.ts mssql Anda
import sql from 'mssql';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    const { 
      name, 
      sn, 
      merk, 
      no_asset, 
      condition, 
      location, 
      plant, 
      pic, 
      departement, 
      purchase_date, 
      link 
    } = body;

    // 1. Validasi: Kolom penting tidak boleh kosong
    if (!name || !no_asset || !plant || !pic || !departement) {
      return NextResponse.json(
        { message: 'Gagal: Nama, No Aset, Plant, PIC, dan Departemen wajib diisi!' },
        { status: 400 }
      );
    }

    const pool = await poolPromise;

    // 2. Validasi Duplikasi: Pengecekan no_asset pada tabel [record]
    const checkDuplicate = await pool.request()
      .input('no_asset', sql.VarChar(100), no_asset)
      .query('SELECT TOP 1 no_asset FROM [dbo].[record] WHERE no_asset = @no_asset');

    if (checkDuplicate.recordset.length > 0) {
      return NextResponse.json(
        { message: `Gagal: No. Aset [${no_asset}] sudah terdaftar di sistem!` },
        { status: 400 }
      );
    }

    // Ambil waktu saat ini untuk kolom updatedAt dan createdAt
    const now = new Date();
    const formattedPurchaseDate = purchase_date ? new Date(purchase_date) : now;

    // 3. Simpan data ke SQL Server via Raw Query
    // Ditambahkan kolom [updatedAt] dan [createdAt] agar lolos batasan NOT NULL
    const queryInsert = `
      INSERT INTO [dbo].[record] 
      (name, sn, merk, no_asset, condition, location, plant, pic, departement, purchase_date, link, Status, createdAt, updatedAt)
      OUTPUT INSERTED.*
      VALUES 
      (@name, @sn, @merk, @no_asset, @condition, @location, @plant, @pic, @departement, @purchase_date, @link, 'in', @createdAt, @updatedAt)
    `;

    const result = await pool.request()
      .input('name', sql.VarChar(150), name) // Sesuaikan ukuran varchar(150) sesuai skema
      .input('sn', sql.VarChar(100), sn || '-')
      .input('merk', sql.VarChar(100), merk || '-')
      .input('no_asset', sql.VarChar(100), no_asset)
      .input('condition', sql.VarChar(50), condition || 'Good')
      .input('location', sql.VarChar(150), location || '-') // Sesuaikan ukuran varchar(150)
      .input('plant', sql.VarChar(50), plant) // Sesuaikan ukuran varchar(50)
      .input('pic', sql.VarChar(100), pic)
      .input('departement', sql.VarChar(100), departement)
      .input('purchase_date', sql.Date, formattedPurchaseDate) // Gunakan sql.Date sesuai tipe kolom skema Anda
      .input('link', sql.VarChar(sql.MAX), link || null)
      .input('createdAt', sql.DateTime2, now)
      .input('updatedAt', sql.DateTime2, now) // Wajib disuapi agar tidak error NOT NULL
      .query(queryInsert);

    const newRecord = result.recordset[0];

    return NextResponse.json(
      { message: 'Sukses: Barang masuk berhasil dicatat!', data: newRecord },
      { status: 201 }
    );

  } catch (error: any) {
    console.error('API Barang Masuk Error:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan pada server database.', error: error.message },
      { status: 500 }
    );
  }
}