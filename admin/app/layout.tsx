import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SharesOrbit Broker Console',
  description: 'A broker workspace for reviewing and processing investor instructions.',
  applicationName: 'SharesOrbit Broker Console',
}

export const viewport: Viewport = {
  colorScheme: 'dark light',
  themeColor: '#001316',
  userScalable: true,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}
