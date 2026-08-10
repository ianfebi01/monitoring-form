import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { getDb } from '@/lib/db';

export async function GET() {
  const session = await getServerSession( authOptions );
  
  if ( !session?.user?.email ) {
    return NextResponse.json( { error : 'Unauthorized' }, { status : 401 } );
  }

  try {
    const db = await getDb();
    const officers = await db.collection( 'officers' ).find().sort( { name : 1 } ).toArray();
    
    return NextResponse.json( officers );
  } catch ( error ) {
    console.error( 'Error fetching officers:', error );
    
return NextResponse.json( { error : 'Internal Server Error' }, { status : 500 } );
  }
}

export async function POST( request: Request ) {
  const session = await getServerSession( authOptions );
  
  if ( !session?.user?.email ) {
    return NextResponse.json( { error : 'Unauthorized' }, { status : 401 } );
  }

  try {
    const { name } = await request.json();

    if ( !name || name.trim() === '' ) {
      return NextResponse.json( { error : 'Name is required' }, { status : 400 } );
    }

    const db = await getDb();
    const collection = db.collection( 'officers' );

    // Check if exists (case insensitive)
    const existing = await collection.findOne( { name : { $regex : new RegExp( `^${name.trim()}$`, 'i' ) } } );
    if ( existing ) {
      return NextResponse.json( { error : 'Officer already exists' }, { status : 400 } );
    }

    const newOfficer = {
      name      : name.trim(),
      createdAt : new Date()
    };

    const result = await collection.insertOne( newOfficer );

    return NextResponse.json( { success : true, officer : { ...newOfficer, _id : result.insertedId } } );
  } catch ( error ) {
    console.error( 'Error adding officer:', error );
    
return NextResponse.json( { error : 'Internal Server Error' }, { status : 500 } );
  }
}
