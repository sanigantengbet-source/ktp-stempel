import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  weight: ['400', '500', '600'],
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#f7f6fc',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'Stempel KTP — Watermark KTP Lokal di Browser',
  description:
    'Alat watermark KTP diagonal 100% lokal di browser. Tambahkan keperluan, penerima, dan tanggal tanpa mengirim foto ke server.',
  openGraph: {
    title: 'Stempel KTP — Watermark KTP Lokal di Browser',
    description:
      'Alat watermark KTP diagonal 100% lokal di browser. Tambahkan keperluan, penerima, dan tanggal tanpa mengirim foto ke server.',
    type: 'website',
    locale: 'id_ID',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Stempel KTP — Watermark KTP Lokal di Browser',
    description:
      'Alat watermark KTP diagonal 100% lokal di browser. Tambahkan keperluan, penerima, dan tanggal tanpa mengirim foto ke server.',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Stempel KTP',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        className="font-sans antialiased bg-[#F7F6FC] text-[#1E1A38] min-h-screen"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
