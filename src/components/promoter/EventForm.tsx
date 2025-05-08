"use client";

import type * as React from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";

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
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { MOCK_CATEGORIES } from "@/lib/mockData";
import { cn } from "@/lib/utils";
import type { Event } from '@/lib/types'; // Import Event type for defaultValues consistency
import Image from 'next/image';


export const eventFormSchema = z.object({
  name: z.string().min(3, { message: "Event name must be at least 3 characters." }),
  date: z.date({ required_error: "Event date is required." }),
  location: z.string().min(3, { message: "Location must be at least 3 characters." }),
  description: z.string().min(10, { message: "Description must be at least 10 characters." }),
  category: z.string({ required_error: "Category is required." }).min(1, { message: "Category is required." }),
  imageUrl: z.string().url({ message: "Please enter a valid image URL." }),
  isPublished: z.boolean().default(false),
  slug: z.string().min(3, { message: "Slug must be at least 3 characters." })
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: "Slug must be lowercase alphanumeric with hyphens, e.g., 'my-event-slug'." }),
});

export type EventFormValues = z.infer<typeof eventFormSchema>;

interface EventFormProps {
  onSubmit: (values: EventFormValues) => Promise<void>;
  defaultValues?: Partial<Event>; // Use Event type here for broader compatibility
  isEditing?: boolean;
  isLoading?: boolean;
}

export function EventForm({ onSubmit, defaultValues, isEditing = false, isLoading = false }: EventFormProps) {
  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      name: defaultValues?.name || "",
      date: defaultValues?.date ? new Date(defaultValues.date) : new Date(),
      location: defaultValues?.location || "",
      description: defaultValues?.description || "",
      category: defaultValues?.category || "",
      imageUrl: defaultValues?.imageUrl || "",
      isPublished: defaultValues?.isPublished || false,
      slug: defaultValues?.slug || "",
    },
  });

  const [imagePreview, setImagePreview] = React.useState<string | null>(defaultValues?.imageUrl || null);

  React.useEffect(() => {
    if (defaultValues?.imageUrl) {
      setImagePreview(defaultValues.imageUrl);
    }
  }, [defaultValues?.imageUrl]);

  const handleImageUrlChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const url = event.target.value;
    form.setValue("imageUrl", url); // Update form state
    if (z.string().url().safeParse(url).success) {
      setImagePreview(url);
    } else {
      setImagePreview(null);
    }
  };


  return (
    <Card className="w-full max-w-2xl mx-auto shadow-xl">
      <CardHeader>
        <CardTitle className="text-3xl">{isEditing ? "Edit Event" : "Create New Event"}</CardTitle>
        <CardDescription>
          {isEditing ? "Update the details of your event." : "Fill in the details to launch your new event."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Event Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Summer Music Festival" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Event Slug (URL Path)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., summer-music-festival" {...field} />
                  </FormControl>
                  <FormDescription>
                    This will be part of the URL. Use lowercase letters, numbers, and hyphens only.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Event Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date < new Date(new Date().setHours(0,0,0,0)) // Disable past dates
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Central Park, New York" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Tell us more about your event..."
                      className="resize-y min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category for your event" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {MOCK_CATEGORIES.map(category => (
                        <SelectItem key={category.id} value={category.name}>
                           {category.icon && <category.icon className="inline-block mr-2 h-4 w-4 text-muted-foreground" />}
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="imageUrl"
              render={({ field }) => ( // Destructure field here but use custom onChange
                <FormItem>
                  <FormLabel>Image URL</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="https://example.com/your-event-image.jpg" 
                      {...field} 
                      onChange={handleImageUrlChange} // Use custom handler
                      value={field.value} // Ensure field.value is used
                    />
                  </FormControl>
                  {imagePreview && (
                    <div className="mt-2 relative w-full aspect-video rounded-md overflow-hidden border">
                       <Image src={imagePreview} alt="Event image preview" layout="fill" objectFit="cover" data-ai-hint="event poster" />
                    </div>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isPublished"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">
                      Publish Event
                    </FormLabel>
                    <FormDescription>
                      Make this event visible to the public and open for ticket sales.
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full text-lg py-3" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  {isEditing ? "Saving Changes..." : "Creating Event..."}
                </>
              ) : (
                isEditing ? "Save Changes" : "Create Event"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
