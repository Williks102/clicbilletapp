import type { Metadata } from 'next';
import { Geist } from 'next/font/google'; // Use Geist directly
import './globals.css';
import { Toaster } from '@/components/ui/toaster'; // Added Toaster

const geist = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

// Geist Mono can be removed if not explicitly used, or kept for consistency
// const geistMono = Geist_Mono({
//   variable: '--font-geist-mono',
//   subsets: ['latin'],
// });

export const metadata: Metadata = {
  title: 'EventConnect',
  description: 'Your ultimate ticketing marketplace.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geist.variable} font-sans antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
