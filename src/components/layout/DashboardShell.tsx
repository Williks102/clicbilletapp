"use client";

import type * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon} from "lucide-react";
import { Ticket as AppIcon, LogOut, UserCircle, Bell, Search as SearchIcon, ChevronDown, Settings as SettingsIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import type { NavItem, User } from "@/lib/types";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarTrigger,
  SidebarInput,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
  // useSidebar, // Removed: DashboardShell should not call this directly
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MOCK_USERS, USER_MENU_CONFIG, ADMIN_DASHBOARD_CONFIG, PROMOTER_DASHBOARD_CONFIG, BUYER_DASHBOARD_CONFIG } from "@/lib/mockData";

interface DashboardShellProps {
  currentUserRole: 'admin' | 'promoter' | 'buyer';
  children: React.ReactNode;
  pageTitle: string;
}

const getCurrentUser = (role: 'admin' | 'promoter' | 'buyer'): User | undefined => {
  if (role === 'admin') return MOCK_USERS.find(u => u.role === 'admin');
  if (role === 'promoter') return MOCK_USERS.find(u => u.role === 'promoter');
  if (role === 'buyer') return MOCK_USERS.find(u => u.role === 'buyer');
  return undefined;
}


export function DashboardShell({ currentUserRole, children, pageTitle }: DashboardShellProps) {
  const pathname = usePathname();
  // const { open, isMobile } = useSidebar(); // Removed: This call was causing the error.
                                          // SidebarProvider manages its own state or is controlled by props from its parent.
                                          // DashboardShell *is* the parent that renders SidebarProvider here.
  const currentUser = getCurrentUser(currentUserRole);

  let navItems: NavItem[];
  switch (currentUserRole) {
    case 'admin':
      navItems = ADMIN_DASHBOARD_CONFIG.sidebarNav;
      break;
    case 'promoter':
      navItems = PROMOTER_DASHBOARD_CONFIG.sidebarNav;
      break;
    case 'buyer':
      navItems = BUYER_DASHBOARD_CONFIG.sidebarNav;
      break;
    default:
      navItems = [];
  }

  return (
    <SidebarProvider defaultOpen={true}> {/* Let SidebarProvider manage its state using defaultOpen */}
      <Sidebar variant="inset" collapsible="icon" side="left">
        <SidebarHeader className="p-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 group-data-[collapsible=icon]:hidden">
              <AppIcon className="h-7 w-7 text-primary" />
              <span className="font-semibold text-xl text-foreground">EventConnect</span>
            </Link>
            <SidebarTrigger className="group-data-[collapsible=icon]:hidden" />
          </div>
          <SidebarInput 
            placeholder="Search..." 
            className="mt-2 group-data-[collapsible=icon]:hidden"
            aria-label="Search"
          />
        </SidebarHeader>

        <SidebarContent className="p-2">
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))}
                  tooltip={item.title}
                  className="justify-start"
                >
                  <Link href={item.href}>
                    <item.icon className="mr-2 h-5 w-5" />
                    <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>

        <SidebarFooter className="p-4 border-t border-sidebar-border group-data-[collapsible=icon]:hidden">
          {/* Placeholder for footer items if needed */}
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="flex flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
          <SidebarTrigger className="md:hidden" />
          <div className="flex-1">
            <h1 className="text-xl font-semibold text-foreground">{pageTitle}</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="rounded-full" aria-label="Search content">
              <SearchIcon className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full" aria-label="Notifications">
              <Bell className="h-5 w-5" />
            </Button>
            {currentUser && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} data-ai-hint="user avatar" />
                    <AvatarFallback>{currentUser.name.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{currentUser.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {currentUser.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                   {USER_MENU_CONFIG.map(item => (
                    <DropdownMenuItem key={item.title} asChild disabled={item.disabled}>
                        <Link href={item.href}>
                            <item.icon className="mr-2 h-4 w-4" />
                            <span>{item.title}</span>
                        </Link>
                    </DropdownMenuItem>
                   ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            )}
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}