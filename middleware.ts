import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export default function middleware(request: NextRequest) {
  // 1. Ambil session token dari cookies
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;

  // 2. KONDISI A: Jika user buka rute utama '/' tapi BELUM LOGIN, langsung arahkan ke /login
  if (pathname === '/') {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    } else {
      // Kalau ternyata sudah login tapi iseng buka '/', lempar ke halaman utama internal (/input)
      return NextResponse.redirect(new URL('/input', request.url));
    }
  }

  // 3. KONDISI B: Jika mencoba akses halaman internal lainnya tapi belum login
  if (!token && (pathname.startsWith('/stock') || pathname.startsWith('/dashboard') || pathname.startsWith('/input'))) {
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

// 4. Tambahkan '/' ke dalam matcher agar middleware ikut memproses rute utama
export const config = {
  matcher: [
    '/',               // <-- Tambahkan ini agar halaman utama ikut dicegat
    '/stock/:path*',
    '/dashboard/:path*',
    '/input/:path*',
  ],
};