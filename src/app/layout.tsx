import { Suspense } from 'react'
import type { Metadata, Viewport } from 'next'
import { Chakra_Petch, Hanken_Grotesk, IBM_Plex_Mono } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'
import { dark } from '@clerk/ui/themes'
import { Navbar } from '@/components/navbar'
import { SiteFooter } from '@/components/site-footer'
import { ToastProvider } from '@/components/ui/toast'
import { ToastFromParams } from '@/components/toast-from-params'
import './globals.css'

const display = Chakra_Petch({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
})

const body = Hanken_Grotesk({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})

const mono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Plinth Alley — Car Concept & Voting Platform',
  description: 'Build a portfolio of your car concept renders, then put the tough calls to a vote.',
}

export const viewport: Viewport = {
  themeColor: '#0b0f1a',
  colorScheme: 'dark',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col antialiased">
        <ClerkProvider
          afterSignOutUrl="/"
          appearance={{
            theme: dark,
            variables: {
              colorPrimary: 'oklch(0.87 0.09 210)',
              colorForeground: 'oklch(0.94 0.008 240)',
              colorMutedForeground: 'oklch(0.66 0.018 245)',
              colorPrimaryForeground: 'oklch(0.17 0.014 250)',
              colorBackground: 'oklch(0.155 0.014 250)',
              colorInput: 'oklch(0.22 0.018 245)',
              colorInputForeground: 'oklch(0.94 0.008 240)',
              colorDanger: 'oklch(0.63 0.25 25)',
              borderRadius: '1rem',
              fontFamily: 'var(--font-body)',
            },
            elements: {
              card: { border: '1px solid oklch(0.33 0.022 243)', boxShadow: 'none' },
            },
          }}
        >
          <ToastProvider>
            <Navbar />
            <main className="container flex-1 py-6 sm:py-8">{children}</main>
            <SiteFooter />
            <Suspense fallback={null}>
              <ToastFromParams />
            </Suspense>
          </ToastProvider>
        </ClerkProvider>
      </body>
    </html>
  )
}
