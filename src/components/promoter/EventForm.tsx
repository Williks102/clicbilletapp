
"use client";

import * as React from 'react';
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
import type { Event } from '@/lib/types';
import Image from 'next/image';


export const eventFormSchema = z.object({
  name: z.string().min(3, { message: "Event name must be at least 3 characters." }),
  date: z.date({ required_error: "Event date is required." }),
  location: z.string().min(3, { message: "Location must be at least 3 characters." }),
  description: z.string().min(10, { message: "Description must be at least 10 characters." }),
  category: z.string({ required_error: "Category is required." }).min(1, { message: "Category is required." }),
  imageUrl: z.string().refine(
    (val) => {
      if (!val || val === "") return true; // Optional field, empty string is allowed
      if (val.startsWith("data:image/")) { // Check for data URI
        return true;
      }
      // Check for valid URL
      try {
        new URL(val);
        return true;
      } catch {
        return false;
      }
    },
    { message: "Please enter a valid image URL or upload an image file." }
  ).optional().or(z.literal("")), // Allow undefined or empty string
  isPublished: z.boolean().default(false),
  slug: z.string().min(3, { message: "Slug must be at least 3 characters." })
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: "Slug must be lowercase alphanumeric with hyphens, e.g., 'my-event-slug'." }),
});

export type EventFormValues = z.infer<typeof eventFormSchema>;

interface EventFormProps {
  onSubmit: (values: EventFormValues) => Promise<void>;
  defaultValues?: Partial<Event>;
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

  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = React.useState<string | null>(null);

  React.useEffect(() => {
    const initialImageUrl = defaultValues?.imageUrl;
    if (initialImageUrl) {
      setImagePreview(initialImageUrl);
      if (initialImageUrl.startsWith("data:image/")) {
        setUploadedFileName("Previously uploaded image");
      } else {
        setUploadedFileName(null);
      }
    } else {
      setImagePreview(null);
      setUploadedFileName(null);
    }
  }, [defaultValues?.imageUrl]);


  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        form.setError("imageUrl", { type: "manual", message: "Please select an image file (PNG, JPG, GIF, WebP)." });
        // Keep existing preview on error, or clear if desired: setImagePreview(null);
        setUploadedFileName(null);
        return;
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        form.setError("imageUrl", { type: "manual", message: "Image size should be less than 5MB." });
        setUploadedFileName(null);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUri = reader.result as string;
        form.setValue("imageUrl", dataUri, { shouldValidate: true });
        setImagePreview(dataUri);
        setUploadedFileName(file.name);
        form.clearErrors("imageUrl");
      };
      reader.onerror = () => {
        form.setError("imageUrl", { type: "manual", message: "Failed to read file." });
        setUploadedFileName(null);
      }
      reader.readAsDataURL(file);
    }
    // If no file is selected (e.g., user cancels file dialog), existing imageUrl (if any) remains.
    // To clear, user would need a separate "clear" button or re-upload.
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
                  <FormLabel>Event Date & Time</FormLabel>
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
                            format(field.value, "PPP p") // Added time format 'p'
                          ) : (
                            <span>Pick a date and time</span>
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
                          date < new Date(new Date().setHours(0,0,0,0)) 
                        }
                        initialFocus
                      />
                       {/* Basic time picker - for more advanced, use a dedicated library */}
                      <div className="p-2 border-t">
                        <Input
                          type="time"
                          defaultValue={field.value ? format(field.value, "HH:mm") : "12:00"}
                          onChange={(e) => {
                            const time = e.target.value;
                            const [hours, minutes] = time.split(':').map(Number);
                            const newDate = new Date(field.value || new Date());
                            newDate.setHours(hours, minutes);
                            field.onChange(newDate);
                          }}
                        />
                      </div>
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
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Event Image</FormLabel>
                  <FormDescription>
                    Upload an image file (PNG, JPG, GIF, WebP - max 5MB).
                    {isEditing && defaultValues?.imageUrl && !defaultValues.imageUrl.startsWith("data:image/") && !uploadedFileName && (
                      <span className="block mt-1">Current image is from URL: <a href={defaultValues.imageUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">{defaultValues.imageUrl.substring(0,30)}...</a></span>
                    )}
                  </FormDescription>
                  <FormControl>
                    <Input
                      id="imageFile"
                      type="file"
                      accept="image/png, image/jpeg, image/gif, image/webp"
                      onChange={(e) => {
                        handleFileChange(e);
                        // RHF's field.onChange is implicitly handled by form.setValue in handleFileChange
                      }}
                      className="block w-full text-sm text-muted-foreground
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-full file:border-0
                        file:text-sm file:font-semibold
                        file:bg-primary/10 file:text-primary
                        hover:file:bg-primary/20"
                    />
                  </FormControl>
                  {uploadedFileName && (
                    <FormDescription className="mt-1 text-green-600">
                      Selected file: {uploadedFileName}
                    </FormDescription>
                  )}
                  {imagePreview && (
                    <div className="mt-4 relative w-full aspect-[16/9] rounded-md overflow-hidden border"> {/* Common aspect ratio */}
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

    