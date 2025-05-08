"use client";

import * as React from 'react';
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { MOCK_EVENTS, MOCK_TICKET_TYPES } from "@/lib/mockData";
import type { Event, TicketType } from '@/lib/types';
import { TicketTypeForm, type TicketTypeFormValues } from "@/components/promoter/TicketTypeForm";
import { useToast } from "@/hooks/use-toast";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, DollarSign, Edit, Hash, Info, Loader2, PlusCircle, Trash2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export default function ManageTicketTypesPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();

  const [event, setEvent] = React.useState<Event | null | undefined>(undefined); // undefined for loading, null for not found
  const [ticketTypes, setTicketTypes] = React.useState<TicketType[]>([]);
  const [isLoadingEvent, setIsLoadingEvent] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const slug = typeof params.slug === 'string' ? params.slug : undefined;

  React.useEffect(() => {
    if (slug) {
      const foundEvent = MOCK_EVENTS.find(e => e.slug === slug || e.id === slug);
      setEvent(foundEvent || null); // Set to null if not found
      if (foundEvent) {
        const eventTicketTypes = MOCK_TICKET_TYPES.filter(tt => tt.eventId === foundEvent.id)
                                  .sort((a,b) => a.price - b.price); // Sort by price or name
        setTicketTypes(eventTicketTypes);
      }
      setIsLoadingEvent(false);
    } else {
      toast({ title: "Error", description: "Invalid event identifier.", variant: "destructive" });
      router.push("/promoter/events");
      setIsLoadingEvent(false);
    }
  }, [slug, router, toast]);

  const handleAddTicketType = async (values: TicketTypeFormValues) => {
    if (!event) {
      toast({ title: "Error", description: "Event not found.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    const newTicketType: TicketType = {
      id: `tt_${event.id}_${Date.now()}`, // Simple unique ID
      eventId: event.id,
      name: values.name,
      price: values.price,
      quantity: values.quantity,
      sold: 0, // New ticket types start with 0 sold
    };

    MOCK_TICKET_TYPES.push(newTicketType);
    // Update local state to re-render
    setTicketTypes(prev => [...prev, newTicketType].sort((a,b) => a.price - b.price));

    toast({
      title: "Ticket Type Added!",
      description: `"${values.name}" has been successfully added to ${event.name}.`,
    });
    setIsSubmitting(false);
    // Optionally reset form or clear fields here if TicketTypeForm had a reset function exposed via ref
  };
  
  // Placeholder for delete functionality
  const handleDeleteTicketType = async (ticketTypeId: string) => {
    toast({
        title: "Action Not Implemented",
        description: "Deleting ticket types is not yet available in this demo.",
        variant: "default"
    });
    console.log("Attempting to delete ticket type:", ticketTypeId);
    // In a real app:
    // Find index: const ticketIndex = MOCK_TICKET_TYPES.findIndex(tt => tt.id === ticketTypeId);
    // If found, MOCK_TICKET_TYPES.splice(ticketIndex, 1);
    // setTicketTypes(prev => prev.filter(tt => tt.id !== ticketTypeId));
    // toast({ title: "Ticket Type Deleted" });
  }


  if (isLoadingEvent) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg text-muted-foreground">Loading event ticket details...</p>
      </div>
    );
  }

  if (event === null) { // Explicitly check for null (not found)
    return (
      <div className="text-center py-10">
        <Info className="h-16 w-16 text-destructive mx-auto mb-4" />
        <h1 className="text-2xl font-bold">Event Not Found</h1>
        <p className="text-muted-foreground mb-6">The event you are trying to manage tickets for does not exist.</p>
        <Button asChild variant="outline">
          <Link href="/promoter/events"><ArrowLeft className="mr-2 h-4 w-4" /> Back to My Events</Link>
        </Button>
      </div>
    );
  }
  
  if (!event) { // Should not be hit if isLoadingEvent is false and event is not null, but as a safe guard.
     return <p>Error: Event could not be loaded.</p>
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
            <Button variant="outline" asChild className="mb-2">
                <Link href={`/promoter/events/${event.slug || event.id}`}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Event Details
                </Link>
            </Button>
            <h1 className="text-3xl font-bold">Manage Ticket Types for "{event.name}"</h1>
            <p className="text-muted-foreground">Add, view, or modify ticket categories for this event.</p>
        </div>
      </div>
      
      <div className="grid lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2">
            <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle className="text-2xl">Current Ticket Types</CardTitle>
                    <CardDescription>Overview of tickets available for "{event.name}".</CardDescription>
                </CardHeader>
                <CardContent>
                    {ticketTypes.length > 0 ? (
                    <Table>
                        <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead className="text-right">Price</TableHead>
                            <TableHead className="text-right">Sold / Capacity</TableHead>
                            <TableHead className="text-center w-32">Sales Progress</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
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
                                    {tt.sold === tt.quantity && tt.quantity > 0 && <Badge variant="destructive" className="ml-2">Sold Out</Badge>}
                                </TableCell>
                                <TableCell className="text-center">
                                    <Progress value={progress} className="h-2" />
                                    <span className="text-xs text-muted-foreground">{Math.round(progress)}%</span>
                                </TableCell>
                                <TableCell className="text-right">
                                    {/* <Button variant="ghost" size="icon" className="mr-1" onClick={() => alert('Edit not implemented yet.')}>
                                        <Edit className="h-4 w-4" />
                                    </Button> */}
                                    <Button variant="ghost" size="icon" onClick={() => handleDeleteTicketType(tt.id)} disabled={tt.sold > 0}>
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                     {tt.sold > 0 && <FormDescription className="text-xs mt-1">Cannot delete if tickets sold.</FormDescription>}
                                </TableCell>
                            </TableRow>
                            );
                        })}
                        </TableBody>
                    </Table>
                    ) : (
                    <div className="text-center py-8">
                        <TicketIcon className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground font-semibold">No ticket types defined yet for this event.</p>
                        <p className="text-sm text-muted-foreground">Use the form to add your first ticket type.</p>
                    </div>
                    )}
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-1 sticky top-24">
            <TicketTypeForm 
                onSubmit={handleAddTicketType} 
                isLoading={isSubmitting}
            />
        </div>
      </div>


    </div>
  );
}