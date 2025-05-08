"use client";

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { MOCK_EVENTS, MOCK_TICKET_TYPES } from '@/lib/mockData';
import type { Event, TicketType } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, Loader2, PlusCircle, Ticket as TicketIcon } from 'lucide-react';

const ticketTypeFormSchema = z.object({
  name: z.string().min(2, { message: "Ticket type name must be at least 2 characters." }),
  price: z.coerce.number().min(0, { message: "Price cannot be negative." }),
  quantity: z.coerce.number().int().min(1, { message: "Quantity must be at least 1." }),
});

type TicketTypeFormValues = z.infer<typeof ticketTypeFormSchema>;

export default function ManageTicketTypesPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();

  const [event, setEvent] = React.useState<Event | null>(null);
  const [ticketTypes, setTicketTypes] = React.useState<TicketType[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const slug = typeof params.slug === 'string' ? params.slug : undefined;

  React.useEffect(() => {
    if (slug) {
      const foundEvent = MOCK_EVENTS.find(e => e.slug === slug || e.id === slug);
      if (foundEvent) {
        setEvent(foundEvent);
        const eventTicketTypes = MOCK_TICKET_TYPES.filter(tt => tt.eventId === foundEvent.id);
        setTicketTypes(eventTicketTypes);
      } else {
        toast({ title: "Error", description: "Event not found.", variant: "destructive" });
        router.push('/promoter/events');
      }
      setIsLoading(false);
    } else if (params.slug) {
        toast({ title: "Error", description: "Invalid event identifier.", variant: "destructive"});
        router.push('/promoter/events');
        setIsLoading(false);
    }
  }, [slug, params.slug, router, toast]);

  const form = useForm<TicketTypeFormValues>({
    resolver: zodResolver(ticketTypeFormSchema),
    defaultValues: {
      name: '',
      price: 0,
      quantity: 100,
    },
  });

  const onSubmit: SubmitHandler<TicketTypeFormValues> = async (values) => {
    if (!event) return;
    setIsSubmitting(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    const newTicketType: TicketType = {
      id: `tt${Date.now()}_${event.id}`, // Simple unique ID
      eventId: event.id,
      name: values.name,
      price: values.price,
      quantity: values.quantity,
      sold: 0, // New ticket types start with 0 sold
    };

    MOCK_TICKET_TYPES.push(newTicketType); // Add to mock data
    setTicketTypes(prev => [...prev, newTicketType]); // Update local state

    toast({ title: "Ticket Type Added", description: `Successfully added "${values.name}".` });
    form.reset();
    setIsSubmitting(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg text-muted-foreground">Loading ticket management...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="text-center py-10">
        <p className="text-xl text-destructive">Event details could not be loaded.</p>
         <Button asChild variant="link" className="mt-4">
            <Link href="/promoter/events">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to My Events
            </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <Button variant="outline" asChild>
          <Link href={`/promoter/events/${event.slug || event.id}`}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Event Details
          </Link>
        </Button>
      </div>

      <h1 className="text-3xl font-bold text-foreground">Manage Ticket Types for "{event.name}"</h1>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center"><PlusCircle className="mr-2 h-6 w-6 text-primary" /> Add New Ticket Type</CardTitle>
          <CardDescription>Define a new type of ticket for this event.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid md:grid-cols-3 gap-6 items-end">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ticket Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., VIP, General Admission" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price ($)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 50.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity Available</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 100" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isSubmitting} className="md:col-start-3">
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
                Add Ticket Type
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center"><TicketIcon className="mr-2 h-6 w-6 text-primary" /> Existing Ticket Types</CardTitle>
          <CardDescription>Overview of currently defined ticket types for "{event.name}".</CardDescription>
        </CardHeader>
        <CardContent>
          {ticketTypes.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Total Quantity</TableHead>
                  <TableHead className="text-right">Sold</TableHead>
                  <TableHead className="text-right">Available</TableHead>
                  {/* <TableHead className="text-right">Actions</TableHead> */}
                </TableRow>
              </TableHeader>
              <TableBody>
                {ticketTypes.map((tt) => (
                  <TableRow key={tt.id}>
                    <TableCell className="font-medium">{tt.name}</TableCell>
                    <TableCell className="text-right">${tt.price.toFixed(2)}</TableCell>
                    <TableCell className="text-right">{tt.quantity}</TableCell>
                    <TableCell className="text-right">{tt.sold}</TableCell>
                    <TableCell className="text-right">{tt.quantity - tt.sold}</TableCell>
                    {/* 
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" disabled>Edit</Button>
                      <Button variant="ghost" size="sm" disabled className="text-destructive hover:text-destructive-foreground">Delete</Button>
                    </TableCell> 
                    */}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-muted-foreground text-center py-6">No ticket types have been defined for this event yet.</p>
          )}
        </CardContent>
         {ticketTypes.length > 0 && (
            <CardFooter className="text-sm text-muted-foreground">
                Manage individual ticket types (edit/delete) functionality can be added here.
            </CardFooter>
        )}
      </Card>
    </div>
  );
}
