
"use client";

import * as React from 'react';
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import type { Event, TicketType } from '@/lib/types';
import { TicketTypeForm, type TicketTypeFormValues } from "@/components/promoter/TicketTypeForm";
import { useToast } from "@/hooks/use-toast";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { ArrowLeft, DollarSign, Edit, Hash, Info, Loader2, PlusCircle, Ticket as TicketIcon, Trash2 } from 'lucide-react'; 
import { Progress } from '@/components/ui/progress';
import { getEventBySlugOrId, getTicketTypesForEvent, addTicketTypeToEvent, updateTicketType, deleteTicketTypeFromEvent } from '@/services/eventService';
import { useAuth } from '@/hooks/useAuth';

export default function ManageTicketTypesPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { currentUser, loading: authLoading } = useAuth();

  const [event, setEvent] = React.useState<Event | null | undefined>(undefined);
  const [ticketTypes, setTicketTypes] = React.useState<TicketType[]>([]);
  const [isLoadingPage, setIsLoadingPage] = React.useState(true); // Combined loading state
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  
  const [editingTicketType, setEditingTicketType] = React.useState<TicketType | null>(null);

  const slug = typeof params.slug === 'string' ? params.slug : undefined;

  React.useEffect(() => {
    if (authLoading) return; // Wait for auth state to resolve

    if (!currentUser || currentUser.role !== 'promoter') {
      toast({ title: "Access Denied", description: "You must be a promoter to manage tickets.", variant: "destructive" });
      router.push("/login");
      setIsLoadingPage(false);
      return;
    }

    if (slug) {
      const fetchEventAndTickets = async () => {
        try {
          const foundEvent = await getEventBySlugOrId(slug);
          if (!foundEvent || foundEvent.promoterId !== currentUser.id) {
            toast({ title: "Error", description: "Event not found or you don't have permission to manage its tickets.", variant: "destructive" });
            setEvent(null);
            router.push("/promoter/events");
          } else {
            setEvent(foundEvent);
            const eventTicketTypes = await getTicketTypesForEvent(foundEvent.id);
            setTicketTypes(eventTicketTypes.sort((a,b) => a.price - b.price));
          }
        } catch (error) {
          console.error("Error fetching event/tickets:", error);
          toast({ title: "Error", description: "Could not load event or ticket data.", variant: "destructive" });
          setEvent(null);
          router.push("/promoter/events");
        } finally {
          setIsLoadingPage(false);
        }
      };
      fetchEventAndTickets();
    } else {
      toast({ title: "Error", description: "Invalid event identifier.", variant: "destructive" });
      router.push("/promoter/events");
      setIsLoadingPage(false);
    }
  }, [slug, router, toast, currentUser, authLoading]);

  const resetFormToDefault = () => {
    setEditingTicketType(null);
  };

  const handleAddTicketType = async (values: TicketTypeFormValues) => {
    if (!event) {
      toast({ title: "Error", description: "Event not found.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      const newTicketTypeData: Omit<TicketType, 'id' | 'eventId' | 'sold'> = {
        name: values.name,
        price: values.price,
        quantity: values.quantity,
      };
      const addedTicketType = await addTicketTypeToEvent(event.id, newTicketTypeData);
      setTicketTypes(prev => [...prev, addedTicketType].sort((a,b) => a.price - b.price));
      toast({
        title: "Ticket Type Added!",
        description: `"${values.name}" has been successfully added to ${event.name}.`,
      });
      resetFormToDefault(); 
    } catch (error) {
      console.error("Error adding ticket type:", error);
      toast({ title: "Error", description: "Could not add ticket type.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateTicketType = async (values: TicketTypeFormValues) => {
    if (!editingTicketType || !event) {
      toast({ title: "Error", description: "No ticket type selected or event not found.", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      const ticketTypeUpdateData: Partial<Omit<TicketType, 'id' | 'eventId'>> = {
        name: values.name,
        price: values.price,
        quantity: values.quantity,
        // 'sold' is not updatable from here
      };
      await updateTicketType(event.id, editingTicketType.id, ticketTypeUpdateData);
      setTicketTypes(prev => prev.map(tt => tt.id === editingTicketType.id ? { ...editingTicketType, ...ticketTypeUpdateData } : tt).sort((a,b) => a.price - b.price));
      toast({
        title: "Ticket Type Updated!",
        description: `"${values.name}" has been successfully updated.`,
      });
      resetFormToDefault();
    } catch (error) {
      console.error("Error updating ticket type:", error);
      toast({ title: "Error", description: "Could not update ticket type.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleDeleteTicketType = async (ticketTypeId: string) => {
    if (!event) return;
    setIsSubmitting(true); // Disable buttons during delete
    try {
      await deleteTicketTypeFromEvent(event.id, ticketTypeId);
      setTicketTypes(prev => prev.filter(tt => tt.id !== ticketTypeId));
      const ticketToDelete = ticketTypes.find(tt => tt.id === ticketTypeId);
      toast({
        title: "Ticket Type Deleted",
        description: `Ticket type "${ticketToDelete?.name || 'Unknown'}" has been deleted.`,
      });
    } catch (error: any) {
      console.error("Error deleting ticket type:", error);
      toast({ title: "Error", description: error.message || "Could not delete ticket type.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (ticketType: TicketType) => {
    setEditingTicketType(ticketType);
  };
  
  const handleCancelEdit = () => {
    resetFormToDefault();
  };

  if (authLoading || isLoadingPage) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg text-muted-foreground">Loading ticket management...</p>
      </div>
    );
  }

  if (event === null) {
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
  
  if (!event) {
     return <p>Error: Event could not be loaded.</p>;
  }

  const formSubmitHandler = editingTicketType ? handleUpdateTicketType : handleAddTicketType;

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
                            <TableHead>Name/Category</TableHead>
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
                                <TableCell className="text-right space-x-1">
                                    <Button variant="ghost" size="icon" onClick={() => handleEditClick(tt)} disabled={isSubmitting}>
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="ghost" size="icon" disabled={isSubmitting || tt.sold > 0}>
                                                <Trash2 className="h-4 w-4 text-destructive" />
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This action cannot be undone. This will permanently delete the ticket type "{tt.name}".
                                                {tt.sold > 0 && " This ticket type has sales and cannot be deleted."}
                                            </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                            <AlertDialogCancel disabled={isSubmitting}>Cancel</AlertDialogCancel>
                                            <AlertDialogAction 
                                                onClick={() => handleDeleteTicketType(tt.id)}
                                                disabled={isSubmitting || tt.sold > 0}
                                                className={tt.sold > 0 ? "" : "bg-destructive text-destructive-foreground hover:bg-destructive/90"}
                                            >
                                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                Delete
                                            </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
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
                key={editingTicketType ? editingTicketType.id : 'add-new-ticket-form'}
                onSubmit={formSubmitHandler} 
                isLoading={isSubmitting}
                defaultValues={editingTicketType || { name: '', price: 0, quantity: 100, sold: 0 }}
                isEditing={!!editingTicketType}
                onCancelEdit={editingTicketType ? handleCancelEdit : undefined}
            />
        </div>
      </div>
    </div>
  );
}
