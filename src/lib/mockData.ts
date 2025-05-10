
import type { User, Event, TicketType, Order, EventCategory, NavItem } from './types';
import { Users as UsersIcon, ShoppingBag, Settings, BarChart3, CalendarDays, PlusCircle, ScanLine, Search, Ticket as TicketIcon, History, LayoutDashboard, UserCircle, LogOut, Shapes } from 'lucide-react';

// Note: Actual LucideIcon components (Music, Film etc.) are not directly imported here anymore for MOCK_CATEGORIES.
// They will be resolved using getIconComponentByName from iconMap.ts where needed.

// export const MOCK_CATEGORIES: EventCategory[] = [
//   { id: 'music-concerts', name: 'Music Concerts', iconName: 'Music' },
//   { id: 'film-festivals', name: 'Film Festivals', iconName: 'Film' },
//   { id: 'theatre-shows', name: 'Theatre Shows', iconName: 'Drama' },
//   { id: 'art-exhibitions', name: 'Art Exhibitions', iconName: 'Palette' },
//   { id: 'sports', name: 'Sports', iconName: 'Goal' },
//   { id: 'conferences', name: 'Conferences', iconName: 'Building2' },
// ];
  
export const MOCK_USERS: User[] = [
  { id: 'admin1', name: 'Admin User', email: 'admin@eventconnect.com', role: 'admin', avatarUrl: 'https://picsum.photos/seed/admin1/100/100' },
  { id: 'promoter1', name: 'Event Promoter Alice', email: 'alice@events.com', role: 'promoter', avatarUrl: 'https://picsum.photos/seed/promoter1/100/100' },
  { id: 'promoter2', name: 'Venue Promoter Bob', email: 'bob@venue.com', role: 'promoter', avatarUrl: 'https://picsum.photos/seed/promoter2/100/100' },
  { id: 'buyer1', name: 'Charlie Buyer', email: 'charlie@email.com', role: 'buyer', avatarUrl: 'https://picsum.photos/seed/buyer1/100/100' },
  { id: 'buyer2', name: 'Diana TicketLover', email: 'diana@email.com', role: 'buyer', avatarUrl: 'https://picsum.photos/seed/buyer2/100/100' },
];

const today = new Date();
const getDate = (daysOffset: number): string => {
  const date = new Date(today);
  date.setDate(today.getDate() + daysOffset);
  return date.toISOString();
};

export const MOCK_EVENTS: Event[] = [
  { 
    id: 'event1', name: 'Summer Music Fest', date: getDate(30), location: 'Central Park', 
    description: 'An amazing outdoor music festival featuring top artists. Enjoy a full day of music, food, and fun under the sun. Lineup includes The Lumineers, Vance Joy, and more.', 
    promoterId: 'promoter1', promoterName: 'Event Promoter Alice', 
    imageUrl: 'https://picsum.photos/seed/event1/600/400', category: 'Music Concerts', isPublished: true, slug: 'summer-music-fest'
  },
  { 
    id: 'event2', name: 'Indie Film Showcase', date: getDate(45), location: 'Art House Cinema', 
    description: 'Discover the best new independent films from around the world. Q&A sessions with directors and actors. A must-attend for cinephiles.', 
    promoterId: 'promoter2', promoterName: 'Venue Promoter Bob', 
    imageUrl: 'https://picsum.photos/seed/event2/600/400', category: 'Film Festivals', isPublished: true, slug: 'indie-film-showcase'
  },
  { 
    id: 'event3', name: 'Shakespeare in the Park: Hamlet', date: getDate(60), location: 'Open Air Theatre', 
    description: 'Experience the timeless tragedy of Hamlet performed under the stars. A classic production by the Royal Shakespeare Company.', 
    promoterId: 'promoter1', promoterName: 'Event Promoter Alice', 
    imageUrl: 'https://picsum.photos/seed/event3/600/400', category: 'Theatre Shows', isPublished: true, slug: 'hamlet-in-the-park'
  },
  { 
    id: 'event4', name: 'Modern Art Exhibition: Perspectives', date: getDate(15), location: 'City Art Gallery', 
    description: 'A curated collection of contemporary art from emerging artists. Explore various mediums and artistic expressions.', 
    promoterId: 'promoter2', promoterName: 'Venue Promoter Bob', 
    imageUrl: 'https://picsum.photos/seed/event4/600/400', category: 'Art Exhibitions', isPublished: false, slug: 'modern-art-perspectives' // unpublished
  },
   { 
    id: 'event5', name: 'Rock Legends Live', date: getDate(90), location: 'Arena Stadium', 
    description: 'A spectacular night with legendary rock bands. Non-stop hits and electrifying performances. Get your tickets now!', 
    promoterId: 'promoter1', promoterName: 'Event Promoter Alice', 
    imageUrl: 'https://picsum.photos/seed/event5/600/400', category: 'Music Concerts', isPublished: true, slug: 'rock-legends-live'
  },
];

