"use client";

import * as React from 'react';
import { useRouter } from "next/navigation";
import Link from 'next/link';
import { EventForm, type EventFormValues } from "@/components/promoter/EventForm";
import { useToast } from "@/hooks/use-toast";
import type { Event, TicketType, EventCategory } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { addEvent, addTicketTypesForEvent } from '@/services/eventService'; 
import { getCategories } from '@/services/categoryService';

export default function CreateEventPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { currentUser, loading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [defaultCategory, setDefaultCategory] = React.useState("");
  const [isLoadingDefaults, setIsLoadingDefaults] = React.useState(true);

  React.useEffect(() => {
    if (!authLoading && (!currentUser || currentUser.role !== 'promoter')) {
      toast({
        title: "Access Denied",
        description: "You must be logged in as a promoter to create events.",
        variant: "destructive",
      });
      router.push('/login');
      setIsLoadingDefaults(false); // Stop loading if redirecting
    } else if (!authLoading && currentUser && currentUser.role === 'promoter') {
      const fetchDefaultCategory = async () => {
        try {
          const categories = await getCategories();
          if (categories.length > 0) {
            setDefaultCategory(categories[0].name);
          }
        } catch (error) {
          console.error("Failed to fetch default category", error);
          // Keep defaultCategory as "" if fetching fails
        } finally {
          setIsLoadingDefaults(false);
        }
      };
      fetchDefaultCategory();
    } else if (authLoading) {
      // Still loading auth, keep isLoadingDefaults true
      setIsLoadingDefaults(true);
    }
  }, [authLoading, currentUser, router, toast]);


  const handleSubmit = async (values: EventFormValues) => {
    if (authLoading || !currentUser || currentUser.role !== 'promoter') {
        toast({
            title: "Error",
            description: "Promoter information not found or invalid. Cannot create event.",
            variant: "destructive",
        });
        setIsSubmitting(false); 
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

      const createdEvent = await addEvent(newEventData); 
      // Pass promoterName to addEvent from currentUser.name
      // const createdEvent = await addEvent(newEventData, currentUser.name || 'Unknown Promoter');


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
              description: `Event "${createdEvent.name}" created, but no ticket types were defined. You can add them by editing the event.`,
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
    category: defaultCategory, 
    imageUrl: "",
    isPublished: false,
    slug: "",
    ticketTypes: [
      { name: "Standard", price: 10, quantity: 100, sold: 0 }
    ],
  };

  if (authLoading || isLoadingDefaults) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!currentUser || currentUser.role !== 'promoter') {
     return null; 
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
        defaultValues={{...defaultNewEventValues, category: defaultCategory || ""}} 
        isEditing={false}
        isLoading={isSubmitting}
      />
    </div>
  );
}
