"use client";

import * as React from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { format } from "date-fns";
import { CalendarIcon, Loader2, PlusCircle, Trash2, Ticket, DollarSign, Hash, AlertTriangle } from "lucide-react";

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
import { getCategories } from '@/services/categoryService'; 
import type { EventCategory } from '@/lib/types'; 
import { cn } from "@/lib/utils";
import type { Event, TicketType } from '@/lib/types';
import Image from 'next/image';
import { getIconComponentByName } from '@/lib/iconMap';


const ticketTypeSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, { message: "Ticket name must be at least 2 characters." }).max(50, { message: "Ticket name must be 50 characters or less." }),
  price: z.coerce.number().min(0, { message: "Price must be a positive number or zero." }).multipleOf(0.01, {message: "Price must have at most 2 decimal places."}),
  quantity: z.coerce.number().int({ message: "Quantity must be a whole number." }).min(1, { message: "Quantity must be at least 1." }),
  sold: z.coerce.number().optional().default(0),
});

export const eventFormSchema = z.object({
  name: z.string().min(3, { message: "Event name must be at least 3 characters." }),
  date: z.date({ required_error: "Event date is required." }),
  location: z.string().min(3, { message: "Location must be at least 3 characters." }),
  description: z.string().min(10, { message: "Description must be at least 10 characters." }),
  category: z.string({ required_error: "Category is required." }).min(1, { message: "Category is required." }),
  imageUrl: z.string().refine(
    (val) => {
      if (!val || val === "") return true; 
      if (val.startsWith("data:image/")) { 
        return true;
      }
      try {
        new URL(val);
        return true;
      } catch {
        return false;
      }
    },
    { message: "Please enter a valid image URL or upload an image file." }
  ).optional().or(z.literal("")),
  isPublished: z.boolean().default(false),
  slug: z.string().min(3, { message: "Slug must be at least 3 characters." })
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: "Slug must be lowercase alphanumeric with hyphens, e.g., 'my-event-slug'." }),
  ticketTypes: z.array(ticketTypeSchema).min(1, { message: "Please add at least one ticket type." }).optional().default([]),
});

export type EventFormValues = z.infer<typeof eventFormSchema>;

interface EventFormProps {
  onSubmit: (values: EventFormValues) => Promise<void>;
  defaultValues?: Partial<Event> & { ticketTypes?: Partial<TicketType>[] };
  isEditing?: boolean;
  isLoading?: boolean;
}

