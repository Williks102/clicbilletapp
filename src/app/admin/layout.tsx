
import type { Metadata } from 'next';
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
      dashboardType="admin"
      pageTitle="Admin Dashboard"
    >
      {children}
    </DashboardShell>
  );
}
