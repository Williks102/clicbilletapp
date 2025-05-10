
"use client";

import * as React from 'react';
import { useRouter } from "next/navigation";
import Link from 'next/link';
import { EventForm, type EventFormValues } from "@/components/promoter/EventForm";
import { MOCK_EVENTS, MOCK_USERS, MOCK_TICKET_TYPES } from "@/lib/mockData";
import { useToast } from "@/hooks/use-toast";
import type { Event, TicketType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react'; // Loader2 removed as it's handled in EventForm

export default function CreateEventPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const currentPromoterId = 'promoter1'; 
  const currentPromoter = MOCK_USERS.find(user => user.id === currentPromoterId && user.role === 'promoter');

  const handleSubmit = async (values: EventFormValues) => {
    if (!currentPromoter) {
        toast({
            title: "Error",
            description: "Promoter information not found. Cannot create event.",
            variant: "destructive",
        });
        return;
    }
    setIsSubmitting(true);
    console.log("Form submitted for creating event and tickets:", values);

    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newEventId = `event${MOCK_EVENTS.length + 1}_${Date.now()}`;
    const newEvent: Event = {
      id: newEventId, 
      promoterId: currentPromoter.id,
      promoterName: currentPromoter.name,
      name: values.name,
      date: values.date.toISOString(),
      location: values.location,
      description: values.description,
      category: values.category, // Category name from form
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

  // EventForm now fetches categories and can set its own default for category
  const defaultNewEventValues: EventFormValues = {
    name: "",
    date: new Date(), 
    location: "",
    description: "",
    category: "", // Let EventForm handle default category after fetching
    imageUrl: "",
    isPublished: false,
    slug: "",
    ticketTypes: [
      { name: "Standard", price: 10, quantity: 100, sold: 0 }
    ],
  };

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
