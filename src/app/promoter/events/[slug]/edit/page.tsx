"use client";

import * as React from 'react'; // Ensured React is imported
import { useParams, useRouter } from "next/navigation";
import { EventForm, type EventFormValues } from "@/components/promoter/EventForm";
import { MOCK_EVENTS, MOCK_TICKET_TYPES } from "@/lib/mockData"; // Added MOCK_TICKET_TYPES
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import type { Event, TicketType } from '@/lib/types'; // Added TicketType

export default function EditEventPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [initialEventData, setInitialEventData] = React.useState< (Partial<Event> & { ticketTypes?: Partial<TicketType>[] }) | null >(null);


  const slug = typeof params.slug === 'string' ? params.slug : undefined;
  
  React.useEffect(() => {
    if (slug) { 
        setTimeout(() => {
            const eventToEdit = MOCK_EVENTS.find((event) => event.slug === slug || event.id === slug);
            if (!eventToEdit) {
                toast({
                    title: "Error",
                    description: "Event not found.",
                    variant: "destructive",
                });
                router.push("/promoter/events");
                setIsLoading(false);
                return;
            }
            
            const eventTicketTypes = MOCK_TICKET_TYPES.filter(tt => tt.eventId === eventToEdit.id);
            setInitialEventData({
                ...eventToEdit,
                date: eventToEdit.date ? new Date(eventToEdit.date) : undefined, // Ensure date is Date object
                ticketTypes: eventTicketTypes.map(tt => ({...tt})), // Pass a copy
            });
            setIsLoading(false);
        }, 500); 
    } else if (params.slug) { 
        toast({
            title: "Error",
            description: "Invalid event identifier.",
            variant: "destructive",
        });
        router.push("/promoter/events");
        setIsLoading(false);
    }
  }, [slug, router, toast, params.slug]);


  const handleSubmit = async (values: EventFormValues) => {
    if (!initialEventData || !initialEventData.id) {
        toast({ title: "Error", description: "Original event data not found.", variant: "destructive" });
        return;
    }
    setIsSubmitting(true);
    console.log("Form submitted for editing event and tickets:", initialEventData.id, values);
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const eventIndex = MOCK_EVENTS.findIndex(e => e.id === initialEventData.id);
    if (eventIndex !== -1) {
        MOCK_EVENTS[eventIndex] = {
            ...MOCK_EVENTS[eventIndex], // Keep original promoterId, promoterName
            id: initialEventData.id, // Ensure ID is preserved
            name: values.name,
            date: values.date.toISOString(), 
            location: values.location,
            description: values.description,
            category: values.category,
            imageUrl: values.imageUrl || MOCK_EVENTS[eventIndex].imageUrl, // Keep old if new is empty
            isPublished: values.isPublished,
            slug: values.slug,
        };
    }

    // Handle ticket types: update existing, add new, remove old
    const existingTicketTypeIds = initialEventData.ticketTypes?.map(tt => tt.id).filter(id => !!id) || [];
    const submittedTicketTypeIds = values.ticketTypes?.map(tt => tt.id).filter(id => !!id) || [];

    // 1. Update or Add ticket types
    values.ticketTypes?.forEach(submittedTT => {
        if (submittedTT.id && existingTicketTypeIds.includes(submittedTT.id)) { // Existing, needs update
            const ttIndex = MOCK_TICKET_TYPES.findIndex(tt => tt.id === submittedTT.id);
            if (ttIndex > -1) {
                MOCK_TICKET_TYPES[ttIndex] = {
                    ...MOCK_TICKET_TYPES[ttIndex], // Preserve original sold count if not in form
                    ...submittedTT,
                    eventId: initialEventData.id!, // ensure eventId is linked
                };
            }
        } else { // New ticket type
            const newTT: TicketType = {
                id: `tt_${initialEventData.id}_${MOCK_TICKET_TYPES.length + 1}_${Date.now()}`,
                eventId: initialEventData.id!,
                name: submittedTT.name,
                price: submittedTT.price,
                quantity: submittedTT.quantity,
                sold: 0, 
            };
            MOCK_TICKET_TYPES.push(newTT);
        }
    });

    // 2. Remove ticket types that are no longer in the form (and had an ID)
    // This part needs careful implementation if we want to hard delete.
    // For now, MOCK_TICKET_TYPES will just grow if types are removed from form and re-added later.
    // A more robust solution would filter MOCK_TICKET_TYPES or mark as inactive.
    // Simple removal for demo:
    const idsToRemove = existingTicketTypeIds.filter(id => !submittedTicketTypeIds.includes(id));
    idsToRemove.forEach(idToRemove => {
        const ttIndex = MOCK_TICKET_TYPES.findIndex(tt => tt.id === idToRemove && tt.eventId === initialEventData.id);
        // IMPORTANT: Only remove if no tickets sold. This is a business rule.
        if (ttIndex > -1 && MOCK_TICKET_TYPES[ttIndex].sold === 0) {
            MOCK_TICKET_TYPES.splice(ttIndex, 1);
        } else if (ttIndex > -1 && MOCK_TICKET_TYPES[ttIndex].sold > 0) {
             toast({
                title: "Info",
                description: `Ticket type "${MOCK_TICKET_TYPES[ttIndex].name}" was not removed because it has sales.`,
                variant: "default",
                duration: 5000
            });
        }
    });


    toast({
      title: "Event Updated!",
      description: `"${values.name}" and its ticket types have been successfully updated.`,
    });
    setIsSubmitting(false);
    router.push(`/promoter/events/${values.slug || initialEventData.id}`); 
  };

  if (isLoading || !initialEventData) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg text-muted-foreground">Loading event details...</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
        <Button variant="outline" asChild className="mb-6">
            <Link href={`/promoter/events/${initialEventData.slug || initialEventData.id}`}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Event Details
            </Link>
        </Button>
      <EventForm 
        onSubmit={handleSubmit} 
        defaultValues={initialEventData} 
        isEditing={true}
        isLoading={isSubmitting}
      />
    </div>
  );
}
