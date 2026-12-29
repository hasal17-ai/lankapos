import type { Metadata } from 'next';
import { Bodoni_Moda, Inter, Red_Hat_Mono } from 'next/font/google';
import './globals.css';
import { POSProvider } from '@/lib/pos-store';
import { AppShell } from '@/components/AppShell';

const bodoniModa = Bodoni_Moda({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-bodoni-moda',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const redHatMono = Red_Hat_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-red-hat-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Velvet Roast — Artisan Coffee Shop POS',
  description:
    'Artisan coffee shop point-of-sale system with fast espresso checkout, drink modifiers, inventory management, 58mm thermal receipts, and daily reports.',
  openGraph: {
    title: 'Velvet Roast — Artisan Coffee Shop POS',
    description:
      'Artisan coffee shop point-of-sale system with fast espresso checkout, drink modifiers, inventory management, 58mm thermal receipts, and daily reports.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Velvet Roast — Artisan Coffee Shop POS',
    description:
      'Artisan coffee shop point-of-sale system with fast espresso checkout, drink modifiers, inventory management, 58mm thermal receipts, and daily reports.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${bodoniModa.variable} ${inter.variable} ${redHatMono.variable} dark`}
    >
      <body
        className="font-body bg-night text-text-light antialiased overflow-x-hidden selection:bg-accent/35 selection:text-cream"
        suppressHydrationWarning
      >
        <POSProvider>
          <AppShell>{children}</AppShell>
        </POSProvider>
      </body>
    </html>
  );
}
