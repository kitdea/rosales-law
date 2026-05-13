import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Rosales Law',
  description: 'Filipino law firm',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
