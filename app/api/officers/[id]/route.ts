import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { getDb } from '@/lib/db';
import { ObjectId } from 'mongodb';

export async function PUT( request: Request, { params }: { params: { id: string } } ) {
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

    // Check if another officer has the same name
    const existing = await collection.findOne( { 
      name : { $regex : new RegExp( `^${name.trim()}$`, 'i' ) },
      _id  : { $ne : new ObjectId( params.id ) } 
    } );
    
    if ( existing ) {
      return NextResponse.json( { error : 'Another officer with this name already exists' }, { status : 400 } );
    }

    const result = await collection.updateOne(
      { _id : new ObjectId( params.id ) },
      { $set : { name : name.trim(), updatedAt : new Date() } }
    );

    if ( result.matchedCount === 0 ) {
      return NextResponse.json( { error : 'Officer not found' }, { status : 404 } );
    }

    return NextResponse.json( { success : true } );
  } catch ( error ) {
    console.error( 'Error updating officer:', error );
    
return NextResponse.json( { error : 'Internal Server Error' }, { status : 500 } );
  }
}

export async function DELETE( request: Request, { params }: { params: { id: string } } ) {
  const session = await getServerSession( authOptions );
  
  if ( !session?.user?.email ) {
    return NextResponse.json( { error : 'Unauthorized' }, { status : 401 } );
  }

  try {
    const db = await getDb();
    const collection = db.collection( 'officers' );

    const result = await collection.deleteOne( { _id : new ObjectId( params.id ) } );

    if ( result.deletedCount === 0 ) {
      return NextResponse.json( { error : 'Officer not found' }, { status : 404 } );
    }

    return NextResponse.json( { success : true } );
  } catch ( error ) {
    console.error( 'Error deleting officer:', error );
    
return NextResponse.json( { error : 'Internal Server Error' }, { status : 500 } );
  }
}
