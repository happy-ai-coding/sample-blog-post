import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from '@/features/auth/lib/auth';

export async function middleware(request: NextRequest) {
  const session = await auth();
  const { pathname } = request.nextUrl;

  // Public routes that don't require authentication
  const publicRoutes = [
    '/',
    '/blog',
    '/about',
    '/contact',
    '/auth/signin',
    '/auth/signup',
    '/auth/error',
    '/api/auth',
  ];

  // Check if the route is public or starts with public path
  const isPublicRoute = publicRoutes.some(route => 
    pathname === route || pathname.startsWith(route + '/') || pathname.startsWith('/api/auth/')
  );

  // Allow public routes and blog posts
  if (isPublicRoute || pathname.match(/^\/blog\/[^\/]+$/)) {
    return NextResponse.next();
  }

  // Redirect to signin if not authenticated
  if (!session) {
    const signInUrl = new URL('/auth/signin', request.url);
    signInUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(signInUrl);
  }

  // Handle first login redirect for password change
  if (session.user.isFirstLogin && !pathname.startsWith('/auth/change-password')) {
    return NextResponse.redirect(new URL('/auth/change-password', request.url));
  }

  // Role-based access control
  const userRole = session.user.role;

  // Admin routes
  if (pathname.startsWith('/admin')) {
    if (userRole !== 'ADMIN') {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
  }

  // Writer routes (writers can access their own content)
  if (pathname.startsWith('/dashboard') || pathname.startsWith('/write')) {
    if (userRole === 'READER') {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public images
     */
    '/((?!_next/static|_next/image|favicon.ico|images|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};