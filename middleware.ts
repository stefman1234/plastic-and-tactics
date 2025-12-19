import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Simplified middleware for now - will add full auth protection later
export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // For now, just log protected routes
  // Full auth protection will be added after login/register pages are built
  if (
    path.startsWith('/admin') ||
    path.startsWith('/dashboard') ||
    path.startsWith('/profile')
  ) {
    // TODO: Add auth check here once NextAuth is fully configured
    // For now, allow all traffic during development
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/staff/:path*',
    '/dashboard/:path*',
    '/profile/:path*',
    '/orders/:path*',
    '/bookings/:path*',
  ],
};
