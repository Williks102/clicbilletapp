
"use client";

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Order, Event as EventType, TicketType } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, FileText, ShoppingBag, Ticket, Loader2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { getOrdersByBuyerId } from '@/services/orderService'; // Assuming this service exists/will be created
import { getEventById, getTicketTypesForEvent } from '@/services/eventService';

export default function BuyerOrdersPage() {
  const { currentUser, loading: authLoading } = useAuth();
  const [buyerOrders, setBuyerOrders] = React.useState<Order[]>([]);
  const [eventDetailsMap, setEventDetailsMap] = React.useState<Record<string, EventType>>({});
  const [ticketTypesMap, setTicketTypesMap] = React.useState<Record<string, Record<string, TicketType>>>({});
  const [isLoadingPage, setIsLoadingPage] = React.useState(true);

  React.useEffect(() => {
    if (authLoading) return;

    if (!currentUser) {
      // Optionally, redirect to login or show a message
      setIsLoadingPage(false);
      return;
    }

    const fetchOrdersAndDetails = async () => {
      setIsLoadingPage(true);
      try {
        const orders = await getOrdersByBuyerId(currentUser.id);
        setBuyerOrders(orders.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()));

        const eventIds = [...new Set(orders.map(order => order.eventId))];
        const eventsData: Record<string, EventType> = {};
        const ticketsData: Record<string, Record<string, TicketType>> = {};

        for (const eventId of eventIds) {
          const event = await getEventById(eventId);
          if (event) {
            eventsData[eventId] = event;
            const tickets = await getTicketTypesForEvent(eventId);
            ticketsData[eventId] = tickets.reduce((acc, tt) => {
              acc[tt.id] = tt;
              return acc;
            }, {} as Record<string, TicketType>);
          }
        }
        setEventDetailsMap(eventsData);
        setTicketTypesMap(ticketsData);

      } catch (error) {
        console.error("Error fetching buyer orders and details:", error);
        // Handle error (e.g., show toast)
      } finally {
        setIsLoadingPage(false);
      }
    };

    fetchOrdersAndDetails();
  }, [currentUser, authLoading]);

  if (authLoading || isLoadingPage) {
    return (
      <div className="space-y-6">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Loading Your Orders...</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center items-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </CardContent>
        </Card>
      </div>
    );
  }


  return (
    <div className="space-y-8">
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl md:text-3xl flex items-center">
            <ShoppingBag className="mr-3 h-7 w-7 text-primary" /> Your Order History
          </CardTitle>
          <CardDescription>Review your past ticket purchases and event details.</CardDescription>
        </CardHeader>
      </Card>

      {!currentUser ? (
         <Card className="shadow-lg">
          <CardContent className="py-12 text-center">
            <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
            <h3 className="text-2xl font-semibold mb-2">Please Log In</h3>
            <p className="text-muted-foreground mb-6">Log in to view your order history.</p>
            <Button asChild>
              <Link href="/login">Log In</Link>
            </Button>
          </CardContent>
        </Card>
      ) : buyerOrders.length === 0 ? (
        <Card className="shadow-lg">
          <CardContent className="py-12 text-center">
            <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
            <h3 className="text-2xl font-semibold mb-2">No Orders Yet</h3>
            <p className="text-muted-foreground mb-6">You haven't placed any orders. Time to find an event!</p>
            <Button asChild>
              <Link href="/buyer">Discover Events</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {buyerOrders.map(order => {
            const event = eventDetailsMap[order.eventId];
            if (!event) return null; 

            const eventTicketTypes = ticketTypesMap[order.eventId] || {};

            return (
              <Card key={order.id} className="shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden">
                <CardHeader className="bg-secondary/30 p-4 md:p-6">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                    <div>
                      <CardTitle className="text-xl md:text-2xl mb-1">{event.name}</CardTitle>
                       <p className="text-xs text-muted-foreground">Order ID: {order.id}</p>
                    </div>
                    <Badge 
                        variant={order.status === 'confirmed' ? 'default' : 'secondary'}
                        className={cn(order.status === 'confirmed' ? 'bg-accent text-accent-foreground' : '')}
                    >
                        Status: {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </Badge>
                  </div>
                  <Separator className="my-2"/>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2 text-primary" />
                        Event Date: {new Date(event.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </div>
                    <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-2 text-primary" />
                        Location: {event.location}
                    </div>
                     <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2 text-primary" />
                        Order Date: {new Date(order.orderDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-4 md:p-6">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="md:col-span-1 relative aspect-video rounded-md overflow-hidden">
                       <Image src={event.imageUrl} alt={event.name} layout="fill" objectFit="cover" data-ai-hint="event poster small"/>
                    </div>
                    <div className="md:col-span-2 space-y-3">
                        <h4 className="text-md font-semibold text-foreground mb-1">Tickets Purchased:</h4>
                        {order.items.map(item => {
                            const ticketType = eventTicketTypes[item.ticketTypeId];
                            return (
                                <div key={item.ticketTypeId} className="flex justify-between items-center p-2 bg-secondary/20 rounded-md">
                                    <div>
                                        <p className="font-medium text-foreground">{ticketType?.name || 'Unknown Ticket'}</p>
                                        <p className="text-xs text-muted-foreground">Quantity: {item.quantity} @ ${item.unitPrice.toFixed(2)}</p>
                                    </div>
                                    <p className="font-semibold text-primary">${(item.quantity * item.unitPrice).toFixed(2)}</p>
                                </div>
                            );
                        })}
                        <Separator/>
                        <div className="flex justify-between items-center font-bold text-lg">
                            <span className="text-foreground">Total Amount:</span>
                            <span className="text-primary">${order.totalAmount.toFixed(2)}</span>
                        </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-4 md:p-6 border-t flex flex-col sm:flex-row justify-end gap-2">
                   <Button variant="outline" size="sm" asChild>
                        <Link href={`/events/${event.slug || event.id}`}>View Event</Link>
                   </Button>
                   {/* Future: <Button size="sm"><Ticket className="mr-2 h-4 w-4"/>View Tickets</Button> */}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
