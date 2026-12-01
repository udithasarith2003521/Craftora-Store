import type { Metadata } from 'next';
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from 'sonner';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-heading',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Craftora Store | Futuristic Digital Assets & Software',
    template: '%s | Craftora Store',
  },
  description: 'Download premier digital tools, UI templates, 3D assets, scripts, and software for next-generation creators and developers.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  openGraph: {
    title: 'Craftora Store | Futuristic Digital Assets & Software',
    description: 'Download premier digital tools, UI templates, 3D assets, scripts, and software.',
    siteName: 'Craftora Store',
    locale: 'en_US',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-bg-0 text-txt-0 antialiased">
        <div className="relative z-10 flex min-h-screen flex-col">
          {children}
        </div>

        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: 'rgb(var(--bg-2) / 0.92)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgb(var(--lime) / 0.3)',
              color: 'rgb(var(--txt-0))',
              boxShadow: '0 12px 40px rgb(0 0 0 / 0.6), 0 0 20px rgb(var(--lime) / 0.12)',
              fontFamily: 'var(--font-sans)',
            },
          }}
        />
      </body>
    </html>
  );
}
