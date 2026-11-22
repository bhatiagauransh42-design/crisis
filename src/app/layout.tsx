import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/venom/ThemeProvider';
import { SymbioteBackground } from '@/components/venom/SymbioteBackground';
import { SymbioteCursor } from '@/components/venom/SymbioteCursor';

export const metadata: Metadata = {
  title: 'VENOM // Crisis Command Center',
  description: 'Confidential Crisis Case Management and Symbiote Progress Tracking System',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="antialiased selection:bg-[#6D28D9]/40 selection:text-white">
        <SymbioteBackground />
        <SymbioteCursor />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
