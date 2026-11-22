import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/venom/ThemeProvider';
import { SymbioteBackground } from '@/components/venom/SymbioteBackground';
import { SymbioteCursor } from '@/components/venom/SymbioteCursor';

export const viewport: Viewport = {
  themeColor: '#050507',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: 'VENOM // Crisis Command Center',
  description: 'Confidential Crisis Case Management and Symbiote Progress Tracking System',
  applicationName: 'VENOM CMS',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'VENOM CMS',
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="antialiased selection:bg-[#6D28D9]/40 selection:text-white overscroll-none">
        <SymbioteBackground />
        <SymbioteCursor />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
