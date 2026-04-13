import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

const isProtectedRoute = createRouteMatcher([
  '/library(.*)',
  '/saved(.*)',
  '/upload(.*)',
  '/settings(.*)',
  '/onboarding(.*)',
  '/api/assets(.*)',
  '/api/ai-search(.*)',
  '/api/upload(.*)',
  '/api/stripe(.*)',
  '/api/profile(.*)',
  '/api/saves(.*)',
  '/api/mcp(.*)',
])

// These must NEVER be protected — Clerk needs them open
const isPublicRoute = createRouteMatcher([
  '/',
  '/login(.*)',
  '/signup(.*)',
  '/learn(.*)',
  '/api/stripe/webhook',
])

export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req) && isProtectedRoute(req)) {
    await auth.protect()
  }
  return NextResponse.next()
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
