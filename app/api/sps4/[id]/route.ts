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
      .collection( 'implementasi_sps4' )
      .findOne( { _id : new ObjectId( id ) } );

    if ( !doc ) {
      return NextResponse.json( { error : 'Report not found' }, { status : 404 } );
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

    const db = await getDb();
    const result = await db.collection( 'implementasi_sps4' ).findOneAndUpdate(
      { _id : new ObjectId( id ) },
      {
        $set : {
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
        },
      },
      { returnDocument : 'after' }
    );

    if ( !result ) {
      return NextResponse.json( { error : 'Report not found' }, { status : 404 } );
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
    await db.collection( 'implementasi_sps4' ).deleteOne( { _id : new ObjectId( id ) } );
    
    return NextResponse.json( { success : true } );
  } catch ( error: any ) {
    return NextResponse.json( { error : error.message }, { status : 500 } );
  }
}
