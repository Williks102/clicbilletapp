
import type { Metadata } from 'next';
import { DashboardShell } from '@/components/layout/DashboardShell';

export const metadata: Metadata = {
  title: 'My Dashboard - EventConnect',
  description: 'Discover events, manage your tickets, and view order history.',
};

export default function BuyerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShell 
      dashboardType="buyer"
      pageTitle="Your Event Hub"
    >
      {children}
    </DashboardShell>
  );
}
