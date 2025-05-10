
"use client";

import * as React from 'react';
import { useParams, useRouter, usePathname } from "next/navigation"; 
import Link from "next/link";
import Image from "next/image";
import { MOCK_EVENTS, MOCK_TICKET_TYPES } from "@/lib/mockData";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Ticket as TicketIcon, DollarSign, ArrowLeft, Loader2, ShoppingCart, Info } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth'; // Import useAuth

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();
  const { currentUser, loading: authLoading } = useAuth(); // Use useAuth hook

  const [isLoading, setIsLoading] = React.useState(true); // For event data loading
  const [selectedTickets, setSelectedTickets] = React.useState<Record<string, number>>({});
  
  // isUserLoggedIn is now derived from currentUser
  const isUserLoggedIn = !authLoading && !!currentUser;

  const slug = typeof params.slug === 'string' ? params.slug : undefined;

  const event = React.useMemo(() => {
    if (!slug) return undefined;
    return MOCK_EVENTS.find((e) => e.slug === slug || e.id === slug);
  }, [slug]);

  const ticketTypes = React.useMemo(() => {
    if (!event) return [];
    return MOCK_TICKET_TYPES.filter(tt => tt.eventId === event.id);
  }, [event]);

  React.useEffect(() => {
    if (slug) {
      // Simulate event data fetching
      setTimeout(() => {
        if (!event || !event.isPublished) {
          toast({
            title: "Event Not Found",
            description: "This event may not exist or is not currently available.",
            variant: "destructive",
          });
          router.push("/buyer");
        }
        setIsLoading(false); // Event data loading finished
      }, 300);
    } else if (params.slug) {
        toast({
            title: "Error",
            description: "Invalid event identifier.",
            variant: "destructive",
        });
        router.push("/buyer");
        setIsLoading(false);
    }
  }, [slug, event, router, toast, params.slug]);

  const handleQuantityChange = (ticketTypeId: string, change: number) => {
    setSelectedTickets(prev => {
      const currentQuantity = prev[ticketTypeId] || 0;
      const newQuantity = Math.max(0, currentQuantity + change); 
      const ticketType = ticketTypes.find(tt => tt.id === ticketTypeId);
      if (ticketType && newQuantity > (ticketType.quantity - ticketType.sold)) {
        toast({
          title: "Limit Reached",
          description: `Only ${ticketType.quantity - ticketType.sold} tickets remaining for ${ticketType.name}.`,
          variant: "default"
        });
        return { ...prev, [ticketTypeId]: ticketType.quantity - ticketType.sold };
      }
      return { ...prev, [ticketTypeId]: newQuantity };
    });
  };

  const totalAmount = React.useMemo(() => {
    return ticketTypes.reduce((sum, tt) => {
      const quantity = selectedTickets[tt.id] || 0;
      return sum + (quantity * tt.price);
    }, 0);
  }, [selectedTickets, ticketTypes]);

  const totalItems = React.useMemo(() => {
    return Object.values(selectedTickets).reduce((sum, quantity) => sum + quantity, 0);
  }, [selectedTickets]);

  const handleBuyTickets = () => {
    if (totalItems === 0) {
      toast({
        title: "No Tickets Selected",
        description: "Please select the quantity for at least one ticket type.",
        variant: "destructive"
      });
      return;
    }

    if (!event) {
        toast({ title: "Error", description: "Event details not loaded.", variant: "destructive" });
        return;
    }
    
    if (authLoading) {
        toast({ title: "Please wait", description: "Verifying authentication status...", variant: "default" });
        return;
    }

    if (!isUserLoggedIn) {
      localStorage.setItem('redirectAfterLogin', pathname); 
      toast({
          title: "Login Required",
          description: "Please log in or create an account to purchase tickets.",
          variant: "default",
      });
      router.push('/login');
      return;
    }

    const itemsToCheckout = Object.entries(selectedTickets)
      .filter(([, quantity]) => quantity > 0)
      .map(([ticketTypeId, quantity]) => {
        const ticketType = ticketTypes.find(tt => tt.id === ticketTypeId);
        return {
          ticketTypeId: ticketType!.id,
          ticketTypeName: ticketType!.name,
          quantity,
          unitPrice: ticketType!.price,
        };
      });

    const checkoutData = {
      eventId: event.id,
      eventName: event.name,
      eventDate: event.date,
      eventLocation: event.location,
      eventImageUrl: event.imageUrl,
      items: itemsToCheckout,
      totalAmount,
    };

    try {
      localStorage.setItem('eventCheckoutCart', JSON.stringify(checkoutData));
      router.push('/checkout');
    } catch (error) {
      console.error("Failed to save to localStorage or redirect:", error);
      toast({
        title: "Checkout Error",
        description: "Could not proceed to checkout. Please try again.",
        variant: "destructive"
      });
    }
  };

  if (isLoading || authLoading) { // Check both event data and auth loading
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-background to-secondary/30 p-4">
        <Loader2 className="h-16 w-16 animate-spin text-primary mb-4" />
        <p className="text-xl text-muted-foreground">Loading event details...</p>
      </div>
    );
  }

  if (!event || !event.isPublished) {
    // This case is handled by useEffect, but as a fallback
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-background to-secondary/30 p-4 text-center">
         <Info className="h-16 w-16 text-destructive mb-4" />
        <h1 className="text-3xl font-bold text-foreground mb-2">Event Not Available</h1>
        <p className="text-lg text-muted-foreground mb-6">The event you are looking for is either not found or no longer available.</p>
        <Button asChild>
          <Link href="/buyer">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Discover Events
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/30">
      <header className="container mx-auto py-4 px-4 md:px-6">
        <Button variant="outline" size="sm" asChild>
          <Link href="/buyer">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Discover Events
          </Link>
        </Button>
      </header>

      <main className="container mx-auto py-8 px-4 md:px-6">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column: Event Image and Basic Info */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="shadow-xl overflow-hidden">
              <div className="relative h-64 md:h-96 w-full">
                <Image 
                  src={event.imageUrl} 
                  alt={event.name} 
                  layout="fill" 
                  objectFit="cover" 
                  data-ai-hint="event banner"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-6">
                  <Badge variant="secondary" className="absolute top-4 right-4 text-sm px-3 py-1">{event.category}</Badge>
                  <h1 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-2 drop-shadow-md">{event.name}</h1>
                  <div className="flex items-center text-sm text-primary-foreground/90 drop-shadow-sm">
                    <Calendar className="h-5 w-5 mr-2" />
                    <span>{new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} at {new Date(event.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="flex items-center text-sm text-primary-foreground/90 drop-shadow-sm">
                    <MapPin className="h-5 w-5 mr-2" />
                    <span>{event.location}</span>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl">About this Event</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-line leading-relaxed">{event.description}</p>
                {event.promoterName && (
                    <p className="text-sm text-muted-foreground mt-4">Organized by: <span className="font-semibold">{event.promoterName}</span></p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Ticket Selection and Purchase */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="shadow-xl sticky top-24">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center">
                  <TicketIcon className="mr-3 h-7 w-7 text-primary" />
                  Select Tickets
                </CardTitle>
                <CardDescription>Choose your desired ticket types and quantities.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {ticketTypes.length > 0 ? (
                  ticketTypes.map(tt => {
                    const availableTickets = tt.quantity - tt.sold;
                    return (
                    <div key={tt.id} className="p-4 border rounded-lg bg-secondary/30 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold text-lg text-foreground">{tt.name}</h4>
                          <p className="text-primary font-medium text-md">
                            ${tt.price.toFixed(2)}
                            <span className="text-xs text-muted-foreground"> / ticket</span>
                          </p>
                        </div>
                         <Badge variant={availableTickets > 0 ? "default" : "destructive"} className={cn(availableTickets > 0 && availableTickets <= 10 ? "bg-orange-500 hover:bg-orange-600 text-white" : "", "ml-auto")}>
                            {availableTickets > 0 ? `${availableTickets} left` : "Sold Out"}
                        </Badge>
                      </div>
                     
                      {availableTickets > 0 ? (
                        <div className="flex items-center space-x-3">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleQuantityChange(tt.id, -1)}
                            disabled={(selectedTickets[tt.id] || 0) === 0}
                          >
                            -
                          </Button>
                          <span className="w-8 text-center font-medium text-foreground">{(selectedTickets[tt.id] || 0)}</span>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleQuantityChange(tt.id, 1)}
                            disabled={(selectedTickets[tt.id] || 0) >= availableTickets}
                          >
                            +
                          </Button>
                        </div>
                      ): (
                        <p className="text-sm text-destructive font-medium">This ticket type is sold out.</p>
                      )}
                    </div>
                  )})
                ) : (
                  <p className="text-muted-foreground text-center py-4">No ticket types currently available for this event.</p>
                )}
              </CardContent>
              {ticketTypes.length > 0 && (
                <>
                  <Separator className="my-0"/>
                  <CardFooter className="flex-col items-stretch p-6 space-y-4">
                    <div className="flex justify-between items-center text-lg font-semibold">
                      <span className="text-foreground">Total:</span>
                      <span className="text-primary">${totalAmount.toFixed(2)}</span>
                    </div>
                    <Button 
                        size="lg" 
                        className="w-full text-lg py-3" 
                        onClick={handleBuyTickets}
                        disabled={totalItems === 0 || authLoading || isLoading} // Disable if auth is loading or event data is loading
                    >
                      {authLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <ShoppingCart className="mr-2 h-5 w-5" />} 
                      {authLoading ? "Checking..." : `Buy Tickets (${totalItems})`}
                    </Button>
                  </CardFooter>
                </>
              )}
            </Card>
          </div>
        </div>
      </main>

       <footer className="container mx-auto py-8 px-4 md:px-6 border-t mt-12">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-muted-foreground">&copy; {new Date().getFullYear()} EventConnect. All rights reserved.</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <Link href="/about" className="text-muted-foreground hover:text-primary">About Us</Link>
            <Link href="#" className="text-muted-foreground hover:text-primary">Privacy Policy</Link>
            <Link href="#" className="text-muted-foreground hover:text-primary">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
