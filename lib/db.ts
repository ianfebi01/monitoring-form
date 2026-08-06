import { MongoClient, Db } from 'mongodb';

if ( !process.env.MONGODB_URI && process.env.NODE_ENV === 'production' ) {
  throw new Error( 'Please define the MONGODB_URI environment variable. If using Vercel, ensure the MongoDB Atlas integration is connected.' );
}

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || 'monitoring_form';

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

declare global {
   
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

if ( process.env.NODE_ENV === 'development' ) {
  // In development, use a global variable so the client is not recreated on every HMR
  if ( !global._mongoClientPromise ) {
    client = new MongoClient( MONGODB_URI );
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient( MONGODB_URI );
  clientPromise = client.connect();
}

export default clientPromise;

export async function getDb(): Promise<Db> {
  const client = await clientPromise;
  
  return client.db( MONGODB_DB_NAME );
}
