import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { SessionProvider } from 'next-auth/react';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from '@/shared/providers/ThemeProvider';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Sample Blog - Modern Blog Platform',
  description: 'A modern blog platform built with Next.js 15+ featuring authentication, role-based access, and content management',
  keywords: ['blog', 'nextjs', 'typescript', 'tailwind', 'prisma'],
  authors: [{ name: 'Sample Blog Team' }],
  creator: 'Sample Blog',
  publisher: 'Sample Blog',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_SITE_URL,
    title: 'Sample Blog - Modern Blog Platform',
    description: 'A modern blog platform built with Next.js 15+ featuring authentication, role-based access, and content management',
    siteName: 'Sample Blog',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sample Blog - Modern Blog Platform',
    description: 'A modern blog platform built with Next.js 15+ featuring authentication, role-based access, and content management',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider>
          <SessionProvider>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: 'var(--background)',
                  color: 'var(--foreground)',
                  border: '1px solid var(--border)',
                },
                success: {
                  iconTheme: {
                    primary: '#07DA65',
                    secondary: '#ffffff',
                  },
                },
                error: {
                  iconTheme: {
                    primary: '#ef4444',
                    secondary: '#ffffff',
                  },
                },
              }}
            />
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}