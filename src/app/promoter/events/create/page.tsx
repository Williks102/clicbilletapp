
"use client";

import * as React from 'react';
import { useRouter } from "next/navigation";
import Link from 'next/link';
import { EventForm, type EventFormValues } from "@/components/promoter/EventForm";
import { MOCK_EVENTS, MOCK_TICKET_TYPES } from "@/lib/mockData"; // MOCK_USERS removed
import { useToast } from "@/hooks/use-toast";
import type { Event, TicketType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth'; // Import useAuth

export default function CreateEventPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { currentUser, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (!authLoading && (!currentUser || currentUser.role !== 'promoter')) {
      toast({
        title: "Access Denied",
        description: "You must be logged in as a promoter to create events.",
        variant: "destructive",
      });
      router.push('/login');
    }
  }, [authLoading, currentUser, router, toast]);


  const handleSubmit = async (values: EventFormValues) => {
    if (authLoading || !currentUser || currentUser.role !== 'promoter') {
        toast({
            title: "Error",
            description: "Promoter information not found or invalid. Cannot create event.",
            variant: "destructive",
        });
        return;
    }
    setIsSubmitting(true);
    console.log("Form submitted for creating event and tickets:", values);

    // Simulate API call to create event and tickets
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newEventId = `event${MOCK_EVENTS.length + 1}_${Date.now()}`;
    const newEvent: Event = {
      id: newEventId, 
      promoterId: currentUser.id, // Use logged-in promoter's ID
      promoterName: currentUser.name, // Use logged-in promoter's name
      name: values.name,
      date: values.date.toISOString(),
      location: values.location,
      description: values.description,
      category: values.category, 
      imageUrl: values.imageUrl || `https://picsum.photos/seed/${encodeURIComponent(values.slug || newEventId)}/600/400`,
      isPublished: values.isPublished,
      slug: values.slug,
    };

    MOCK_EVENTS.push(newEvent);

    if (values.ticketTypes && values.ticketTypes.length > 0) {
      values.ticketTypes.forEach(ttForm => {
        const newTicketType: TicketType = {
          id: `tt_${newEventId}_${MOCK_TICKET_TYPES.length + 1}_${Date.now()}`,
          eventId: newEventId,
          name: ttForm.name,
          price: ttForm.price,
          quantity: ttForm.quantity,
          sold: 0,
        };
        MOCK_TICKET_TYPES.push(newTicketType);
      });
    } else {
        toast({
            title: "Warning",
            description: `Event "${values.name}" created, but no ticket types were defined. You can add them by editing the event.`,
            variant: "default",
            duration: 7000,
        })
    }

    toast({
      title: "Event Created!",
      description: `"${values.name}" and its ticket types have been successfully created.`,
    });
    setIsSubmitting(false);
    router.push(`/promoter/events/${values.slug || newEvent.id}`); 
  };
  
  const defaultNewEventValues: EventFormValues = {
    name: "",
    date: new Date(), 
    location: "",
    description: "",
    category: "", 
    imageUrl: "",
    isPublished: false,
    slug: "",
    ticketTypes: [
      { name: "Standard", price: 10, quantity: 100, sold: 0 }
    ],
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg text-muted-foreground">Loading...</p>
      </div>
    );
  }

  // currentUser might be null if not logged in or role mismatch, handled by useEffect redirect
  if (!currentUser || currentUser.role !== 'promoter') {
     return null; // Or a more specific "Access Denied" component
  }


  return (
    <div className="space-y-6">
      <Button variant="outline" asChild className="mb-6">
        <Link href="/promoter/events">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to My Events
        </Link>
      </Button>
      <EventForm 
        onSubmit={handleSubmit} 
        defaultValues={defaultNewEventValues} 
        isEditing={false}
        isLoading={isSubmitting}
      />
    </div>
  );
}
