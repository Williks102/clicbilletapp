"use client";

import * as React from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { DollarSign, Hash, Loader2, Palette, Ticket } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export const ticketTypeFormSchema = z.object({
  name: z.string().min(2, { message: "Ticket type name must be at least 2 characters." }).max(50, { message: "Ticket type name must be 50 characters or less." }),
  price: z.coerce.number().min(0, { message: "Price must be a positive number or zero." }).multipleOf(0.01, {message: "Price must have at most 2 decimal places."}),
  quantity: z.coerce.number().int({ message: "Quantity must be a whole number." }).min(1, { message: "Quantity must be at least 1." }),
});

export type TicketTypeFormValues = z.infer<typeof ticketTypeFormSchema>;

interface TicketTypeFormProps {
  onSubmit: (values: TicketTypeFormValues) => Promise<void>;
  isLoading?: boolean;
  defaultValues?: Partial<TicketTypeFormValues>;
  submitButtonText?: string;
}

export function TicketTypeForm({ 
  onSubmit, 
  isLoading = false, 
  defaultValues,
  submitButtonText = "Add Ticket Type"
}: TicketTypeFormProps) {
  const form = useForm<TicketTypeFormValues>({
    resolver: zodResolver(ticketTypeFormSchema),
    defaultValues: {
      name: defaultValues?.name || "",
      price: defaultValues?.price || 0,
      quantity: defaultValues?.quantity || 100,
    },
  });

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl flex items-center">
            <Palette className="mr-2 h-6 w-6 text-primary" /> Add New Ticket Type
        </CardTitle>
        <CardDescription>Define a new category of tickets for your event.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center"><Ticket className="mr-2 h-4 w-4 text-muted-foreground"/>Ticket Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., General Admission, VIP, Early Bird" {...field} />
                  </FormControl>
                  <FormDescription>Name of the ticket category (e.g., VIP, Standard).</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center"><DollarSign className="mr-2 h-4 w-4 text-muted-foreground"/>Price ($)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="e.g., 25.00" {...field} />
                    </FormControl>
                     <FormDescription>Price per ticket in USD.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center"><Hash className="mr-2 h-4 w-4 text-muted-foreground"/>Quantity Available</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 100" {...field} />
                    </FormControl>
                    <FormDescription>Total number of these tickets available for sale.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" className="w-full text-lg py-3" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Processing...
                </>
              ) : (
                submitButtonText
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}