
import type { LucideIcon as LucideIconType, LucideProps } from 'lucide-react'; // Aliased import
import { 
  Music, Film, Drama, Palette, Users, ShoppingBag, Settings, BarChart3, 
  CalendarDays, PlusCircle, ScanLine, Search, Ticket, History, LayoutDashboard, 
  UserCircle, LogOut, Goal, Building2, ShieldCheck, CreditCard, Smartphone, 
  Clock, Phone, Mail, Facebook, Twitter, Instagram, Dribbble, Heart, Zap, Info, 
  ArrowLeft, ArrowRight, ChevronDown, ChevronRight as ChevronRightIcon, Edit, 
  Loader2, QrCode, Settings2 as Settings2Icon, Trash2, X, Home, PanelLeft, Circle, 
  HelpCircle, Calendar as CalendarIcon, Shapes
} from 'lucide-react';
import dynamic from 'next/dynamic';
import React from 'react'; // Explicitly import React

export interface SelectableIcon {
  name: string;
  component: LucideIconType; // Use aliased type
}

// A curated list of icons available for selection in forms
export const selectableIcons: SelectableIcon[] = [
  { name: "Music", component: Music },
  { name: "Film", component: Film },
  { name: "Drama", component: Drama },
  { name: "Palette", component: Palette },
  { name: "Users", component: Users },
  { name: "ShoppingBag", component: ShoppingBag },
  { name: "Settings", component: Settings },
  { name: "BarChart3", component: BarChart3 },
  { name: "CalendarDays", component: CalendarDays },
  { name: "PlusCircle", component: PlusCircle },
  { name: "ScanLine", component: ScanLine },
  { name: "Search", component: Search },
  { name: "Ticket", component: Ticket },
  { name: "History", component: History },
  { name: "LayoutDashboard", component: LayoutDashboard },
  { name: "UserCircle", component: UserCircle },
  { name: "LogOut", component: LogOut },
  { name: "Goal", component: Goal },
  { name: "Building2", component: Building2 },
  { name: "ShieldCheck", component: ShieldCheck },
  { name: "CreditCard", component: CreditCard },
  { name: "Smartphone", component: Smartphone },
  { name: "Clock", component: Clock },
  { name: "Phone", component: Phone },
  { name: "Mail", component: Mail },
  { name: "Facebook", component: Facebook },
  { name: "Twitter", component: Twitter },
  { name: "Instagram", component: Instagram },
  { name: "Dribbble", component: Dribbble },
  { name: "Heart", component: Heart },
  { name: "Zap", component: Zap },
  { name: "Info", component: Info },
  { name: "ArrowLeft", component: ArrowLeft },
  { name: "ArrowRight", component: ArrowRight },
  { name: "ChevronDown", component: ChevronDown },
  { name: "ChevronRight", component: ChevronRightIcon },
  { name: "Edit", component: Edit },
  { name: "Loader2", component: Loader2 },
  { name: "QrCode", component: QrCode },
  { name: "Settings2", component: Settings2Icon },
  { name: "Trash2", component: Trash2 },
  { name: "X", component: X },
  { name: "Home", component: Home },
  { name: "PanelLeft", component: PanelLeft },
  { name: "Circle", component: Circle },
  { name: "HelpCircle", component: HelpCircle },
  { name: "Calendar", component: CalendarIcon },
  { name: "Shapes", component: Shapes },
];

export const getIconComponentByName = (name?: string): LucideIconType | undefined => { // Use aliased type
  if (!name) return undefined;
  const found = selectableIcons.find(icon => icon.name.toLowerCase() === name.toLowerCase());
  return found?.component;
};

export const getIconNameByComponent = (component?: LucideIconType): string | undefined => { // Use aliased type
    if (!component) return undefined;
    // This comparison might be tricky if component instances are different
    // but for Lucide components it should generally work by comparing function references.
    const found = selectableIcons.find(icon => icon.component === component);
    return found?.name;
};

// For dynamically rendering any lucide icon by name if needed elsewhere,
// though `selectableIcons` and `getIconComponentByName` are preferred for forms.
interface DynamicLucideIconProps extends LucideProps {
  name: string;
}

export const DynamicLucideIcon = ({ name, ...props }: DynamicLucideIconProps) => {
  // Rename the dynamically imported component variable to avoid potential conflicts.
  const IconComponent = dynamic(() =>
    import('lucide-react').then((mod) => {
      const ResolvedIcon = mod[name as keyof typeof mod] as React.FC<LucideProps>;
      if (!ResolvedIcon) {
        // Fallback icon if the name is invalid or not found in the general export
        return mod.HelpCircle as React.FC<LucideProps>; 
      }
      return ResolvedIcon;
    }),
    { 
      // Optional: loading component
      // loading: () => <Loader2 className="animate-spin" />, 
    }
  );

  return <IconComponent {...props} />;
};
