
"use client";

import React from "react"; 
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Ticket as AppIcon, LogOut, UserCircle, Bell, Search as SearchIcon, Settings as SettingsIcon, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import type { NavItem, UserRole } from "@/lib/types"; 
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { USER_MENU_CONFIG, ADMIN_DASHBOARD_CONFIG, PROMOTER_DASHBOARD_CONFIG, BUYER_DASHBOARD_CONFIG } from "@/lib/mockData"; 
import { useAuth } from "@/hooks/useAuth";
import { auth } from "@/lib/firebase"; 
import { useToast } from "@/hooks/use-toast"; 

interface DashboardShellProps {
  children: React.ReactNode;
  pageTitle: string;
  dashboardType: UserRole; 
}

export function DashboardShell({ children, pageTitle, dashboardType }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, loading: authLoading, error: authError } = useAuth();
  const { toast } = useToast(); 

  React.useEffect(() => {
    if (!authLoading && !currentUser) {
      // If not loading and no user, redirect to login
      // Save current path to redirect back after login if it's not a dashboard page already
      // This check prevents redirect loops if /login is part of the dashboard layout for some reason
      if (!pathname.startsWith('/admin') && !pathname.startsWith('/promoter') && !pathname.startsWith('/buyer')) {
        localStorage.setItem('redirectAfterLogin', pathname);
      }
      router.push('/login');
    } else if (!authLoading && currentUser && currentUser.role !== dashboardType) {
      // If user is loaded but their role doesn't match the expected dashboard type
      toast({
        title: "Accès Refusé",
        description: `Vous n'avez pas la permission d'accéder au tableau de bord ${dashboardType}. Vous allez être redirigé.`,
        variant: "destructive",
      });
      // Redirect to their correct dashboard based on their role
      if (currentUser.role === 'admin') router.push('/admin');
      else if (currentUser.role === 'promoter') router.push('/promoter');
      else router.push('/buyer'); // Default to buyer dashboard if role is 'buyer' or unknown
    }
  }, [authLoading, currentUser, dashboardType, router, toast, pathname]);
  

  if (authLoading) { 
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg">Chargement des données utilisateur...</p>
      </div>
    );
  }

  if (authError || !currentUser) { 
    // This handles cases where auth fails or user is somehow still null after loading
    // (e.g. profile fetch failed but onAuthStateChanged still provided a Firebase user)
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
        <AppIcon className="h-16 w-16 text-destructive mb-4" />
        <h1 className="text-2xl font-bold text-destructive mb-2">Erreur ou Accès Non Autorisé</h1>
        <p className="text-muted-foreground mb-6">
          {authError ? authError.message : "Un problème est survenu lors de la vérification de votre session."}
        </p>
        <Button onClick={() => router.push('/')}>Retour à l'accueil</Button>
      </div>
    );
  }
  
  let navItems: NavItem[];
  switch (dashboardType) { 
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
      navItems = BUYER_DASHBOARD_CONFIG.sidebarNav; // Fallback to buyer
      toast({
        title: "Configuration du tableau de bord",
        description: `Affichage du tableau de bord acheteur par défaut. Type demandé: ${dashboardType}.`,
        variant: "default",
      });
      break;
  }

  const handleLogout = async () => {
    try {
      await auth.signOut();
      localStorage.removeItem('eventConnectCurrentUserRole'); // Clear role from localStorage
      toast({ title: "Déconnexion Réussie", description: "Vous avez été déconnecté." });
      router.push('/login'); 
    } catch (error) {
      console.error("Logout error:", error);
      toast({ title: "Erreur de Déconnexion", description: "Impossible de se déconnecter. Veuillez réessayer.", variant: "destructive"});
    }
  };

  const dynamicUserMenuConfig: NavItem[] = USER_MENU_CONFIG.map(item => {
    if (item.title === 'Logout') {
      return { ...item, action: handleLogout, href: '#', icon: item.icon || LogOut };
    }
    if (item.title === 'Profile') {
      // Ensure currentUser.role is valid before constructing href
      const userRolePath = currentUser.role && ['admin', 'promoter', 'buyer'].includes(currentUser.role) ? currentUser.role : 'buyer';
      return { ...item, href: `/${userRolePath}`, icon: item.icon || UserCircle }; 
    }
    if (item.title === 'Settings') {
       const userRolePath = currentUser.role && ['admin', 'promoter', 'buyer'].includes(currentUser.role) ? currentUser.role : 'buyer';
      return { ...item, href: `/${userRolePath}/settings`, icon: item.icon || SettingsIcon };
    }
    return item;
  }).filter(item => !(item.title === 'Logout' && item.href === '/login')); 

  if (!dynamicUserMenuConfig.find(item => item.title === 'Logout' && typeof item.action === 'function')) {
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
            placeholder="Rechercher..."
            className="mt-2 group-data-[collapsible=icon]:hidden"
            aria-label="Rechercher dans la barre latérale"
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
                    {item.icon && <item.icon className="mr-2 h-5 w-5" />}
                    <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>

        <SidebarFooter className="p-4 border-t border-sidebar-border group-data-[collapsible=icon]:hidden">
          {/* Footer elements can go here if needed */}
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="flex flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
          <SidebarTrigger className="md:hidden" />
          <div className="flex-1">
            <h1 className="text-xl font-semibold text-foreground">{pageTitle}</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="rounded-full" aria-label="Rechercher dans le contenu">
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
                    <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name || "Avatar de l'utilisateur"} />
                    <AvatarFallback>{currentUser.name ? currentUser.name.charAt(0).toUpperCase() : <UserCircle size={20} />}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{currentUser.name || "Utilisateur"}</p>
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
                      asChild={!item.action}
                      onSelect={item.action ? (e) => { e.preventDefault(); if(item.action) item.action(); } : undefined}
                      disabled={item.disabled}
                      className={cn(item.action ? "cursor-pointer" : "", item.disabled ? "cursor-not-allowed opacity-50" : "")}
                    >
                      {item.action ? (
                        <button className="w-full text-left flex items-center">
                          {item.icon && <item.icon className="mr-2 h-4 w-4" />}
                          <span>{item.title}</span>
                        </button>
                      ) : (
                        <Link href={item.href || "#"} className="flex items-center w-full">
                          {item.icon && <item.icon className="mr-2 h-4 w-4" />}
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
