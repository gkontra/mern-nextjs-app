import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySession } from '@/lib/auth/session';

const LOGIN_PATH = '/login';

const loginUrl = (request: NextRequest): URL => {
  const { pathname, search } = request.nextUrl;
  const url = new URL(LOGIN_PATH, request.url);
  if (pathname !== '/') {
    url.searchParams.set('next', `${pathname}${search}`);
  }
  return url;
};

export default async function proxy(request: NextRequest) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (await verifySession(token)) {
    return NextResponse.next();
  }

  const response =
    request.nextUrl.pathname === LOGIN_PATH ? NextResponse.next() : NextResponse.redirect(loginUrl(request));
  if (token) {
    response.cookies.delete(SESSION_COOKIE);
  }
  return response;
}

export const config = {
  matcher: '/((?!_next/|__nextjs|.*\\..*).*)',
};
