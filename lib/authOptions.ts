import { AuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';

const isProd = process.env.NODE_ENV === 'production';

export const authOptions: AuthOptions = {
  providers : [
    GoogleProvider( {
      clientId     : process.env.GOOGLE_CLIENT_ID || '',
      clientSecret : process.env.GOOGLE_CLIENT_SECRET || '',
    } ),
  ],
  session : {
    strategy : 'jwt',
    maxAge   : 30 * 24 * 60 * 60, // 30 days
  },
  callbacks : {
    async signIn( { profile } ) {
      if ( !profile?.email ) {
        return false;
      }
      
      try {
        // Dynamic import to avoid next-auth complaining about server-only code in some contexts
        const { getDb } = await import( '@/lib/db' );
        const db = await getDb();
        const allowedUsersCollection = db.collection( 'allowed_users' );
        
        const count = await allowedUsersCollection.countDocuments();
        
        // If collection is empty, the first user is automatically an admin
        if ( count === 0 ) {
          await allowedUsersCollection.insertOne( {
            email     : profile.email.toLowerCase(),
            role      : 'admin',
            createdAt : new Date(),
          } );
          
          return true;
        }
        
        // Otherwise, check if user exists
        const user = await allowedUsersCollection.findOne( { email : profile.email.toLowerCase() } );
        
        if ( !user ) {
          console.warn( `Blocked unauthorized login attempt from: ${profile.email}` );
          
          return false;
        }
        
        return true;
      } catch ( err ) {
        console.error( "Database error during signIn validation", err );
        
        return false;
      }
    },
    async jwt( { token, user } ) {
      if ( user ) {
        token.id = user.id;
      }
      
      return token;
    },
    async session( { session, token } ) {
      if ( session.user && token ) {
        ( session.user as any ).id = token.id;
      }
      
      return session;
    },
  },
  pages : {
    signIn : '/login',
    error  : '/login',
  },
};
