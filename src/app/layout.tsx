
import type { Metadata } from 'next';
import { Geist } from 'next/font/google'; // Use Geist directly
import './globals.css';
import { Toaster } from '@/components/ui/toaster'; // Added Toaster

const geist = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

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
      <body className={`${geist.variable} font-sans antialiased flex flex-col min-h-screen`}>
        <div className="flex-grow">
          {children}
        </div>
        <Toaster />
      </body>
    </html>
  );
}

