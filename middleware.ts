import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Authentication middleware is currently commented out as requested.
// To re-enable authentication, uncomment the NextAuth middleware block below.

/*
import { withAuth } from "next-auth/middleware";

export default withAuth({
  callbacks: {
    authorized: ({ token }) => !!token,
  },
});
*/

export function middleware(request: NextRequest) {
  // Allow all requests through without authentication checks
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/upload (if public)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
