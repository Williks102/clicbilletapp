
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, Users, CalendarDays, Settings, PlusCircle, Edit, Activity, AlertTriangle, Shapes, Loader2 } from "lucide-react"; // Added Shapes, Loader2, AlertTriangle
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { getAllUsers } from "@/services/userService";
import { getAllEvents } from "@/services/eventService";
import { getAllOrders } from "@/services/orderService"; // Assuming you have this
import type { User, Event, Order } from "@/lib/types"; // Import types

export default function AdminOverviewPage() {
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalEvents, setTotalEvents] = useState(0);
  const [totalTicketsSold, setTotalTicketsSold] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [users, events, orders] = await Promise.all([
          getAllUsers(),
          getAllEvents(),
          getAllOrders(),
        ]);

        setTotalUsers(users.length);
        setTotalEvents(events.filter(event => event.isPublished).length); // Count only published events or all based on preference

        let soldTickets = 0;
        let revenue = 0;
        orders.forEach(order => {
          if(order.status === 'confirmed') {
            order.items.forEach(item => {
              soldTickets += item.quantity;
              revenue += item.quantity * item.unitPrice;
            });
          }
        });
        setTotalTicketsSold(soldTickets);
        setTotalRevenue(revenue);

      } catch (err) {
        console.error("Error fetching admin overview data:", err);
        setError("Failed to load dashboard data. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)]">
        <Loader2 className="h-16 w-16 animate-spin text-primary mb-4" />
        <p className="text-xl text-muted-foreground">Loading Admin Dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-destructive flex items-center">
            <AlertTriangle className="mr-3 h-6 w-6" /> Error Loading Data
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-destructive">{error}</p>
          <Button onClick={() => window.location.reload()} className="mt-4">Try Again</Button>
        </CardContent>
      </Card>
    );
  }


  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalUsers}</div>
            <p className="text-xs text-muted-foreground">Registered users on the platform</p>
          </CardContent>
        </Card>
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
            <CalendarDays className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalEvents}</div>
            <p className="text-xs text-muted-foreground">Published events</p>
          </CardContent>
        </Card>
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tickets Sold</CardTitle>
            <BarChart3 className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalTicketsSold}</div>
            <p className="text-xs text-muted-foreground">Across all events</p>
          </CardContent>
        </Card>
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <Activity className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalRevenue.toLocaleString('fr-FR')} FCFA</div>
            <p className="text-xs text-muted-foreground">Platform-wide sales</p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Perform common administrative tasks quickly.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Link href="/admin/users" passHref>
            <Button variant="outline" className="w-full justify-start py-6 text-left h-auto">
              <Users className="mr-3 h-6 w-6 text-primary" />
              <div>
                <p className="font-semibold">Manage Users</p>
                <p className="text-sm text-muted-foreground">View, edit, or suspend user accounts.</p>
              </div>
            </Button>
          </Link>
          <Link href="/admin/events" passHref>
            <Button variant="outline" className="w-full justify-start py-6 text-left h-auto">
              <CalendarDays className="mr-3 h-6 w-6 text-primary" />
               <div>
                <p className="font-semibold">Manage Events</p>
                <p className="text-sm text-muted-foreground">Oversee all listed events.</p>
              </div>
            </Button>
          </Link>
           <Link href="/admin/categories" passHref>
            <Button variant="outline" className="w-full justify-start py-6 text-left h-auto">
              <Shapes className="mr-3 h-6 w-6 text-primary" />
               <div>
                <p className="font-semibold">Manage Categories</p>
                <p className="text-sm text-muted-foreground">Add or remove event categories.</p>
              </div>
            </Button>
          </Link>
          <Link href="/admin/settings" passHref>
            <Button variant="outline" className="w-full justify-start py-6 text-left h-auto">
              <Settings className="mr-3 h-6 w-6 text-primary" />
               <div>
                <p className="font-semibold">Platform Settings</p>
                <p className="text-sm text-muted-foreground">Configure global application settings.</p>
              </div>
            </Button>
          </Link>
        </CardContent>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Recent Platform Activity</CardTitle>
          <CardDescription>A summary of recent happenings on EventConnect (mock data).</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            <li className="flex items-center gap-3 p-3 bg-secondary/50 rounded-md">
              <Users className="h-5 w-5 text-accent"/>
              <p className="text-sm"><span className="font-semibold">New user registered:</span> buyer3@example.com</p>
              <span className="ml-auto text-xs text-muted-foreground">2 min ago</span>
            </li>
            <li className="flex items-center gap-3 p-3 bg-secondary/50 rounded-md">
              <PlusCircle className="h-5 w-5 text-accent"/>
              <p className="text-sm"><span className="font-semibold">New event created:</span> "Charity Gala Dinner"</p>
              <span className="ml-auto text-xs text-muted-foreground">15 min ago</span>
            </li>
            <li className="flex items-center gap-3 p-3 bg-secondary/50 rounded-md">
              <Edit className="h-5 w-5 text-destructive"/>
              <p className="text-sm"><span className="font-semibold">Event updated:</span> "Summer Music Fest" details changed.</p>
              <span className="ml-auto text-xs text-muted-foreground">1 hour ago</span>
            </li>
          </ul>
           <div className="mt-4 text-center">
            <Button variant="link" asChild>
              <Link href="/admin/logs">View All Activity Logs</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
