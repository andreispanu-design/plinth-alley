import { Suspense } from 'react'
import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, DM_Sans } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'
import { Analytics } from '@vercel/analytics/next'
import { Navbar } from '@/components/navbar'
import { SiteFooter } from '@/components/site-footer'
import { ToastProvider } from '@/components/ui/toast'
import { ToastFromParams } from '@/components/toast-from-params'
import './globals.css'

const display = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['600', '800'],
  variable: '--font-display',
  display: 'swap',
})

const body = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Plinth Alley — Where emerging artists get seen',
  description:
    'Share your art, build a portfolio, and let the community weigh in on the pieces you can’t decide between.',
  // Indexable by search engines, but marked "not for AI training" (noai tags +
  // TDMRep, the EU machine-readable text-and-data-mining opt-out).
  robots: 'index, follow, noai, noimageai',
  other: {
    'tdm-reservation': '1',
    'tdm-policy': 'https://plinthalley.com/terms#no-ai',
  },
}

export const viewport: Viewport = {
  themeColor: '#F7F5F0',
  colorScheme: 'light',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col antialiased">
        <ClerkProvider
          afterSignOutUrl="/"
          appearance={{
            variables: {
              colorPrimary: '#2F5BFF',
              colorForeground: '#1B1816',
              colorMutedForeground: '#5A5148',
              colorPrimaryForeground: '#FFFFFF',
              colorBackground: '#FFFFFF',
              colorInput: '#FFFFFF',
              colorInputForeground: '#1B1816',
              colorDanger: '#C2412D',
              colorNeutral: '#1B1816',
              borderRadius: '0.625rem',
              fontFamily: 'var(--font-body)',
            },
            elements: {
              card: { border: '1px solid #E6E2DA', boxShadow: 'none' },
            },
          }}
        >
          <ToastProvider>
            <Navbar />
            <main className="container max-w-[1152px] flex-1 py-6 sm:py-8">{children}</main>
            <SiteFooter />
            <Suspense fallback={null}>
              <ToastFromParams />
            </Suspense>
          </ToastProvider>
        </ClerkProvider>
        {/* Cookieless page-view analytics; only reports on Vercel deployments. */}
        <Analytics />
      </body>
    </html>
  )
}
