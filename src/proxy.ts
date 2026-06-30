import { NextResponse, type NextRequest } from 'next/server'

export function proxy(req: NextRequest) {
  const hasSession = req.cookies.has('session')
  if (!hasSession) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/settings/:path*', '/tasks/:path*'],
}
