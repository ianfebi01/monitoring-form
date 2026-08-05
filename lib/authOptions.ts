import { AuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';

const isProd = process.env.NODE_ENV === 'production';

export const authOptions: AuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async signIn({ profile }) {
      if (!profile?.email) {
        return false;
      }
      // Note: for this admin panel, we can allow ANY Google authenticated user
      // Or you can restrict to a specific domain or email list here:
      // if (!profile.email.endsWith('@yourdomain.com')) return false;
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token) {
        (session.user as any).id = token.id;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
};
