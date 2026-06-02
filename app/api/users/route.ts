import { NextResponse } from 'next/server';
import { poolPromise } from '../../lib/db'; // Mengarah ke lib/db.ts mssql Anda
import sql from 'mssql'; 

// 1. GET: Mengambil data riil dari SQL Server
export async function GET() {
  try {
    // Hubungkan dan ambil instance pool dari lib/db lu
    const pool = await poolPromise;
    
    // Eksekusi query menggunakan instance pool yang aktif
    const result = await pool.query(`
      SELECT [id], [name], [username], [plant], [role] 
      FROM [GA_SYSTEM].[dbo].[users]
      ORDER BY [id] DESC
    `);
    
    const users = result.recordset;

    return NextResponse.json({ users }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Gagal mengambil data user dari SQL Server" }, { status: 500 });
  }
}

// 2. POST: Menyimpan data form langsung ke SQL Server
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, username, password, plant, role } = body;

    // Validasi input wajib
    if (!name || !username || !password || !plant || !role) {
      return NextResponse.json({ message: "Data tidak lengkap!" }, { status: 400 });
    }

    // Hubungkan dan ambil instance pool dari lib/db lu
    const pool = await poolPromise;

    // Cek duplikasi username (Tipe data dideteksi otomatis oleh mssql)
    const checkUser = await pool.request()
      .input('username', username)
      .query(`
        SELECT [id] FROM [GA_SYSTEM].[dbo].[users] WHERE [username] = @username
      `);
    
    if (checkUser.recordset.length > 0) {
      return NextResponse.json({ message: `Username @${username} sudah terpakai!` }, { status: 400 });
    }

    // Insert data baru (Tipe data dideteksi otomatis oleh mssql)
    await pool.request()
      .input('name', name)
      .input('username', username)
      .input('password', password)
      .input('plant', plant)
      .input('role', role)
      .query(`
        INSERT INTO [GA_SYSTEM].[dbo].[users] ([name], [username], [password], [plant], [role])
        VALUES (@name, @username, @password, @plant, @role)
      `);

    return NextResponse.json({ message: `User @${username} berhasil didaftarkan!` }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Gagal mendaftarkan user ke SQL Server" }, { status: 500 });
  }
}