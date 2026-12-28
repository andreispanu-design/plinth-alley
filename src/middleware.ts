import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

const isProtectedRoute = createRouteMatcher([
  '/studio(.*)',
  '/upload(.*)',
  '/onboarding(.*)',
  '/api/upload(.*)',
  '/dashboard(.*)',
])

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect()
  }
})

// Only _next/static and _next/image are excluded — every other path, including
// ones that look like static assets (favicon.ico, *.png, ...) but don't
// actually exist, still runs through clerkMiddleware. Without this, a request
// for a nonexistent asset path falls through to the [username] catch-all
// route, which calls auth() — and auth() throws if clerkMiddleware never ran
// for that request, turning a plain 404 into a 500.
export const config = {
  matcher: [
    '/((?!_next/static|_next/image).*)',
    '/(api|trpc)(.*)',
    '/__clerk/:path*',
  ],
}
