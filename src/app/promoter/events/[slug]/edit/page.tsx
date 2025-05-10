
"use client";

import * as React from 'react';
import { useParams, useRouter } from "next/navigation";
import { EventForm, type EventFormValues } from "@/components/promoter/EventForm";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import type { Event, TicketType } from '@/lib/types';
import { useAuth } from '@/hooks/useAuth';
import { getEventBySlugOrId, updateEvent, getTicketTypesForEvent, updateTicketType, addTicketTypeToEvent, deleteTicketTypeFromEvent } from '@/services/eventService'; 

export default function EditEventPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { currentUser, loading: authLoading } = useAuth();

  const [isLoading, setIsLoading] = React.useState(true); 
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
                    date: eventToEdit.date ? new Date(eventToEdit.date) : undefined, 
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
        setIsSubmitting(false); 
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
            imageUrl: values.imageUrl || initialEventData.imageUrl, 
            isPublished: values.isPublished,
            slug: values.slug,
        };
        await updateEvent(initialEventData.id, eventUpdateData);

        const existingTicketTypeIds = initialEventData.ticketTypes?.map(tt => tt.id).filter(id => !!id) as string[] || [];
        const submittedTicketTypeIds = values.ticketTypes?.map(tt => tt.id).filter(id => !!id) as string[] || [];

        if (values.ticketTypes) {
            for (const submittedTT of values.ticketTypes) {
                const { id, ...ttData } = submittedTT; 
                const ttToSave: Omit<TicketType, 'id' | 'eventId' | 'sold'> = {
                    name: ttData.name,
                    price: ttData.price,
                    quantity: ttData.quantity,
                };

                if (id && existingTicketTypeIds.includes(id)) {
                    const originalTT = initialEventData.ticketTypes?.find(t => t.id === id);
                    await updateTicketType(initialEventData.id!, id, {
                        name: submittedTT.name,
                        price: submittedTT.price,
                        quantity: submittedTT.quantity,
                        // sold: originalTT?.sold || 0, // 'sold' is managed by system, not form
                    });
                } else { 
                    await addTicketTypeToEvent(initialEventData.id!, ttToSave);
                }
            }
        }

        const idsToRemove = existingTicketTypeIds.filter(id => !submittedTicketTypeIds.includes(id));
        for (const idToRemove of idsToRemove) {
            // deleteTicketTypeFromEvent now checks for sales before deleting
            try {
                await deleteTicketTypeFromEvent(initialEventData.id!, idToRemove);
            } catch (deleteError: any) {
                 toast({
                    title: "Info",
                    description: deleteError.message || `Could not delete ticket type. It might have sales.`,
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
        defaultValues={initialEventData as EventFormValues}  
        isEditing={true}
        isLoading={isSubmitting}
      />
    </div>
  );
}
