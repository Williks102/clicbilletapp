
"use client"; 

import * as React from 'react'; 
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, MapPin, Tag, Search as SearchIcon, ArrowRight, Loader2, AlertTriangle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { getCategories } from '@/services/categoryService'; 
import type { EventCategory, Event as EventType } from '@/lib/types'; 
import { getAllEvents, getTicketTypesForEvent } from '@/services/eventService'; // Import event service


export default function DiscoverEventsPage() {
  const [allEvents, setAllEvents] = React.useState<EventType[]>([]);
  const [categories, setCategories] = React.useState<EventCategory[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = React.useState(true);
  const [isLoadingCategories, setIsLoadingCategories] = React.useState(true);
  const [categoryError, setCategoryError] = React.useState<string | null>(null);
  const [eventError, setEventError] = React.useState<string | null>(null);
  
  // State for search and filter
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState('all');
  const [eventPrices, setEventPrices] = React.useState<Record<string, string | number>>({});


  React.useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoadingCategories(true);
      setCategoryError(null);
      try {
        const fetchedCategories = await getCategories();
        setCategories(fetchedCategories);
      } catch (err) {
        console.error("Failed to load categories for discovery page", err);
        setCategoryError("Could not load event categories. Filtering might be unavailable.");
      } finally {
        setIsLoadingCategories(false);
      }

      setIsLoadingEvents(true);
      setEventError(null);
      try {
        const fetchedEvents = await getAllEvents();
        const publishedEvents = fetchedEvents.filter(event => event.isPublished);
        setAllEvents(publishedEvents);

        // Fetch minimum prices for events
        const prices: Record<string, string | number> = {};
        for (const event of publishedEvents) {
          try {
            const ticketTypes = await getTicketTypesForEvent(event.id);
            const validTicketTypes = ticketTypes.filter(tt => tt.price > 0);
            if (validTicketTypes.length > 0) {
              prices[event.id] = Math.min(...validTicketTypes.map(tt => tt.price));
            } else {
              prices[event.id] = 'N/A'; // Or some other placeholder
            }
          } catch (priceError) {
            console.error(`Failed to fetch ticket types for event ${event.id}`, priceError);
            prices[event.id] = 'Error';
          }
        }
        setEventPrices(prices);

      } catch (err) {
        console.error("Failed to load events for discovery page", err);
        setEventError("Could not load events. Please try again later.");
      } finally {
        setIsLoadingEvents(false);
      }
    };
    fetchInitialData();
  }, []);

  const filteredEvents = React.useMemo(() => {
    return allEvents
      .filter(event => 
        event.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.location.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .filter(event => selectedCategory === 'all' || event.category === selectedCategory);
  }, [allEvents, searchTerm, selectedCategory]);


  return (
    <div className="space-y-8">
      <Card className="shadow-lg sticky top-0 z-20 bg-background/95 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Discover Amazing Events</CardTitle>
          <CardDescription>Find your next unforgettable experience. Search by keyword, category, or location.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="md:col-span-2">
            <label htmlFor="search" className="block text-sm font-medium text-muted-foreground mb-1">Search Events</label>
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                id="search" 
                placeholder="Keyword, event name, artist..." 
                className="pl-10" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-muted-foreground mb-1">Category</label>
            {isLoadingCategories && <div className="flex items-center text-sm text-muted-foreground"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Loading...</div>}
            {categoryError && <div className="text-xs text-destructive flex items-center"><AlertTriangle className="mr-1 h-3 w-3" />Error</div>}
            {!isLoadingCategories && !categoryError && (
              <Select 
                value={selectedCategory}
                onValueChange={(value) => setSelectedCategory(value)}
                disabled={categories.length === 0}
              >
                <SelectTrigger id="category">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category.id} value={category.name}>{category.name}</SelectItem> 
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          <div>
            {/* Search button functionality can be enhanced or removed if live filtering is preferred */}
            <Button className="w-full h-10" disabled> 
              <SearchIcon className="mr-2 h-4 w-4" /> Search
            </Button>
          </div>
        </CardContent>
      </Card>

      {isLoadingEvents && (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="ml-4 text-muted-foreground">Loading events...</p>
        </div>
      )}
      {eventError && (
          <Card>
            <CardContent className="py-12 text-center text-destructive">
                <AlertTriangle className="h-16 w-16 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Error Loading Events</h3>
                <p>{eventError}</p>
            </CardContent>
          </Card>
      )}

      {!isLoadingEvents && !eventError && filteredEvents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => (
            <Card key={event.id} className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="relative aspect-video">
                <Image
                  src={event.imageUrl}
                  alt={event.name}
                  layout="fill"
                  objectFit="cover"
                  data-ai-hint="event poster"
                />
                <Badge variant="secondary" className="absolute top-2 right-2">{event.category}</Badge>
              </div>
              <CardHeader className="flex-grow">
                <CardTitle className="text-xl mb-1">{event.name}</CardTitle>
                <div className="flex items-center text-sm text-muted-foreground mb-1">
                  <Calendar className="h-4 w-4 mr-2" />
                  {new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 mr-2" />
                  {event.location}
                </div>
                 <CardDescription className="mt-2 text-sm line-clamp-3">{event.description}</CardDescription>
              </CardHeader>
              <CardFooter className="border-t pt-4">
                <div className="flex justify-between items-center w-full">
                  <p className="text-lg font-semibold text-primary">
                     {typeof eventPrices[event.id] === 'number' 
                        ? `From $${eventPrices[event.id]?.toFixed(2)}` 
                        : eventPrices[event.id] || 'Price N/A'}
                  </p>
                  <Button asChild size="sm">
                    <Link href={`/events/${event.slug || event.id}`}>
                      View Details <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        !isLoadingEvents && !eventError && ( // Only show "No Events Found" if not loading and no error
            <Card>
                <CardContent className="py-12 text-center">
                    <Tag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No Events Found</h3>
                    <p className="text-muted-foreground">
                    There are currently no events matching your criteria. Try adjusting your search or check back later!
                    </p>
                </CardContent>
            </Card>
        )
      )}
    </div>
  );
}
