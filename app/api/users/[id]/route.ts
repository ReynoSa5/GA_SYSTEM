import { NextResponse } from 'next/server';
import { poolPromise } from '../../../lib/db'; 
import sql from 'mssql';

// 1. PUT: Mengubah data user berdasarkan ID (Wajib await params)
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    // 🚀 SOLUSI: Unwrapped params yang berbentuk Promise dengan await
    const resolvedParams = await params;
    const id = resolvedParams.id;

    const body = await request.json();
    const { name, username, password, plant, role } = body;

    if (!name || !username || !plant || !role) {
      return NextResponse.json({ message: "Data tidak lengkap!" }, { status: 400 });
    }

    const pool = await poolPromise;
    let result;

    if (password && password.trim() !== "") {
      // Opsi A: Jika password baru diisi, ikut update kolom password
      result = await pool.request()
        .input('id', id)
        .input('name', name)
        .input('username', username)
        .input('password', password)
        .input('plant', plant)
        .input('role', role)
        .query(`
          UPDATE [GA_SYSTEM].[dbo].[users]
          SET [name] = @name, 
              [username] = @username, 
              [password] = @password, 
              [plant] = @plant, 
              [role] = @role
          WHERE [id] = @id
        `);
    } else {
      // Opsi B: Jika password dikosongkan saat edit, update data selain password
      result = await pool.request()
        .input('id', id)
        .input('name', name)
        .input('username', username)
        .input('plant', plant)
        .input('role', role)
        .query(`
          UPDATE [GA_SYSTEM].[dbo].[users]
          SET [name] = @name, 
              [username] = @username, 
              [plant] = @plant, 
              [role] = @role
          WHERE [id] = @id
        `);
    }

    // Cek apakah ada baris database yang benar-benar ter-update
    if (result.rowsAffected[0] === 0) {
      return NextResponse.json({ message: "Gagal! User tidak ditemukan di database." }, { status: 404 });
    }

    return NextResponse.json({ message: "Perubahan data akun berhasil disimpan!" }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Gagal memperbarui data user" }, { status: 500 });
  }
}

// 2. DELETE: Menghapus user berdasarkan ID (Wajib await params juga)
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    // 🚀 SOLUSI: Unwrapped params dengan await demi kelancaran proses delete
    const resolvedParams = await params;
    const id = resolvedParams.id;

    const pool = await poolPromise;

    const result = await pool.request()
      .input('id', id)
      .query(`
        DELETE FROM [GA_SYSTEM].[dbo].[users] 
        WHERE [id] = @id
      `);

    if (result.rowsAffected[0] === 0) {
      return NextResponse.json({ message: "Gagal! User tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ message: "Akun user berhasil dihapus dari sistem!" }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Gagal menghapus user dari database" }, { status: 500 });
  }
}