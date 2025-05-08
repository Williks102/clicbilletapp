import type { Metadata } from 'next';
// import { BUYER_DASHBOARD_CONFIG } from '@/lib/mockData'; // No longer needed here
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
      // navItems={BUYER_DASHBOARD_CONFIG.sidebarNav} // Removed
      currentUserRole="buyer"
      pageTitle="Your Event Hub"
    >
      {children}
    </DashboardShell>
  );
}