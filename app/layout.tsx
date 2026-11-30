import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Noto_Sans } from 'next/font/google'
import './globals.css'
import 'leaflet/dist/leaflet.css'

const noto = Noto_Sans({
  subsets: ['latin', 'devanagari'],
  variable: '--font-noto',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'VaaniSetu — One voice, every right',
  description: 'Voice-first help for public services, benefits, documents, ration, legal steps and scam safety in Indian languages.',
  applicationName: 'VaaniSetu',
  generator: 'v0.app',
  openGraph: {
    title: 'VaaniSetu — One voice, every right',
    description: 'Bolti Bhasha, Badalta Bharat. Speak in your language to explore civic services.',
    type: 'website',
  },

  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  colorScheme: 'light',
  themeColor: '#FFFBF5',
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="hi" className={noto.variable}>
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
