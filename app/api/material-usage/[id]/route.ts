import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const result = await query('SELECT * FROM pemakaian_material WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Record not found' }, { status: 404 });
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

    const result = await query(
      `UPDATE pemakaian_material SET
        outage_number = $1,
        address = $2,
        post = $3,
        officer = $4,
        usage_date = $5,
        customer_id = $6,
        material_used = $7,
        quantity = $8,
        lg_number = $9
      WHERE id = $10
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
    await query('DELETE FROM pemakaian_material WHERE id = $1', [id]);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
