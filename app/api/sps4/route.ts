export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = await getDb();
    const reports = await db
      .collection( 'implementasi_sps4' )
      .find( {} )
      .sort( { report_date : -1, created_at : -1 } )
      .toArray();

    const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL?.replace( /\/$/, '' ) || '';
    const transformUrl = ( url: string ) => {
      if ( !url ) return url;
      const uploadsIndex = url.indexOf( '/uploads/' );
      if ( uploadsIndex !== -1 ) {
        return `${R2_PUBLIC_URL}${url.substring( uploadsIndex )}`;
      }
      
      return url;
    };

    // Map _id to id for frontend compatibility, and transform upload URLs
    const data = reports.map( ( r ) => ( {
      ...r,
      id                       : r._id.toString(),
      _id                      : undefined,
      safety_flyer_evidences   : ( r.safety_flyer_evidences || [] ).map( transformUrl ),
      star_rating_evidence     : r.star_rating_evidence ? transformUrl( r.star_rating_evidence ) : null,
      sps4_execution_evidences : ( r.sps4_execution_evidences || [] ).map( transformUrl ),
    } ) );

    return NextResponse.json( { data } );
  } catch ( error: any ) {
    console.error( 'Error fetching SPS4 reports:', error );
    
    return NextResponse.json(
      { error : error.message || 'Failed to fetch SPS4 reports' },
      { status : 500 }
    );
  }
}

export async function POST( request: Request ) {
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

    if ( !report_date || !shift || !report_number || !subject || !address || !officer_1 || !post || !team || !reported_via ) {
      return NextResponse.json(
        { error : 'Missing required fields' },
        { status : 400 }
      );
    }

    const db = await getDb();
    const doc = {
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
      created_at : new Date(),
    };

    const result = await db.collection( 'implementasi_sps4' ).insertOne( doc );

    return NextResponse.json( {
      data    : { ...doc, id : result.insertedId.toString() },
      success : true,
    } );
  } catch ( error: any ) {
    console.error( 'Error creating SPS4 report:', error );
    
    return NextResponse.json(
      { error : error.message || 'Failed to create SPS4 report' },
      { status : 500 }
    );
  }
}
