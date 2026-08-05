import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDb } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const db = await getDb();
    const doc = await db
      .collection( 'pemakaian_material' )
      .findOne( { _id : new ObjectId( id ) } );

    if ( !doc ) {
      return NextResponse.json( { error : 'Record not found' }, { status : 404 } );
    }

    return NextResponse.json( {
      data : { ...doc, id : doc._id.toString(), _id : undefined },
    } );
  } catch ( error: any ) {
    return NextResponse.json( { error : error.message }, { status : 500 } );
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

    const db = await getDb();
    const result = await db.collection( 'pemakaian_material' ).findOneAndUpdate(
      { _id : new ObjectId( id ) },
      {
        $set : {
          outage_number,
          address,
          post,
          officer,
          usage_date,
          customer_id,
          material_used,
          quantity : parseInt( quantity, 10 ),
          lg_number,
        },
      },
      { returnDocument : 'after' }
    );

    if ( !result ) {
      return NextResponse.json( { error : 'Record not found' }, { status : 404 } );
    }

    return NextResponse.json( {
      data    : { ...result, id : result._id.toString(), _id : undefined },
      success : true,
    } );
  } catch ( error: any ) {
    return NextResponse.json( { error : error.message }, { status : 500 } );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const db = await getDb();
    await db.collection( 'pemakaian_material' ).deleteOne( { _id : new ObjectId( id ) } );
    
    return NextResponse.json( { success : true } );
  } catch ( error: any ) {
    return NextResponse.json( { error : error.message }, { status : 500 } );
  }
}
