
"use client";

import * as React from 'react'; 
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Edit, Loader2, MapPin, Ticket, Users, ArrowLeft, DollarSign, BarChart3, QrCode, Settings2 } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Progress } from '@/components/ui/progress';
import type { Event as EventType, TicketType } from '@/lib/types'; // Renamed Event to EventType to avoid conflict
import { getEventBySlugOrId, getTicketTypesForEvent } from '@/services/eventService';
import { useAuth } from '@/hooks/useAuth';


export default function PromoterEventDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { currentUser, loading: authLoading } = useAuth();

  const [isLoadingPage, setIsLoadingPage] = React.useState(true);
  const [event, setEvent] = React.useState<EventType | null>(null);
  const [ticketTypes, setTicketTypes] = React.useState<TicketType[]>([]);
  
  const slug = typeof params.slug === 'string' ? params.slug : undefined;

  React.useEffect(() => {
    if (authLoading) return;

    if (!currentUser || currentUser.role !== 'promoter') {
        toast({ title: "Access Denied", description: "You must be a promoter to view event details.", variant: "destructive" });
        router.push("/login");
        setIsLoadingPage(false);
        return;
    }

    if (slug) { 
      const fetchEventData = async () => {
        try {
            const fetchedEvent = await getEventBySlugOrId(slug);
            if (!fetchedEvent || fetchedEvent.promoterId !== currentUser.id) {
                toast({ title: "Error", description: "Event not found or you do not have permission.", variant: "destructive" });
                router.push("/promoter/events");
                setEvent(null);
            } else {
                setEvent(fetchedEvent);
                const fetchedTicketTypes = await getTicketTypesForEvent(fetchedEvent.id);
                setTicketTypes(fetchedTicketTypes);
            }
        } catch (error) {
            console.error("Error fetching event details for promoter:", error);
            toast({ title: "Error", description: "Could not load event details.", variant: "destructive" });
            router.push("/promoter/events");
            setEvent(null);
        } finally {
            setIsLoadingPage(false);
        }
      };
      fetchEventData();
    } else { 
        toast({ title: "Error", description: "Invalid event identifier.", variant: "destructive" });
        router.push("/promoter/events");
        setIsLoadingPage(false);
    }
  }, [slug, router, toast, currentUser, authLoading]);


  if (isLoadingPage || authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg text-muted-foreground">Loading event details...</p>
      </div>
    );
  }

  if (!event) {
    return (
         <div className="text-center py-10">
            <p className="text-xl text-destructive">Event not found or access denied.</p>
            <Button asChild variant="link" className="mt-4">
                <Link href="/promoter/events">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to My Events
                </Link>
            </Button>
        </div>
    );
  }

  const totalSold = ticketTypes.reduce((sum, tt) => sum + tt.sold, 0);
  const totalCapacity = ticketTypes.reduce((sum, tt) => sum + tt.quantity, 0);
  const totalRevenue = ticketTypes.reduce((sum, tt) => sum + (tt.sold * tt.price), 0);
  const overallProgress = totalCapacity > 0 ? (totalSold / totalCapacity) * 100 : 0;

  return (
    <div className="space-y-8">
        <div className="flex justify-between items-center">
            <Button variant="outline" asChild>
                <Link href="/promoter/events">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to My Events
                </Link>
            </Button>
            <Button asChild>
                <Link href={`/promoter/events/${event.slug || event.id}/edit`}>
                    <Edit className="mr-2 h-4 w-4" /> Edit Event
                </Link>
            </Button>
        </div>

      <Card className="shadow-xl overflow-hidden">
        <div className="relative h-64 md:h-96 w-full">
          <Image src={event.imageUrl} alt={event.name} layout="fill" objectFit="cover" data-ai-hint="event banner large" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <div className="absolute bottom-0 left-0 p-6 md:p-8">
            <CardTitle className="text-3xl md:text-4xl font-bold text-primary-foreground mb-2">{event.name}</CardTitle>
            <Badge variant={event.isPublished ? "default" : "secondary"} className={event.isPublished ? "bg-accent text-accent-foreground" : ""}>
              {event.isPublished ? "Published" : "Draft"}
            </Badge>
          </div>
        </div>
        
        <CardContent className="p-6 md:p-8 grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <h3 className="text-xl font-semibold text-foreground">Event Details</h3>
            <div className="flex items-center text-muted-foreground">
              <Calendar className="h-5 w-5 mr-3 text-primary" />
              <span>{new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} at {new Date(event.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="flex items-center text-muted-foreground">
              <MapPin className="h-5 w-5 mr-3 text-primary" />
              <span>{event.location}</span>
            </div>
            <div className="flex items-center text-muted-foreground">
              <Users className="h-5 w-5 mr-3 text-primary" /> 
              <span>Category: {event.category}</span>
            </div>
            <CardDescription className="text-base leading-relaxed whitespace-pre-line">{event.description}</CardDescription>
          </div>
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-foreground">Quick Stats</h3>
            <Card className="bg-secondary/50">
                <CardHeader className="pb-2">
                    <CardDescription className="flex items-center"><Ticket className="h-4 w-4 mr-2 text-primary" />Tickets Sold / Capacity</CardDescription>
                    <CardTitle className="text-2xl">{totalSold} / {totalCapacity}</CardTitle>
                </CardHeader>
                <CardContent>
                     <Progress value={overallProgress} className="h-3" />
                </CardContent>
            </Card>
             <Card className="bg-secondary/50">
                <CardHeader>
                    <CardDescription className="flex items-center"><DollarSign className="h-4 w-4 mr-2 text-primary" />Total Revenue</CardDescription>
                    <CardTitle className="text-2xl">${totalRevenue.toLocaleString()}</CardTitle>
                </CardHeader>
            </Card>
            <Button className="w-full" variant="outline" asChild>
                <Link href={`/promoter/analytics?eventId=${event.id}`}>
                   <BarChart3 className="mr-2 h-4 w-4"/> View Detailed Analytics
                </Link>
            </Button>
            <Button className="w-full" asChild>
                <Link href={`/promoter/scan?eventId=${event.id}`}>
                    <QrCode className="mr-2 h-4 w-4"/> Start Ticket Scanning
                </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle>Ticket Types & Sales</CardTitle>
          <CardDescription>Manage ticket types for this event and monitor their sales.</CardDescription>
        </CardHeader>
        <CardContent>
          {ticketTypes.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ticket Name</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Sold / Capacity</TableHead>
                  <TableHead className="text-right w-32">Progress</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ticketTypes.map((tt) => {
                  const progress = tt.quantity > 0 ? (tt.sold / tt.quantity) * 100 : 0;
                  return (
                    <TableRow key={tt.id}>
                      <TableCell className="font-medium">{tt.name}</TableCell>
                      <TableCell className="text-right">${tt.price.toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        {tt.sold} / {tt.quantity}
                        {tt.sold === tt.quantity && tt.quantity > 0 && <Badge variant="destructive" className="ml-2 text-xs">Sold Out</Badge>}
                      </TableCell>
                       <TableCell className="text-right w-32">
                         <Progress value={progress} className="h-2"/>
                       </TableCell>
                      <TableCell className="text-right">${(tt.sold * tt.price).toLocaleString()}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <p className="text-muted-foreground text-center py-4">No ticket types configured for this event yet.</p>
          )}
        </CardContent>
        <CardFooter>
            <Button variant="secondary" asChild>
                <Link href={`/promoter/events/${event.slug || event.id}/tickets`}>
                    <Settings2 className="mr-2 h-4 w-4" /> Manage Ticket Types
                </Link>
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
