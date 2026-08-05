import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const result = await query(
      'SELECT * FROM pemakaian_material ORDER BY usage_date DESC, created_at DESC'
    );
    return NextResponse.json({ data: result.rows });
  } catch (error: any) {
    console.error('Error fetching material usage records:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch material usage records' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      outage_number,
      address,
      post,
      officer,
      usage_date,
      customer_id,
      material_used,
      quantity,
      lg_number,
    } = body;

    if (!outage_number || !address || !post || !officer || !usage_date || !customer_id || !material_used || !quantity || !lg_number) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const result = await query(
      `INSERT INTO pemakaian_material (
        outage_number, address, post, officer, usage_date,
        customer_id, material_used, quantity, lg_number
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *`,
      [
        outage_number,
        address,
        post,
        officer,
        usage_date,
        customer_id,
        material_used,
        parseInt(quantity, 10),
        lg_number,
      ]
    );

    return NextResponse.json({ data: result.rows[0], success: true });
  } catch (error: any) {
    console.error('Error creating material usage record:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create material usage record' },
      { status: 500 }
    );
  }
}
