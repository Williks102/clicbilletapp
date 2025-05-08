import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Ticket } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Checkout - EventConnect',
  description: 'Complete your ticket purchase securely.',
};

export default function CheckoutLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-background to-secondary/30">
      <header className="container mx-auto py-6 px-4 md:px-6 border-b shadow-sm">
        <div className="flex justify-center items-center"> {/* Centered for focus */}
          <Link href="/" className="flex items-center gap-2">
            <Ticket className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">EventConnect</h1>
          </Link>
        </div>
      </header>
      <main className="flex-grow container mx-auto py-8 md:py-12 px-4 md:px-6 flex justify-center">
        <div className="w-full max-w-3xl"> {/* Max width for content area */}
          {children}
        </div>
      </main>
      <footer className="container mx-auto py-8 px-4 md:px-6 border-t">
        <div className="text-center">
          <p className="text-muted-foreground">&copy; {new Date().getFullYear()} EventConnect. All rights reserved. Secure Checkout.</p>
        </div>
      </footer>
    </div>
  );
}
