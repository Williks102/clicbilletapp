
import type { Metadata } from 'next';
import { Geist } from 'next/font/google'; 
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { BottomNavigationBar } from '@/components/layout/BottomNavigationBar';
import { AuthProvider } from '@/hooks/useAuth';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

const geist = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'EventConnect', // Will be overridden by specific pages like PassPro on homepage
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
        <AuthProvider> {/* Wrap children with AuthProvider */}
          <FirebaseErrorListener />
          <div className="flex-grow pb-16 md:pb-0"> {/* Add padding-bottom for mobile to avoid overlap with bottom nav */}
            {children}
          </div>
          <Toaster />
          <BottomNavigationBar />
        </AuthProvider>
      </body>
    </html>
  );
}
