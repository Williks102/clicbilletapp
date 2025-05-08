
"use client";

import * as React from 'react';
import { useRouter } from "next/navigation";
import Link from 'next/link';
import { EventForm, type EventFormValues } from "@/components/promoter/EventForm";
import { MOCK_EVENTS, MOCK_USERS } from "@/lib/mockData";
import { useToast } from "@/hooks/use-toast";
import type { Event } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';

export default function CreateEventPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Mock current promoter (replace with actual auth logic)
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
    console.log("Form submitted for creating event:", values);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newEvent: Event = {
      id: `event${MOCK_EVENTS.length + 1}`, // Simple ID generation for mock data
      promoterId: currentPromoter.id,
      promoterName: currentPromoter.name,
      ...values,
      date: values.date.toISOString(), // Convert Date object to ISO string
    };

    MOCK_EVENTS.push(newEvent);

    toast({
      title: "Event Created!",
      description: `"${values.name}" has been successfully created.`,
    });
    setIsSubmitting(false);
    router.push(`/promoter/events/${values.slug || newEvent.id}`); // Navigate to the event detail page
  };

  // Default values for a new event, can be customized
  const defaultNewEventValues: Partial<EventFormValues> = {
    name: "",
    date: new Date(), // Default to today, EventForm might adjust
    location: "",
    description: "",
    category: "", // Default to first category or let user select
    imageUrl: "",
    isPublished: false,
    slug: "",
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
