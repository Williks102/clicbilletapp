
"use client";

import * as React from 'react';
import { useParams, useRouter } from "next/navigation";
import { EventForm, type EventFormValues } from "@/components/promoter/EventForm";
// MOCK_EVENTS and MOCK_TICKET_TYPES removed as we use Firestore
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import type { Event, TicketType } from '@/lib/types';
import { useAuth } from '@/hooks/useAuth';
import { getEventBySlugOrId, updateEvent, getTicketTypesForEvent, updateTicketType, addTicketTypeToEvent, deleteTicketTypeFromEvent } from '@/services/eventService'; // Import Firestore services

export default function EditEventPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { currentUser, loading: authLoading } = useAuth();

  const [isLoading, setIsLoading] = React.useState(true); // For event data loading
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [initialEventData, setInitialEventData] = React.useState< (Partial<Event> & { ticketTypes?: Partial<TicketType>[] }) | null >(null);

  const slugOrId = typeof params.slug === 'string' ? params.slug : undefined;
  
  React.useEffect(() => {
    if (authLoading) return;

    if (!currentUser || currentUser.role !== 'promoter') {
      toast({ title: "Access Denied", description: "You must be a promoter to edit events.", variant: "destructive" });
      router.push("/login");
      return;
    }

    if (slugOrId) { 
        const fetchEventData = async () => {
            try {
                const eventToEdit = await getEventBySlugOrId(slugOrId);
                
                if (!eventToEdit || eventToEdit.promoterId !== currentUser.id) {
                    toast({
                        title: "Error",
                        description: "Event not found or you don't have permission to edit it.",
                        variant: "destructive",
                    });
                    router.push("/promoter/events");
                    return;
                }
                
                const eventTicketTypes = await getTicketTypesForEvent(eventToEdit.id);
                setInitialEventData({
                    ...eventToEdit,
                    date: eventToEdit.date ? new Date(eventToEdit.date) : undefined, // Ensure date is a Date object
                    ticketTypes: eventTicketTypes.map(tt => ({...tt})),
                });
            } catch (error) {
                console.error("Error fetching event for edit:", error);
                toast({ title: "Error", description: "Could not load event data.", variant: "destructive" });
                router.push("/promoter/events");
            } finally {
                setIsLoading(false);
            }
        };
        fetchEventData();
    } else if (params.slug) { 
        toast({ title: "Error", description: "Invalid event identifier.", variant: "destructive" });
        router.push("/promoter/events");
        setIsLoading(false);
    }
  }, [slugOrId, router, toast, params.slug, currentUser, authLoading]);


  const handleSubmit = async (values: EventFormValues) => {
    if (!initialEventData || !initialEventData.id || !currentUser || currentUser.role !== 'promoter' || initialEventData.promoterId !== currentUser.id) {
        toast({ title: "Error", description: "Original event data not found or permission denied.", variant: "destructive" });
        setIsSubmitting(false); // Ensure loading state is reset
        return;
    }
    setIsSubmitting(true);
    
    try {
        const eventUpdateData: Partial<Event> = {
            name: values.name,
            date: values.date.toISOString(), 
            location: values.location,
            description: values.description,
            category: values.category,
            imageUrl: values.imageUrl || initialEventData.imageUrl, // Keep old if new is empty
            isPublished: values.isPublished,
            slug: values.slug,
            // promoterId and promoterName should not be changed here
        };
        await updateEvent(initialEventData.id, eventUpdateData);

        const existingTicketTypeIds = initialEventData.ticketTypes?.map(tt => tt.id).filter(id => !!id) as string[] || [];
        const submittedTicketTypeIds = values.ticketTypes?.map(tt => tt.id).filter(id => !!id) as string[] || [];

        // Update or Add ticket types
        if (values.ticketTypes) {
            for (const submittedTT of values.ticketTypes) {
                const { id, ...ttData } = submittedTT; // sold should not be updated here
                const ttToSave: Omit<TicketType, 'id' | 'eventId' | 'sold'> = {
                    name: ttData.name,
                    price: ttData.price,
                    quantity: ttData.quantity,
                };

                if (id && existingTicketTypeIds.includes(id)) {
                    // Update existing ticket type (cannot update 'sold' from form)
                    const originalTT = initialEventData.ticketTypes?.find(t => t.id === id);
                    await updateTicketType(initialEventData.id!, id, {
                        name: submittedTT.name,
                        price: submittedTT.price,
                        quantity: submittedTT.quantity,
                        sold: originalTT?.sold || 0, // Preserve original sold count
                    } as TicketType);
                } else { 
                    // Add new ticket type
                    await addTicketTypeToEvent(initialEventData.id!, ttToSave);
                }
            }
        }

        // Delete ticket types that were removed from the form
        const idsToRemove = existingTicketTypeIds.filter(id => !submittedTicketTypeIds.includes(id));
        for (const idToRemove of idsToRemove) {
            const originalTT = initialEventData.ticketTypes?.find(t => t.id === idToRemove);
            if (originalTT && originalTT.sold === 0) {
                await deleteTicketTypeFromEvent(initialEventData.id!, idToRemove);
            } else if (originalTT && originalTT.sold && originalTT.sold > 0) {
                toast({
                    title: "Info",
                    description: `Ticket type "${originalTT.name}" was not removed because it has sales.`,
                    variant: "default",
                    duration: 5000
                });
            }
        }

        toast({
          title: "Event Updated!",
          description: `"${values.name}" and its ticket types have been successfully updated.`,
        });
        router.push(`/promoter/events/${values.slug || initialEventData.id}`); 
    } catch (error) {
        console.error("Error updating event:", error);
        toast({
            title: "Event Update Failed",
            description: "An unexpected error occurred. Please try again.",
            variant: "destructive",
        });
    } finally {
        setIsSubmitting(false);
    }
  };

  if (authLoading || isLoading || !initialEventData) {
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
        defaultValues={initialEventData as EventFormValues}  // Cast as defaultValues are partial
        isEditing={true}
        isLoading={isSubmitting}
      />
    </div>
  );
}
