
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
import { addEvent, addTicketTypesForEvent } from '@/services/eventService'; // Import Firestore services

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
        setIsSubmitting(false); // Ensure loading state is reset
        return;
    }
    setIsSubmitting(true);
    console.log("Form submitted for creating event and tickets:", values);

    try {
      const newEventData: Omit<Event, 'id' | 'promoterName'> = {
        promoterId: currentUser.id,
        name: values.name,
        date: values.date.toISOString(),
        location: values.location,
        description: values.description,
        category: values.category,
        imageUrl: values.imageUrl || `https://picsum.photos/seed/${encodeURIComponent(values.slug || Date.now().toString())}/600/400`,
        isPublished: values.isPublished,
        slug: values.slug,
      };

      const createdEvent = await addEvent(newEventData, currentUser.name); // Pass promoterName

      if (values.ticketTypes && values.ticketTypes.length > 0) {
        const ticketTypesToAdd: Omit<TicketType, 'id' | 'eventId' | 'sold'>[] = values.ticketTypes.map(tt => ({
          name: tt.name,
          price: tt.price,
          quantity: tt.quantity,
        }));
        await addTicketTypesForEvent(createdEvent.id, ticketTypesToAdd);
      } else {
          toast({
              title: "Warning",
              description: `Event "${values.name}" created, but no ticket types were defined. You can add them by editing the event.`,
              variant: "default",
              duration: 7000,
          });
      }

      toast({
        title: "Event Created!",
        description: `"${createdEvent.name}" and its ticket types have been successfully created.`,
      });
      router.push(`/promoter/events/${createdEvent.slug || createdEvent.id}`);
    } catch (error) {
        console.error("Error creating event:", error);
        toast({
            title: "Event Creation Failed",
            description: "An unexpected error occurred. Please try again.",
            variant: "destructive",
        });
    } finally {
        setIsSubmitting(false);
    }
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
