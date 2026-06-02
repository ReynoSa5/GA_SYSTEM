import { NextResponse } from 'next/server';
import { poolPromise } from '../../../lib/db';

export async function GET() {
  try {
    const pool = await poolPromise;

    // 1. Tetap ambil summary ringkasan total di atas
    const summaryQuery = `
      SELECT 
        COUNT(*) as total_assets,
        SUM(CASE WHEN Status = 'in' THEN 1 ELSE 0 END) as total_in,
        SUM(CASE WHEN Status = 'out' THEN 1 ELSE 0 END) as total_out
      FROM [dbo].[record]
    `;
    const summaryResult = await pool.request().query(summaryQuery);
    const summary = summaryResult.recordset[0];

    // 2. Ambil data detail per unit aset untuk di-tracking di tabel
    const detailsQuery = `
      SELECT 
        no_asset,
        name,
        merk,
        sn,
        condition,
        location,
        Status,
        pic,
        departement,
        plant
      FROM [dbo].[record]
      WHERE no_asset IS NOT NULL AND no_asset <> ''
      ORDER BY purchase_date DESC, no_asset ASC
    `;
    const detailsResult = await pool.request().query(detailsQuery);

    return NextResponse.json({
      summary: {
        totalAssets: summary.total_assets || 0,
        totalIn: summary.total_in || 0,
        totalOut: summary.total_out || 0
      },
      assetList: detailsResult.recordset
    }, { status: 200 });

  } catch (error: any) {
    console.error('⚠️ ERROR STOCK TRACKING API:', error);
    return NextResponse.json(
      { message: 'Gagal mengambil data tracking aset.', error: error.message },
      { status: 500 }
    );
  }
}