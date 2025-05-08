import type { Metadata } from 'next';
// import { PROMOTER_DASHBOARD_CONFIG } from '@/lib/mockData'; // No longer needed here
import { DashboardShell } from '@/components/layout/DashboardShell';

export const metadata: Metadata = {
  title: 'Promoter Dashboard - EventConnect',
  description: 'Manage your events, tickets, and sales.',
};

export default function PromoterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShell 
      // navItems={PROMOTER_DASHBOARD_CONFIG.sidebarNav} // Removed
      currentUserRole="promoter"
      pageTitle="Promoter Dashboard"
    >
      {children}
    </DashboardShell>
  );
}