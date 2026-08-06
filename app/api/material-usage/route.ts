export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = await getDb();
    const reports = await db
      .collection( 'pemakaian_material' )
      .find( {} )
      .sort( { usage_date : -1, created_at : -1 } )
      .toArray();

    const data = reports.map( ( r ) => ( {
      ...r,
      id  : r._id.toString(),
      _id : undefined,
    } ) );

    return NextResponse.json( { data } );
  } catch ( error: any ) {
    console.error( 'Error fetching material usage records:', error );
    
    return NextResponse.json(
      { error : error.message || 'Failed to fetch material usage records' },
      { status : 500 }
    );
  }
}

export async function POST( request: Request ) {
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

    if ( !outage_number || !address || !post || !officer || !usage_date || !customer_id || !material_used || quantity === undefined || quantity === null || !lg_number ) {
      return NextResponse.json(
        { error : 'Missing required fields' },
        { status : 400 }
      );
    }

    const db = await getDb();
    const doc = {
      outage_number,
      address,
      post,
      officer,
      usage_date,
      customer_id,
      material_used,
      quantity   : parseInt( quantity, 10 ),
      lg_number,
      created_at : new Date(),
    };

    const result = await db.collection( 'pemakaian_material' ).insertOne( doc );

    return NextResponse.json( {
      data    : { ...doc, id : result.insertedId.toString() },
      success : true,
    } );
  } catch ( error: any ) {
    console.error( 'Error creating material usage record:', error );
    
    return NextResponse.json(
      { error : error.message || 'Failed to create material usage record' },
      { status : 500 }
    );
  }
}
