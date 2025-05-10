
"use client";

import type * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation"; // Added useRouter
import { Ticket as AppIcon, LogOut, UserCircle, Bell, Search as SearchIcon, Settings as SettingsIcon, Loader2 } from "lucide-react"; // Added Loader2

import { cn } from "@/lib/utils";
import type { NavItem, UserRole } from "@/lib/types"; // User type removed, UserRole imported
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
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { USER_MENU_CONFIG, ADMIN_DASHBOARD_CONFIG, PROMOTER_DASHBOARD_CONFIG, BUYER_DASHBOARD_CONFIG } from "@/lib/mockData";
import { useAuth } from "@/hooks/useAuth"; // Import useAuth
import { auth } from "@/lib/firebase"; // Import Firebase auth for logout

interface DashboardShellProps {
  children: React.ReactNode;
  pageTitle: string;
  // currentUserRole is now derived from useAuth
  dashboardType: UserRole; // To determine which nav items to show
}

export function DashboardShell({ children, pageTitle, dashboardType }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, loading: authLoading, error: authError } = useAuth();

  React.useEffect(() => {
    if (!authLoading && !currentUser) {
      // If not loading and no user, redirect to login
      router.push('/login');
    } else if (!authLoading && currentUser && currentUser.role !== dashboardType) {
      // User is logged in, but role does not match dashboard type
      toast({
        title: "Access Denied",
        description: `You do not have permission to access the ${dashboardType} dashboard.`,
        variant: "destructive",
      });
      // Redirect to their appropriate dashboard or a default page
      if (currentUser.role === 'admin') router.push('/admin');
      else if (currentUser.role === 'promoter') router.push('/promoter');
      else router.push('/buyer');
    }
  }, [authLoading, currentUser, dashboardType, router]);


  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg">Loading user data...</p>
      </div>
    );
  }

  if (authError || !currentUser || currentUser.role !== dashboardType) {
    // Error state or role mismatch after loading (should be caught by useEffect redirect, but as a fallback)
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
        <AppIcon className="h-16 w-16 text-destructive mb-4" />
        <h1 className="text-2xl font-bold text-destructive mb-2">Access Denied or Error</h1>
        <p className="text-muted-foreground mb-6">
          {authError ? authError.message : "You do not have permission to view this page, or an error occurred."}
        </p>
        <Button onClick={() => router.push('/login')}>Go to Login</Button>
      </div>
    );
  }

  let navItems: NavItem[];
  switch (currentUser.role) { // Use currentUser.role from useAuth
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

  const handleLogout = async () => {
    try {
      await auth.signOut();
      // Clear any local storage items related to the user session
      localStorage.removeItem('eventConnectCurrentUserRole'); // Clean up old key
      localStorage.removeItem('redirectAfterLogin'); // Clean up
      router.push('/login');
    } catch (error) {
      console.error("Logout error:", error);
      toast({ title: "Logout Failed", description: "Could not log out. Please try again.", variant: "destructive" });
    }
  };
  
  // Update USER_MENU_CONFIG to use the new handleLogout
    const dynamicUserMenuConfig: NavItem[] = USER_MENU_CONFIG.map(item => {
    if (item.title === 'Logout') {
      return { ...item, action: handleLogout, href: '#' }; // Override href and add action
    }
    // Update profile and settings links based on current user's role
    if (item.title === 'Profile') {
      return { ...item, href: `/${currentUser.role}/profile` }; // Assuming /role/profile structure
    }
    if (item.title === 'Settings') {
      return { ...item, href: `/${currentUser.role}/settings` };
    }
    return item;
  }).filter(item => !(item.title === 'Logout' && item.href === '/login')); // remove original logout with href

  // Add the functional logout item if not already present (e.g. if original config didn't have it)
  if (!dynamicUserMenuConfig.find(item => item.title === 'Logout' && item.action)) {
    dynamicUserMenuConfig.push({ title: 'Logout', href: '#', icon: LogOut, action: handleLogout });
  }


  return (
    <SidebarProvider defaultOpen={true}>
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
                  isActive={pathname === item.href || (item.href !== '/' && item.href !== `/${currentUser.role}` && pathname.startsWith(item.href))}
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
                      {currentUser.email} ({currentUser.role})
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                   {dynamicUserMenuConfig.map(item => (
                    <DropdownMenuItem 
                        key={item.title} 
                        asChild={!item.action} // Only use asChild if no action
                        onSelect={item.action ? (e) => { e.preventDefault(); item.action(); } : undefined}
                        disabled={item.disabled}
                        className={item.action ? "cursor-pointer" : ""}
                    >
                        {item.action ? (
                            <button className="w-full text-left flex items-center"> {/* Changed to button for onSelect */}
                                <item.icon className="mr-2 h-4 w-4" />
                                <span>{item.title}</span>
                            </button>
                        ) : (
                             <Link href={item.href}>
                                <item.icon className="mr-2 h-4 w-4" />
                                <span>{item.title}</span>
                            </Link>
                        )}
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

// Added a local toast for DashboardShell specific errors, can be removed if global toast is sufficient.
import { useToast as useDashboardToast } from "@/hooks/use-toast";
const { toast } = useDashboardToast();
