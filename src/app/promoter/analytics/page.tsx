
"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BarChart3, CalendarDays, DollarSign, Ticket, Users, TrendingUp, TrendingDown, Percent, Loader2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ResponsiveContainer, BarChart, XAxis, YAxis, Tooltip, Legend, Bar, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { ChartTooltipContent, ChartContainer } from '@/components/ui/chart';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import type { Order, Event as EventType, TicketType as TicketTypeType } from '@/lib/types';
import { getEventsByPromoter, getTicketTypesForEvent } from '@/services/eventService';
import { getOrdersByEventId } from '@/services/orderService';

interface ChartData {
  name: string;
  value: number;
}

interface SalesOverTimeData {
  date: string;
  ticketsSold: number;
  revenue: number;
}

const MOCK_SALES_DATA: SalesOverTimeData[] = [
  { date: 'Jan', ticketsSold: 120, revenue: 1200000 },
  { date: 'Feb', ticketsSold: 180, revenue: 1950000 },
  { date: 'Mar', ticketsSold: 150, revenue: 1600000 },
  { date: 'Apr', ticketsSold: 210, revenue: 2200000 },
  { date: 'May', ticketsSold: 250, revenue: 2750000 },
  { date: 'Jun', ticketsSold: 300, revenue: 3100000 },
];

const MOCK_TICKET_TYPE_SALES: ChartData[] = [
    { name: 'VIP', value: 150 },
    { name: 'Standard', value: 450 },
    { name: 'Early Bird', value: 200 },
];

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export default function PromoterAnalyticsPage() {
  const { currentUser, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalTicketsSold, setTotalTicketsSold] = useState(0);
  const [averageTicketPrice, setAverageTicketPrice] = useState(0);
  const [totalEvents, setTotalEvents] = useState(0);
  const [salesByTicketType, setSalesByTicketType] = useState<ChartData[]>([]);
  const [salesOverTime, setSalesOverTime] = useState<SalesOverTimeData[]>([]);

  useEffect(() => {
    if (authLoading) return;

    if (!currentUser || currentUser.role !== 'promoter') {
      toast({ title: "Access Denied", description: "You must be a promoter to view analytics.", variant: "destructive" });
      router.push("/login");
      return;
    }

    const fetchAnalyticsData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const promoterEvents = await getEventsByPromoter(currentUser.id);
        setTotalEvents(promoterEvents.length);

        let allOrders: Order[] = [];
        let allTicketTypesForPromoter: TicketTypeType[] = [];

        for (const event of promoterEvents) {
          const orders = await getOrdersByEventId(event.id);
          allOrders = allOrders.concat(orders);
          const ticketTypes = await getTicketTypesForEvent(event.id);
          allTicketTypesForPromoter = allTicketTypesForPromoter.concat(ticketTypes);
        }
        
        const revenue = allOrders.reduce((sum, order) => sum + order.totalAmount, 0);
        setTotalRevenue(revenue);

        const tickets = allOrders.reduce((sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0);
        setTotalTicketsSold(tickets);
        
        setAverageTicketPrice(tickets > 0 ? revenue / tickets : 0);

        // Aggregate sales by ticket type
        const ticketTypeSalesMap: Record<string, number> = {};
        allOrders.forEach(order => {
            const eventTicketTypes = allTicketTypesForPromoter.filter(tt => tt.eventId === order.eventId);
            order.items.forEach(item => {
                const ticketTypeDetail = eventTicketTypes.find(tt => tt.id === item.ticketTypeId);
                const name = ticketTypeDetail?.name || 'Unknown';
                ticketTypeSalesMap[name] = (ticketTypeSalesMap[name] || 0) + item.quantity;
            });
        });
        setSalesByTicketType(Object.entries(ticketTypeSalesMap).map(([name, value]) => ({ name, value })));
        
        // For sales over time, we'll use mock data as real aggregation can be complex without proper backend
        setSalesOverTime(MOCK_SALES_DATA);

      } catch (err) {
        console.error("Error fetching analytics data:", err);
        setError("Failed to load analytics data. Please try again later.");
        toast({ title: "Error", description: "Could not load analytics data.", variant: "destructive" });
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalyticsData();
  }, [currentUser, authLoading, router, toast]);

  if (isLoading || authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg text-muted-foreground">Loading analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-destructive flex items-center">
            <AlertTriangle className="mr-3 h-6 w-6" /> Error Loading Analytics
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
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold flex items-center">
            <BarChart3 className="mr-3 h-8 w-8 text-primary" /> Sales Analytics
        </h1>
        <Button variant="outline" asChild>
          <Link href="/promoter">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalRevenue.toLocaleString('fr-FR')} FCFA</div>
            <p className="text-xs text-muted-foreground">Across all your events</p>
          </CardContent>
        </Card>
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tickets Sold</CardTitle>
            <Ticket className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalTicketsSold}</div>
            <p className="text-xs text-muted-foreground">Across all your events</p>
          </CardContent>
        </Card>
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Managed Events</CardTitle>
            <CalendarDays className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalEvents}</div>
            <p className="text-xs text-muted-foreground">Total events created</p>
          </CardContent>
        </Card>
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Ticket Price</CardTitle>
            <Percent className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{averageTicketPrice.toLocaleString('fr-FR', {minimumFractionDigits: 0, maximumFractionDigits: 0})} FCFA</div>
            <p className="text-xs text-muted-foreground">Average price per ticket sold</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Sales Over Time (Mock Data)</CardTitle>
            <CardDescription>Monthly ticket sales and revenue trends.</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ChartContainer config={{
                ticketsSold: { label: "Tickets Sold", color: "hsl(var(--chart-1))" },
                revenue: { label: "Revenue (FCFA)", color: "hsl(var(--chart-2))" },
            }}>
              <LineChart data={salesOverTime}>
                <XAxis dataKey="date" />
                <YAxis yAxisId="left" orientation="left" stroke="hsl(var(--chart-1))" />
                <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--chart-2))" />
                <Tooltip content={<ChartTooltipContent />} />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="ticketsSold" stroke="hsl(var(--chart-1))" strokeWidth={2} dot={false} name="Tickets Sold" />
                <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={false} name="Revenue (FCFA)" />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Sales by Ticket Type</CardTitle>
            <CardDescription>Distribution of tickets sold by type.</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px] flex items-center justify-center">
             {salesByTicketType.length > 0 ? (
            <ChartContainer config={salesByTicketType.reduce((acc, cur, i) => {
                acc[cur.name] = { label: cur.name, color: COLORS[i % COLORS.length] };
                return acc;
            }, {} as any)}>
              <PieChart>
                <Tooltip content={<ChartTooltipContent nameKey="name" />} />
                <Pie data={salesByTicketType} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120} label>
                  {salesByTicketType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Legend />
              </PieChart>
            </ChartContainer>
            ) : (
                <div className="text-center text-muted-foreground">
                    <Ticket className="h-12 w-12 mx-auto mb-2" />
                    <p>No ticket sales data available to display.</p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      {/* Placeholder for more detailed event-specific analytics */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Event Performance Breakdown (Coming Soon)</CardTitle>
          <CardDescription>Select an event to see its specific sales data and attendee demographics.</CardDescription>
        </CardHeader>
        <CardContent className="text-center py-12">
          <TrendingUp className="h-20 w-20 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Detailed event-specific analytics will be available here.</p>
        </CardContent>
      </Card>

    </div>
  );
}

