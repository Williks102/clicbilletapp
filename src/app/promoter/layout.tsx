
import type { Metadata } from 'next';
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
      dashboardType="promoter"
      pageTitle="Promoter Dashboard"
    >
      {children}
    </DashboardShell>
  );
}
