import type { Metadata, Viewport } from 'next'
import { Poppins } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/lib/context/AuthContext'
import { TripProvider } from '@/lib/context/TripContext'
import { ToastProvider } from '@/components/ui/Toast'

const poppins = Poppins({
  weight: ['300', '400', '500', '600', '700', '800'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-poppins',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: {
    default: 'BagitUp — AI-Powered Travel Planner',
    template: '%s | BagitUp',
  },
  description:
    'Plan your perfect trip with AI-powered itineraries, smart packing lists, and local intelligence — all in one beautiful Gen-Z app.',
  keywords: ['travel', 'planning', 'packing', 'AI', 'itinerary', 'Groq', 'travel planner', 'Gen-Z'],
  authors: [{ name: 'BagitUp' }],
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'BagitUp',
  },
  openGraph: {
    type: 'website',
    siteName: 'BagitUp',
    title: 'BagitUp — AI-Powered Travel Planner',
    description: 'Plan your perfect trip with AI-powered itineraries and local intelligence',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BagitUp — AI-Powered Travel Planner',
    description: 'Plan your perfect trip with AI-powered itineraries and local intelligence',
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#016B61' },
    { media: '(prefers-color-scheme: dark)',  color: '#0D1117' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={poppins.variable} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.svg" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased font-sans bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-50">
        <AuthProvider>
          <TripProvider>
            <ToastProvider>
              {children}
            </ToastProvider>
          </TripProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
