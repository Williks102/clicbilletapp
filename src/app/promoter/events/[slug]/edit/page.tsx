"use client";

import type * as React from 'react';
import { useParams, useRouter } from "next/navigation";
import { EventForm, type EventFormValues } from "@/components/promoter/EventForm";
import { MOCK_EVENTS } from "@/lib/mockData";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function EditEventPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Ensure slug is a string
  const slug = typeof params.slug === 'string' ? params.slug : undefined;

  const eventToEdit = React.useMemo(() => {
    if (!slug) return undefined;
    return MOCK_EVENTS.find((event) => event.slug === slug || event.id === slug);
  }, [slug]);
  
  React.useEffect(() => {
    if (slug) { // Only proceed if slug is defined
        // Simulate fetching data
        setTimeout(() => {
            if (!eventToEdit) {
                toast({
                    title: "Error",
                    description: "Event not found.",
                    variant: "destructive",
                });
                router.push("/promoter/events");
            }
            setIsLoading(false);
        }, 500); // Simulate network delay
    } else if (params.slug) { // If params.slug exists but isn't a string (e.g. string[]), it's an invalid slug
        toast({
            title: "Error",
            description: "Invalid event identifier.",
            variant: "destructive",
        });
        router.push("/promoter/events");
        setIsLoading(false);
    }
    // If params.slug is not available yet, isLoading remains true, effect will re-run
  }, [slug, eventToEdit, router, toast, params.slug]);


  const handleSubmit = async (values: EventFormValues) => {
    setIsSubmitting(true);
    console.log("Form submitted for editing event:", eventToEdit?.id, values);
    // In a real app, you would send this data to your backend API
    // For example: await updateEvent(eventToEdit.id, values);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Find and update the event in MOCK_EVENTS (for demo purposes)
    const eventIndex = MOCK_EVENTS.findIndex(e => e.id === eventToEdit?.id);
    if (eventIndex !== -1) {
        MOCK_EVENTS[eventIndex] = {
            ...MOCK_EVENTS[eventIndex],
            ...values,
            date: values.date.toISOString(), // Convert Date object back to ISO string
        };
    }

    toast({
      title: "Event Updated!",
      description: `"${values.name}" has been successfully updated.`,
    });
    setIsSubmitting(false);
    router.push(`/promoter/events/${values.slug || eventToEdit?.id}`); // Navigate to the event detail page
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg text-muted-foreground">Loading event details...</p>
      </div>
    );
  }

  if (!eventToEdit) {
    // This case should ideally be handled by the useEffect redirect,
    // but as a fallback:
    return (
      <div className="text-center py-10">
        <p className="text-xl text-destructive">Event not found.</p>
        <Button asChild variant="link" className="mt-4">
            <Link href="/promoter/events">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to My Events
            </Link>
        </Button>
      </div>
    );
  }
  
  // Prepare defaultValues, converting date string to Date object
  const defaultEventValues = {
    ...eventToEdit,
    date: eventToEdit.date ? new Date(eventToEdit.date) : undefined,
  };


  return (
    <div className="space-y-6">
        <Button variant="outline" asChild className="mb-6">
            <Link href={`/promoter/events/${eventToEdit.slug || eventToEdit.id}`}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Event Details
            </Link>
        </Button>
      <EventForm 
        onSubmit={handleSubmit} 
        defaultValues={eventToEdit} 
        isEditing={true}
        isLoading={isSubmitting}
      />
    </div>
  );
}
