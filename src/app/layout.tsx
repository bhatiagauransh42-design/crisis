import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/venom/ThemeProvider';

export const metadata: Metadata = {
  title: 'CRISIS | Case Registry & Intervention System',
  description: 'Digital Case Management and Progress Tracking Dashboard for Crisis Operations',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="antialiased selection:bg-[#d71920]/30 selection:text-white">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