export const MOCK_TICKET_TYPES: TicketType[] = [
  // Event 1 Tickets
  { id: 't1_event1', eventId: 'event1', name: 'General Admission', price: 50, quantity: 500, sold: 120 },
  { id: 't2_event1', eventId: 'event1', name: 'VIP Pass', price: 150, quantity: 100, sold: 30 },
  // Event 2 Tickets
  { id: 't1_event2', eventId: 'event2', name: 'Single Screening', price: 15, quantity: 200, sold: 80 },
  { id: 't2_event2', eventId: 'event2', name: 'Full Festival Pass', price: 75, quantity: 50, sold: 20 },
  // Event 3 Tickets
  { id: 't1_event3', eventId: 'event3', name: 'Standard Seat', price: 30, quantity: 300, sold: 150 },
  // Event 5 Tickets
  { id: 't1_event5', eventId: 'event5', name: 'Early Bird', price: 70, quantity: 200, sold: 50 },
  { id: 't2_event5', eventId: 'event5', name: 'Standard', price: 90, quantity: 1000, sold: 250 },
];

export const MOCK_ORDERS: Order[] = [
  { 
    id: 'order1', buyerId: 'buyer1', eventId: 'event1', 
    items: [{ ticketTypeId: 't1_event1', quantity: 2, unitPrice: 50 }], 
    totalAmount: 100, orderDate: getDate(-5), status: 'confirmed' 
  },
  { 
    id: 'order2', buyerId: 'buyer2', eventId: 'event2', 
    items: [{ ticketTypeId: 't2_event2', quantity: 1, unitPrice: 75 }], 
    totalAmount: 75, orderDate: getDate(-2), status: 'confirmed'
  },
  { 
    id: 'order3', buyerId: 'buyer1', eventId: 'event3', 
    items: [{ ticketTypeId: 't1_event3', quantity: 4, unitPrice: 30 }], 
    totalAmount: 120, orderDate: getDate(-10), status: 'confirmed'
  },
];

// Dashboard configurations
export const ADMIN_DASHBOARD_CONFIG: { sidebarNav: NavItem[] } = {
  sidebarNav: [
    { title: 'Overview', href: '/admin', icon: LayoutDashboard },
    { title: 'User Management', href: '/admin/users', icon: UsersIcon },
    { title: 'Event Management', href: '/admin/events', icon: CalendarDays },
    { title: 'Category Management', href: '/admin/categories', icon: Shapes },
    { title: 'Platform Settings', href: '/admin/settings', icon: Settings },
  ],
};

export const PROMOTER_DASHBOARD_CONFIG: { sidebarNav: NavItem[] } = {
  sidebarNav: [
    { title: 'Overview', href: '/promoter', icon: LayoutDashboard },
    { title: 'My Events', href: '/promoter/events', icon: CalendarDays },
    { title: 'Create Event', href: '/promoter/events/create', icon: PlusCircle },
    { title: 'Sales Analytics', href: '/promoter/analytics', icon: BarChart3 },
    { title: 'Scan Tickets', href: '/promoter/scan', icon: ScanLine },
    { title: 'Account Settings', href: '/promoter/settings', icon: Settings },
  ],
};

export const BUYER_DASHBOARD_CONFIG: { sidebarNav: NavItem[] } = {
  sidebarNav: [
    { title: 'Discover Events', href: '/buyer', icon: Search },
    { title: 'My Tickets', href: '/buyer/tickets', icon: TicketIcon }, // Assuming this page will be created
    { title: 'Order History', href: '/buyer/orders', icon: History },
    { title: 'Profile', href: '/buyer/profile', icon: UserCircle }, // Assuming this page will be created
  ],
};

export const USER_MENU_CONFIG: NavItem[] = [
    { title: 'Profile', href: '#', icon: UserCircle }, // Needs actual links per role
    { title: 'Settings', href: '#', icon: Settings }, // Needs actual links per role
    { title: 'Logout', href: '/login', icon: LogOut }, // Logout typically clears session and redirects to login
];

// Sample EventCategory data that would now come from Firestore
// This can be used for seeding the database if needed.
export const SAMPLE_FIRESTORE_CATEGORIES: EventCategory[] = [
  { id: 'music-concerts-seed', name: 'Music Concerts', iconName: 'Music' },
  { id: 'film-festivals-seed', name: 'Film Festivals', iconName: 'Film' },
  { id: 'theatre-shows-seed', name: 'Theatre Shows', iconName: 'Drama' },
  { id: 'art-exhibitions-seed', name: 'Art Exhibitions', iconName: 'Palette' },
  { id: 'sports-seed', name: 'Sports', iconName: 'Goal' },
  { id: 'conferences-seed', name: 'Conferences', iconName: 'Building2' },
  { id: 'workshops-seed', name: 'Workshops', iconName: 'Shapes' },
];
