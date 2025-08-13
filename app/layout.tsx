import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'WeatherApp',
  description: 'WeatherApp is fast, accurate, and beautifully designed to keep you informed, anytime, anywhere.Ideal for daily use, travelers, and weather enthusiasts',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
