import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

const publicPages = ['/login', '/sps4/new', '/material-usage/new', '/api/upload', '/privacy-policy'];
const publicApiPostRoutes = ['/api/sps4', '/api/material-usage'];

export default withAuth(
  function middleware( req ) {
    return NextResponse.next();
  },
  {
    callbacks : {
      authorized : ( { req, token } ) => {
        const path = req.nextUrl.pathname;

        // Allow public pages
        if ( publicPages.includes( path ) ) {
          return true;
        }

        // Allow POST requests to specific API routes
        if ( req.method === 'POST' && publicApiPostRoutes.some( ( route ) => path.startsWith( route ) ) ) {
          return true;
        }

        // Require auth for everything else
        return !!token;
      },
    },
    pages : {
      signIn : '/login',
      error  : '/login',
    },
  }
);

export const config = {
  matcher : [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, icon.png, icon.svg, apple-icon.png, apple-icon.jpg (favicon files)
     */
    '/((?!_next/static|_next/image|favicon.ico|icon.*|apple-icon.*).*)',
  ],
};
