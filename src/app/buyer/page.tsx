
"use client"; // Add "use client" for client-side hooks

import * as React from 'react'; // Import React
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, MapPin, Tag, Search as SearchIcon, ArrowRight, Loader2, AlertTriangle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { MOCK_EVENTS } from "@/lib/mockData"; // MOCK_CATEGORIES removed
import { Badge } from "@/components/ui/badge";
import { getCategories } from '@/services/categoryService'; // Import category service
import type { EventCategory } from '@/lib/types'; // Import EventCategory type

export default function DiscoverEventsPage() {
  const publishedEvents = MOCK_EVENTS.filter(event => event.isPublished);
  const [categories, setCategories] = React.useState<EventCategory[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = React.useState(true);
  const [categoryError, setCategoryError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchEventCategories = async () => {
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
    };
    fetchEventCategories();
  }, []);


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
              <Input id="search" placeholder="Keyword, event name, artist..." className="pl-10" />
            </div>
          </div>
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-muted-foreground mb-1">Category</label>
            {isLoadingCategories && <div className="flex items-center text-sm text-muted-foreground"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Loading...</div>}
            {categoryError && <div className="text-xs text-destructive flex items-center"><AlertTriangle className="mr-1 h-3 w-3" />Error</div>}
            {!isLoadingCategories && !categoryError && (
              <Select disabled={categories.length === 0}>
                <SelectTrigger id="category">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category.id} value={category.id}>{category.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          <div>
            <Button className="w-full h-10">
              <SearchIcon className="mr-2 h-4 w-4" /> Search
            </Button>
          </div>
        </CardContent>
      </Card>

      {publishedEvents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {publishedEvents.map((event) => (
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
                     Tickets Available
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
        <Card>
          <CardContent className="py-12 text-center">
            <Tag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Events Found</h3>
            <p className="text-muted-foreground">
              There are currently no events matching your criteria. Try adjusting your search or check back later!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
