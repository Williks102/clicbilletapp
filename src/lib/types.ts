
import type { LucideIcon } from 'lucide-react';

export type UserRole = 'admin' | 'promoter' | 'buyer';

export interface User {
  id: string; // Firebase UID
  uid?: string; // Explicitly Firebase UID, can be same as id
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
}

export interface EventCategory {
  id: string;
  name: string;
  iconName?: string; // Store the name of the Lucide icon
}

export interface Event {
  id: string;
  name: string;
  date: string; // ISO string format for date and time
  location: string;
  description: string;
  promoterId: string; // This will be the Firebase UID of the promoter
  promoterName?: string; // Denormalized for convenience
  imageUrl: string;
  category: string; // Category name or ID
  isPublished?: boolean;
  slug?: string; // For user-friendly URLs
}

export interface TicketType {
  id: string;
  eventId: string;
  name: string; // e.g., "General Admission", "VIP"
  price: number;
  quantity: number; // Total available
  sold: number; // Number of tickets sold, will be 0 for new tickets
}

export interface OrderItem {
  ticketTypeId: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  buyerId: string; // Firebase UID of the buyer
  eventId: string;
  items: OrderItem[];
  totalAmount: number;
  orderDate: string; // ISO string format
  status: 'pending' | 'confirmed' | 'cancelled';
}

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  label?: string;
  disabled?: boolean;
  external?: boolean;
  items?: NavItem[]; // For sub-menus
}

export interface DashboardConfig {
  sidebarNav: NavItem[];
}

