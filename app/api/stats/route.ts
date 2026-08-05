import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    // 1. Total counts
    const sps4CountRes = await query('SELECT COUNT(*) FROM implementasi_sps4');
    const matCountRes = await query('SELECT COUNT(*) FROM pemakaian_material');

    const totalSps4 = parseInt(sps4CountRes.rows[0]?.count || '0', 10);
    const totalMatUsage = parseInt(matCountRes.rows[0]?.count || '0', 10);

    // 2. Shift distribution for SPS4
    const shiftRes = await query(`
      SELECT shift, COUNT(*) as count 
      FROM implementasi_sps4 
      GROUP BY shift
    `);
    const shiftData = shiftRes.rows.map(r => ({
      shift: r.shift === 'P' ? 'Pagi' : r.shift === 'S' ? 'Siang' : r.shift === 'M' ? 'Malam' : r.shift,
      count: parseInt(r.count, 10)
    }));

    // 3. Post comparison (Ciledug vs Bintaro)
    const postSps4Res = await query(`
      SELECT post, COUNT(*) as count 
      FROM implementasi_sps4 
      GROUP BY post
    `);

    const postMatRes = await query(`
      SELECT post, COUNT(*) as count 
      FROM pemakaian_material 
      GROUP BY post
    `);

    // 4. Material items aggregated from pemakaian_material
    const topMaterialsRes = await query(`
      SELECT material_used, SUM(quantity) as total_qty
      FROM pemakaian_material
      GROUP BY material_used
      ORDER BY total_qty DESC
      LIMIT 10
    `);

    // 5. Recent submissions date breakdown
    const recentSubmissionsRes = await query(`
      SELECT TO_CHAR(report_date, 'YYYY-MM-DD') as date_str, COUNT(*) as count
      FROM implementasi_sps4
      GROUP BY date_str
      ORDER BY date_str ASC
      LIMIT 14
    `);

    return NextResponse.json({
      summary: {
        totalSps4,
        totalMatUsage,
        activePosts: 2,
        ratingEvidensCount: totalSps4,
      },
      shiftData,
      postComparison: {
        sps4: postSps4Res.rows,
        material: postMatRes.rows,
      },
      topMaterials: topMaterialsRes.rows.map(r => ({
        name: r.material_used,
        quantity: parseInt(r.total_qty, 10),
      })),
      submissionTimeline: recentSubmissionsRes.rows,
    });
  } catch (error: any) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to load dashboard statistics' },
      { status: 500 }
    );
  }
}