export function EventForm({ onSubmit, defaultValues, isEditing = false, isLoading = false }: EventFormProps) {
  const [categories, setCategories] = React.useState<EventCategory[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = React.useState(true);
  const [categoryError, setCategoryError] = React.useState<string | null>(null);

  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      name: defaultValues?.name || "",
      date: defaultValues?.date ? new Date(defaultValues.date) : new Date(),
      location: defaultValues?.location || "",
      description: defaultValues?.description || "",
      category: defaultValues?.category || "", // This will be the category name
      imageUrl: defaultValues?.imageUrl || "",
      isPublished: defaultValues?.isPublished || false,
      slug: defaultValues?.slug || "",
      ticketTypes: defaultValues?.ticketTypes?.map(tt => ({
        id: tt.id,
        name: tt.name || '',
        price: tt.price || 0,
        quantity: tt.quantity || 100,
        sold: tt.sold || 0,
      })) || [{ name: "Standard", price: 10, quantity: 100, sold: 0 }], // Ensure at least one ticket type by default
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "ticketTypes",
  });

  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchEventCategories = async () => {
      setIsLoadingCategories(true);
      setCategoryError(null);
      try {
        const fetchedCategories = await getCategories();
        setCategories(fetchedCategories);
        if (!defaultValues?.category && fetchedCategories.length > 0) {
           // Set default category if not editing and categories are available
          if (!isEditing) form.setValue("category", fetchedCategories[0].name);
        } else if (defaultValues?.category && !fetchedCategories.find(cat => cat.name === defaultValues.category) && fetchedCategories.length > 0){
          // if editing and current category doesn't exist (e.g. deleted), set to first available
          form.setValue("category", fetchedCategories[0].name);
        }
      } catch (err) {
        console.error("Failed to load categories for form", err);
        setCategoryError("Could not load event categories. Please try refreshing.");
      } finally {
        setIsLoadingCategories(false);
      }
    };
    fetchEventCategories();
  }, [defaultValues?.category, form, isEditing]);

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
        setUploadedFileName(null);
        setImagePreview(null);
        form.setValue("imageUrl", "", { shouldValidate: true });
        return;
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        form.setError("imageUrl", { type: "manual", message: "Image size should be less than 5MB." });
        setUploadedFileName(null);
        setImagePreview(null);
        form.setValue("imageUrl", "", { shouldValidate: true });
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
        setImagePreview(null);
         form.setValue("imageUrl", "", { shouldValidate: true });
      }
      reader.readAsDataURL(file);
    } else {
      form.setValue("imageUrl", defaultValues?.imageUrl || "", { shouldValidate: true }); // Reset if no file selected (or keep existing URL)
      setImagePreview(defaultValues?.imageUrl || null);
      setUploadedFileName(null);
    }
  };

  return (
    <Card className="w-full max-w-3xl mx-auto shadow-xl">
      <CardHeader>
        <CardTitle className="text-3xl">{isEditing ? "Edit Event" : "Create New Event"}</CardTitle>
        <CardDescription>
          {isEditing ? "Update the details of your event and its ticket types." : "Fill in the details to launch your new event, including ticket types."}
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
                            format(field.value, "PPP p") 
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
                  {isLoadingCategories && <div className="flex items-center text-sm text-muted-foreground"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Loading categories...</div>}
                  {categoryError && <div className="text-sm text-destructive flex items-center"><AlertTriangle className="mr-2 h-4 w-4" />{categoryError}</div>}
                  {!isLoadingCategories && !categoryError && (
                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value} disabled={categories.length === 0}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category for your event" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories.length === 0 && <SelectItem value="loading" disabled>No categories available</SelectItem>}
                        {categories.map(category => {
                          const IconComponent = getIconComponentByName(category.iconName);
                          return (
                            <SelectItem key={category.id} value={category.name}>
                              <div className="flex items-center">
                                {IconComponent && <IconComponent className="inline-block mr-2 h-4 w-4 text-muted-foreground" />}
                                {category.name}
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="imageUrl"
              render={({ field }) => ( // field.value will be the data URI or external URL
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
                      onChange={handleFileChange} // Use the refined handler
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
                    <div className="mt-4 relative w-full aspect-[16/9] rounded-md overflow-hidden border">
                       <Image src={imagePreview} alt="Event image preview" layout="fill" objectFit="cover" data-ai-hint="event poster" />
                    </div>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="space-y-6 border-t pt-6">
              <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-xl font-semibold">Ticket Types</h3>
                    <p className="text-sm text-muted-foreground">Define the different tickets available for your event.</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append({ name: "", price: 0, quantity: 100, sold:0 })}
                  disabled={isLoading}
                >
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Ticket Type
                </Button>
              </div>

              {fields.map((item, index) => (
                <div key={item.id} className="p-4 border rounded-lg space-y-4 bg-secondary/30 relative">
                   <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(index)}
                    className="absolute top-2 right-2 text-destructive hover:bg-destructive/10"
                    disabled={isLoading}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Remove Ticket Type</span>
                  </Button>
                  <FormField
                    control={form.control}
                    name={`ticketTypes.${index}.name`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center"><Ticket className="mr-2 h-4 w-4 text-muted-foreground"/>Ticket Name/Category</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., General Admission, VIP" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name={`ticketTypes.${index}.price`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center"><DollarSign className="mr-2 h-4 w-4 text-muted-foreground"/>Price</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.01" placeholder="e.g., 25.00" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`ticketTypes.${index}.quantity`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center"><Hash className="mr-2 h-4 w-4 text-muted-foreground"/>Quantity Available</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="e.g., 100" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              ))}
              {form.formState.errors.ticketTypes && !form.formState.errors.ticketTypes.root && fields.length === 0 && (
                  <FormMessage>Please add at least one ticket type.</FormMessage>
              )}
               {form.formState.errors.ticketTypes?.root && (
                  <FormMessage>{form.formState.errors.ticketTypes.root.message}</FormMessage>
              )}
            </div>


            <FormField
              control={form.control}
              name="isPublished"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-sm mt-8">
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

            <Button type="submit" className="w-full text-lg py-3" disabled={isLoading || isLoadingCategories}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  {isEditing ? "Saving Changes..." : "Creating Event..."}
                </>
              ) : (
                isEditing ? "Save Changes" : "Create Event & Tickets"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
