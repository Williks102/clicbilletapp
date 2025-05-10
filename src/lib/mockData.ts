
import type { User, Event, TicketType, Order, EventCategory, NavItem } from './types';
import { Users as UsersIcon, ShoppingBag, Settings, BarChart3, CalendarDays, PlusCircle, ScanLine, Search, Ticket as TicketIcon, History, LayoutDashboard, UserCircle, LogOut, Shapes, Edit3, UserCog } from 'lucide-react'; 

// Note: MOCK_ORDERS and MOCK_TICKET_TYPES are removed as these will be handled by Firestore services.
// MOCK_EVENTS and MOCK_USERS are kept for now for pages not yet fully migrated (e.g., admin/promoter overviews if they still use them).
  
export const MOCK_USERS: User[] = [
  { id: 'mockAdminUid1', name: 'Admin User', email: 'admin@eventconnect.com', role: 'admin', avatarUrl: 'https://picsum.photos/seed/admin1/100/100' },
  { id: 'mockPromoterUid1', name: 'Event Promoter Alice', email: 'alice@events.com', role: 'promoter', avatarUrl: 'https://picsum.photos/seed/promoter1/100/100' },
  { id: 'mockPromoterUid2', name: 'Venue Promoter Bob', email: 'bob@venue.com', role: 'promoter', avatarUrl: 'https://picsum.photos/seed/promoter2/100/100' },
  { id: 'mockBuyerUid1', name: 'Charlie Buyer', email: 'charlie@email.com', role: 'buyer', avatarUrl: 'https://picsum.photos/seed/buyer1/100/100' },
  { id: 'mockBuyerUid2', name: 'Diana TicketLover', email: 'diana@email.com', role: 'buyer', avatarUrl: 'https://picsum.photos/seed/buyer2/100/100' },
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
    promoterId: 'mockPromoterUid1', promoterName: 'Event Promoter Alice', 
    imageUrl: 'https://picsum.photos/seed/event1/600/400', category: 'Music Concerts', isPublished: true, slug: 'summer-music-fest'
  },
  { 
    id: 'event2', name: 'Indie Film Showcase', date: getDate(45), location: 'Art House Cinema', 
    description: 'Discover the best new independent films from around the world. Q&A sessions with directors and actors. A must-attend for cinephiles.', 
    promoterId: 'mockPromoterUid2', promoterName: 'Venue Promoter Bob', 
    imageUrl: 'https://picsum.photos/seed/event2/600/400', category: 'Film Festivals', isPublished: true, slug: 'indie-film-showcase'
  },
  { 
    id: 'event3', name: 'Shakespeare in the Park: Hamlet', date: getDate(60), location: 'Open Air Theatre', 
    description: 'Experience the timeless tragedy of Hamlet performed under the stars. A classic production by the Royal Shakespeare Company.', 
    promoterId: 'mockPromoterUid1', promoterName: 'Event Promoter Alice', 
    imageUrl: 'https://picsum.photos/seed/event3/600/400', category: 'Theatre Shows', isPublished: true, slug: 'hamlet-in-the-park'
  },
  { 
    id: 'event4', name: 'Modern Art Exhibition: Perspectives', date: getDate(15), location: 'City Art Gallery', 
    description: 'A curated collection of contemporary art from emerging artists. Explore various mediums and artistic expressions.', 
    promoterId: 'mockPromoterUid2', promoterName: 'Venue Promoter Bob', 
    imageUrl: 'https://picsum.photos/seed/event4/600/400', category: 'Art Exhibitions', isPublished: false, slug: 'modern-art-perspectives' 
  },
   { 
    id: 'event5', name: 'Rock Legends Live', date: getDate(90), location: 'Arena Stadium', 
    description: 'A spectacular night with legendary rock bands. Non-stop hits and electrifying performances. Get your tickets now!', 
    promoterId: 'mockPromoterUid1', promoterName: 'Event Promoter Alice', 
    imageUrl: 'https://picsum.photos/seed/event5/600/400', category: 'Music Concerts', isPublished: true, slug: 'rock-legends-live'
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
    { title: 'Account Settings', href: '/promoter/settings', icon: UserCog }, 
  ],
};

export const BUYER_DASHBOARD_CONFIG: { sidebarNav: NavItem[] } = {
  sidebarNav: [
    { title: 'Discover Events', href: '/buyer', icon: Search },
    { title: 'My Tickets', href: '/buyer/tickets', icon: TicketIcon }, 
    { title: 'Order History', href: '/buyer/orders', icon: History },
    { title: 'Profile', href: '/buyer/profile', icon: UserCircle }, 
  ],
};

export const USER_MENU_CONFIG: NavItem[] = [
    { title: 'Profile', href: '#', icon: UserCircle }, 
    { title: 'Settings', href: '#', icon: Settings }, 
    { title: 'Logout', href: '#', icon: LogOut, action: () => {} }, 
];


export const SAMPLE_FIRESTORE_CATEGORIES: EventCategory[] = [
  { id: 'music-concerts-seed', name: 'Music Concerts', iconName: 'Music' },
  { id: 'film-festivals-seed', name: 'Film Festivals', iconName: 'Film' },
  { id: 'theatre-shows-seed', name: 'Theatre Shows', iconName: 'Drama' },
  { id: 'art-exhibitions-seed', name: 'Art Exhibitions', iconName: 'Palette' },
  { id: 'sports-seed', name: 'Sports', iconName: 'Goal' },
  { id: 'conferences-seed', name: 'Conferences', iconName: 'Building2' },
  { id: 'workshops-seed', name: 'Workshops', iconName: 'Shapes' },
];
