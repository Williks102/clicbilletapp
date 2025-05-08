import type { Metadata } from 'next';
// import { ADMIN_DASHBOARD_CONFIG } from '@/lib/mockData'; // No longer needed here
import { DashboardShell } from '@/components/layout/DashboardShell';

export const metadata: Metadata = {
  title: 'Admin Dashboard - EventConnect',
  description: 'Manage users, events, and platform settings.',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShell 
      // navItems={ADMIN_DASHBOARD_CONFIG.sidebarNav} // Removed
      currentUserRole="admin"
      pageTitle="Admin Dashboard"
    >
      {children}
    </DashboardShell>
  );
}