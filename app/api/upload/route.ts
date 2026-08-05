import { NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_ENDPOINT = process.env.R2_ENDPOINT;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME;
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL;

export async function POST( request: Request ) {
  try {
    const { files } = await request.json();
    
    if ( !files || !Array.isArray( files ) || files.length === 0 ) {
      return NextResponse.json(
        { error : 'No files array provided in JSON body' },
        { status : 400 }
      );
    }

    if ( !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_ENDPOINT || !R2_BUCKET_NAME || !R2_PUBLIC_URL ) {
      console.error( "Missing R2 environment variables" );
      
      return NextResponse.json(
        { error : 'R2 storage is not configured properly on the server.' },
        { status : 500 }
      );
    }

    const s3Client = new S3Client( {
      region      : 'auto',
      endpoint    : R2_ENDPOINT,
      credentials : {
        accessKeyId     : R2_ACCESS_KEY_ID,
        secretAccessKey : R2_SECRET_ACCESS_KEY,
      },
    } );

    const result = [];

    for ( const file of files ) {
      const uniqueSuffix = `${Date.now()}-${Math.round( Math.random() * 1e9 )}`;
      const safeName = file.filename.replace( /[^a-zA-Z0-9.-]/g, '_' );
      const objectKey = `uploads/${uniqueSuffix}_${safeName}`;

      const command = new PutObjectCommand( {
        Bucket      : R2_BUCKET_NAME,
        Key         : objectKey,
        ContentType : file.contentType,
      } );

      const presignedUrl = await getSignedUrl( s3Client, command, { expiresIn : 3600 } );
      const publicUrl = `${R2_PUBLIC_URL.replace( /\/$/, '' )}/${objectKey}`;

      result.push( {
        filename : file.filename,
        presignedUrl,
        publicUrl,
      } );
    }

    return NextResponse.json( { files : result, success : true } );
  } catch ( error: any ) {
    console.error( 'Error generating presigned URLs:', error );
    
    return NextResponse.json(
      { error : error.message || 'Failed to generate presigned URLs' },
      { status : 500 }
    );
  }
}
