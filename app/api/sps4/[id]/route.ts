import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const result = await query('SELECT * FROM implementasi_sps4 WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }
    return NextResponse.json({ data: result.rows[0] });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const {
      report_date,
      shift,
      report_number,
      subject,
      address,
      officer_1,
      officer_2,
      post,
      team,
      reported_via,
      materials,
      safety_flyer_evidences,
      star_rating_evidence,
      sps4_execution_evidences,
    } = body;

    const result = await query(
      `UPDATE implementasi_sps4 SET
        report_date = $1,
        shift = $2,
        report_number = $3,
        subject = $4,
        address = $5,
        officer_1 = $6,
        officer_2 = $7,
        post = $8,
        team = $9,
        reported_via = $10,
        materials = $11,
        safety_flyer_evidences = $12,
        star_rating_evidence = $13,
        sps4_execution_evidences = $14
      WHERE id = $15
      RETURNING *`,
      [
        report_date,
        shift,
        report_number,
        subject,
        address,
        officer_1,
        officer_2,
        post,
        team,
        reported_via,
        JSON.stringify(materials),
        JSON.stringify(safety_flyer_evidences),
        star_rating_evidence,
        JSON.stringify(sps4_execution_evidences),
        id,
      ]
    );

    return NextResponse.json({ data: result.rows[0], success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    await query('DELETE FROM implementasi_sps4 WHERE id = $1', [id]);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
