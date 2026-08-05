import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const result = await query(
      'SELECT * FROM implementasi_sps4 ORDER BY report_date DESC, created_at DESC'
    );
    return NextResponse.json({ data: result.rows });
  } catch (error: any) {
    console.error('Error fetching SPS4 reports:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch SPS4 reports' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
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
      materials = [],
      safety_flyer_evidences = [],
      star_rating_evidence = null,
      sps4_execution_evidences = [],
    } = body;

    if (!report_date || !shift || !report_number || !subject || !address || !officer_1 || !post || !team || !reported_via) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const result = await query(
      `INSERT INTO implementasi_sps4 (
        report_date, shift, report_number, subject, address,
        officer_1, officer_2, post, team, reported_via,
        materials, safety_flyer_evidences, star_rating_evidence, sps4_execution_evidences
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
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
      ]
    );

    return NextResponse.json({ data: result.rows[0], success: true });
  } catch (error: any) {
    console.error('Error creating SPS4 report:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create SPS4 report' },
      { status: 500 }
    );
  }
}
