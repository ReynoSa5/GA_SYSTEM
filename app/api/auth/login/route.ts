import { NextResponse } from 'next/server';
// ✅ SEKARANG SATU PINTU: Ambil sql dan poolPromise dari file db config lu
import { sql, poolPromise } from '../../../lib/db'; 

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json({ message: 'Username dan password wajib diisi!' }, { status: 400 });
    }

    const pool = await poolPromise;

    // Ambil data user langsung pake raw query murni SQL Server (Aman dari bug validate)
    const result = await pool.request()
      .input('inputUsername', sql.VarChar(50), username)
      .query('SELECT * FROM [users] WHERE username = @inputUsername');

    const userData = result.recordset[0];

    // Validasi plain text password lu
    if (!userData || userData.password !== password) {
      return NextResponse.json({ message: 'Username atau Password salah.' }, { status: 401 });
    }

    return NextResponse.json({
      message: 'Login Berhasil',
      userSession: {
        name: userData.name,
        plant: userData.plant,
        role: userData.role || 'User'
      }
    }, { status: 200 });

  } catch (error: any) {
    console.error('Error mssql asli di terminal:', error);
    return NextResponse.json(
      { message: 'Terjadi gangguan koneksi mssql ke database.', error: error.message },
      { status: 500 }
    );
  }
}