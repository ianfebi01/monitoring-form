import { S3Client, PutBucketCorsCommand } from '@aws-sdk/client-s3';
import dotenv from 'dotenv';
import path from 'path';

// Load .env.local
dotenv.config( { path : path.resolve( process.cwd(), '.env.local' ) } );

const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_ENDPOINT = process.env.R2_ENDPOINT;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME;

async function setCors() {
  if ( !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_ENDPOINT || !R2_BUCKET_NAME ) {
    console.error( "Missing required environment variables" );
    process.exit( 1 );
  }

  const client = new S3Client( {
    region      : 'auto',
    endpoint    : R2_ENDPOINT,
    credentials : {
      accessKeyId     : R2_ACCESS_KEY_ID,
      secretAccessKey : R2_SECRET_ACCESS_KEY,
    },
    // R2 requires path style to be properly routed sometimes, though virtual hosted works occasionally
    // We'll set forcePathStyle: true just in case.
  } );

  const command = new PutBucketCorsCommand( {
    Bucket            : R2_BUCKET_NAME,
    CORSConfiguration : {
      CORSRules : [
        {
          AllowedHeaders : ['*'],
          AllowedMethods : ['GET', 'PUT', 'POST', 'DELETE', 'HEAD'],
          AllowedOrigins : ['*'],
          ExposeHeaders  : ['ETag'],
          MaxAgeSeconds  : 3600,
        },
      ],
    },
  } );

  try {
    await client.send( command );
    console.log( "✅ CORS policy successfully applied to bucket:", R2_BUCKET_NAME );
  } catch ( error ) {
    console.error( "❌ Failed to set CORS policy:" );
    console.error( error );
  }
}

setCors();
