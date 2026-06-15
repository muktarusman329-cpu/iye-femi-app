import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import ThemeProvider from '@/components/ThemeProvider';
import ToastProvider from '@/components/ToastProvider';
import ClientLayout from '@/components/ClientLayout';

const geistSans = localFont({
  src: './fonts/GeistVF.woff',
  variable: '--font-geist-sans',
  weight: '100 900',
});

export const metadata: Metadata = {
  title: 'Iya-Femi Restaurant – Fresh Food, Fast Delivery',
  description:
    'Order authentic Nigerian cuisine online from Iya-Femi Restaurant. Jollof rice, suya, swallow, soups & more — delivered fast in Lagos.',
  keywords: ['Nigerian food', 'food delivery', 'Lagos restaurant', 'jollof rice', 'Iya-Femi'],
  openGraph: {
    title: 'Iya-Femi Restaurant – Fresh Food, Fast Delivery',
    description: 'Authentic Nigerian cuisine delivered to your doorstep.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} antialiased`}>
        <ThemeProvider>
          <ToastProvider />
          <ClientLayout>{children}</ClientLayout>
        </ThemeProvider>
      </body>
    </html>
  );
}
