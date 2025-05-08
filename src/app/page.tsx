
"use client"; // Add this for client-side hooks

import * as React from "react"; // Import React for hooks
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Ticket, Search, LogIn, ArrowRight, Calendar, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { MOCK_EVENTS, MOCK_CATEGORIES } from "@/lib/mockData";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function HomePage() {
  const publishedEvents = MOCK_EVENTS.filter(event => event.isPublished);
  const [loopCarousel, setLoopCarousel] = React.useState(false);

  React.useEffect(() => {
    // This code runs only on the client-side after hydration
    const updateLoopCondition = () => {
      const itemsVisible = window.innerWidth < 768 ? 1 : (window.innerWidth < 1024 ? 2 : 3);
      setLoopCarousel(publishedEvents.length > itemsVisible);
    };

    updateLoopCondition(); // Initial check
    window.addEventListener('resize', updateLoopCondition); // Update on resize

    return () => window.removeEventListener('resize', updateLoopCondition); // Cleanup
  }, [publishedEvents.length]); // Rerun if publishedEvents.length changes

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-background to-secondary/30">
      <header className="container mx-auto py-6 px-4 md:px-6 border-b shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <Ticket className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground shrink-0">EventConnect</h1>
          </Link>

          {/* Search Bar and Login Button */}
          <div className="flex items-center gap-3 w-full sm:w-auto sm:max-w-md md:max-w-lg">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search events..."
                className="pl-10 h-11 w-full rounded-md shadow-sm"
              />
            </div>
            <Button asChild size="md" className="shrink-0">
              <Link href="/login" className="flex items-center">
                <LogIn className="mr-2 h-5 w-5" /> Login
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto py-8 px-4 md:px-6 space-y-12">
        {/* Categories Bar */}
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-foreground">Browse by Category</h2>
          <div className="flex flex-wrap gap-3">
            {MOCK_CATEGORIES.map((category) => (
              <Button variant="outline" key={category.id} asChild className="shadow-sm hover:shadow-md transition-shadow">
                <Link href={`/buyer?category=${category.id}`}>
                  {category.icon && <category.icon className="mr-2 h-5 w-5 text-primary" />}
                  {category.name}
                </Link>
              </Button>
            ))}
          </div>
        </section>

        {/* Events Slider */}
        <section className="relative"> {/* Added relative for positioning carousel buttons */}
          <h2 className="text-2xl font-semibold mb-6 text-foreground">Upcoming Events</h2>
          {publishedEvents.length > 0 ? (
            <Carousel
              opts={{
                align: "start",
                loop: loopCarousel,
              }}
              className="w-full"
            >
              <CarouselContent className="-ml-4">
                {publishedEvents.map((event) => (
                  <CarouselItem key={event.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                    <Card className="flex flex-col h-full overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 rounded-lg">
                      <div className="relative aspect-video">
                        <Image
                          src={event.imageUrl}
                          alt={event.name}
                          layout="fill"
                          objectFit="cover"
                          data-ai-hint="event poster"
                          className="rounded-t-lg"
                        />
                        <Badge variant="secondary" className="absolute top-3 right-3 bg-background/80 text-foreground px-2 py-1 text-xs">{event.category}</Badge>
                      </div>
                      <CardHeader className="flex-grow pb-3 pt-4 px-4">
                        <CardTitle className="text-lg font-semibold mb-1 line-clamp-2 h-[3em]">{event.name}</CardTitle>
                        <div className="flex items-center text-xs text-muted-foreground mb-1">
                          <Calendar className="h-4 w-4 mr-1.5" />
                          {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <MapPin className="h-4 w-4 mr-1.5" />
                          {event.location}
                        </div>
                      </CardHeader>
                      <CardFooter className="border-t pt-3 pb-4 px-4">
                        <Button asChild size="sm" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                          <Link href={`/events/${event.slug || event.id}`}>
                            View Details <ArrowRight className="ml-1.5 h-4 w-4" />
                          </Link>
                        </Button>
                      </CardFooter>
                    </Card>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="absolute left-[-12px] sm:left-[-16px] md:left-[-20px] top-1/2 -translate-y-1/2 z-10 h-10 w-10 bg-background/80 hover:bg-background border-primary text-primary disabled:opacity-30" />
              <CarouselNext className="absolute right-[-12px] sm:right-[-16px] md:right-[-20px] top-1/2 -translate-y-1/2 z-10 h-10 w-10 bg-background/80 hover:bg-background border-primary text-primary disabled:opacity-30" />
            </Carousel>
          ) : (
            <div className="text-center py-10 text-muted-foreground">
              <p className="text-lg">No upcoming events at the moment.</p>
              <p>Check back soon!</p>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="container mx-auto py-8 px-4 md:px-6 border-t mt-12">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-muted-foreground text-sm">&copy; {new Date().getFullYear()} EventConnect. All rights reserved.</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <Link href="/about" className="text-sm text-muted-foreground hover:text-primary">About Us</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Privacy Policy</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
