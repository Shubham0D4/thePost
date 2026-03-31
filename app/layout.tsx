import type { Metadata } from 'next'
import { Syne, Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { Toaster } from 'sonner'

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-syne',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'thePost — Writing for the Cosmos',
    template: '%s | thePost',
  },
  description:
    'A premium space-themed blogging platform for writers who are out of this world. Publish your thoughts to the cosmos.',
  keywords: ['blog', 'writing', 'publishing', 'space', 'articles'],
  authors: [{ name: 'thePost' }],
  creator: 'thePost',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://thepost.app',
    siteName: 'thePost',
    title: 'thePost — Writing for the Cosmos',
    description: 'A premium space-themed blogging platform.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'thePost',
    description: 'A premium space-themed blogging platform.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${syne.variable} ${inter.variable} ${jetbrainsMono.variable} dark`}>
      <body className="bg-void text-text-primary font-body antialiased selection:bg-nebula/30 selection:text-star">
        {children}
        <Toaster
          theme="dark"
          toastOptions={{
            style: {
              background: '#0d0d14',
              border: '1px solid #1e1e30',
              color: '#e8e8f0',
            },
          }}
        />
      </body>
    </html>
  )
}
