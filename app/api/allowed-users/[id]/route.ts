import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { getDb } from '@/lib/db';
import { ObjectId } from 'mongodb';

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession( authOptions );
  
  if ( !session?.user?.email ) {
    return NextResponse.json( { error : 'Unauthorized' }, { status : 401 } );
  }

  try {
    const id = params.id;
    if ( !id ) {
      return NextResponse.json( { error : 'ID is required' }, { status : 400 } );
    }

    const db = await getDb();
    const collection = db.collection( 'allowed_users' );

    // Make sure users don't delete themselves
    const targetUser = await collection.findOne( { _id : new ObjectId( id ) } );
    if ( targetUser && targetUser.email === session.user.email ) {
      return NextResponse.json( { error : 'Cannot delete your own access' }, { status : 400 } );
    }

    const result = await collection.deleteOne( { _id : new ObjectId( id ) } );

    if ( result.deletedCount === 0 ) {
      return NextResponse.json( { error : 'User not found' }, { status : 404 } );
    }

    return NextResponse.json( { success : true } );
  } catch ( error ) {
    console.error( 'Error deleting allowed user:', error );
    
    return NextResponse.json( { error : 'Internal Server Error' }, { status : 500 } );
  }
}
