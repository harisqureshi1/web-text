import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Webcam OCR - Extract Text from Camera',
  description: 'Extract text from your webcam in real-time',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

