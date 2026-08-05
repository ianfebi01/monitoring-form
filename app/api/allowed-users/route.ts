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
    const users = await db.collection( 'allowed_users' ).find().toArray();
    
    return NextResponse.json( users );
  } catch ( error ) {
    console.error( 'Error fetching allowed users:', error );
    
    return NextResponse.json( { error : 'Internal Server Error' }, { status : 500 } );
  }
}

export async function POST( request: Request ) {
  const session = await getServerSession( authOptions );
  
  if ( !session?.user?.email ) {
    return NextResponse.json( { error : 'Unauthorized' }, { status : 401 } );
  }

  try {
    const { email, role } = await request.json();

    if ( !email ) {
      return NextResponse.json( { error : 'Email is required' }, { status : 400 } );
    }

    const db = await getDb();
    const collection = db.collection( 'allowed_users' );

    // Check if exists
    const existing = await collection.findOne( { email : email.toLowerCase() } );
    if ( existing ) {
      return NextResponse.json( { error : 'User already allowed' }, { status : 400 } );
    }

    const newUser = {
      email     : email.toLowerCase(),
      role      : role || 'admin',
      createdAt : new Date()
    };

    const result = await collection.insertOne( newUser );

    return NextResponse.json( { success : true, user : { ...newUser, _id : result.insertedId } } );
  } catch ( error ) {
    console.error( 'Error adding allowed user:', error );
    
    return NextResponse.json( { error : 'Internal Server Error' }, { status : 500 } );
  }
}
