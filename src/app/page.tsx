"use client"; 

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Ticket, Search, ArrowRight, Calendar, MapPin, Heart, Palette, Loader2, AlertTriangle, Facebook, Twitter } from "lucide-react"; 
import Image from "next/image";
import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"; 
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import FormattedEventDate from "@/components/FormattedEventDate";
import { useState, useEffect } from 'react';
import { getIconComponentByName } from "@/lib/iconMap"; 
import { getCategories } from '@/services/categoryService'; 
import type { EventCategory, Event as EventType } from '@/lib/types'; // Import EventType
import { getAllEvents, getTicketTypesForEvent } from '@/services/eventService'; // Import event services

const ClicBillet = ({ size = "default" }: { size?: "default" | "large" | "small"}) => {
  const isSmall = size === "small";
  const iconSize = isSmall ? 24 : 32;
  const textSize = isSmall ? "xl" : "2xl";
  
  return (
  <div className="flex items-center gap-1.5">
    <svg width={iconSize} height={iconSize} viewBox="0 0 100 100" className="text-primary">
      <rect x="10" y="30" width="30" height="40" fill="currentColor"/>
      <rect x="45" y="30" width="10" height="10" fill="currentColor"/>
      <rect x="45" y="60" width="10" height="10" fill="currentColor"/>
      <path d="M60 30 H 90 V 70 H 60 Z M 65 35 V 65 M 77.5 35 V 65 M 65 50 H 77.5" stroke="currentColor" strokeWidth="5" fill="none"/>
    </svg>
    <span className={`font-bold text-foreground ${isSmall ? 'text-lg' : textSize}`}>CLIC</span>
    <span className={`font-bold text-primary ${isSmall ? 'text-lg' : textSize}`}>BILLET</span>
  </div>
)};

export default function HomePage() {
  const [categories, setCategories] = React.useState<EventCategory[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = React.useState(true);
  const [categoryError, setCategoryError] = React.useState<string | null>(null);
  
  const [allEvents, setAllEvents] = React.useState<EventType[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = React.useState(true);
  const [eventError, setEventError] = React.useState<string | null>(null);
  const [eventPrices, setEventPrices] = React.useState<Record<string, string | number | null>>({});

  const displayCategories = React.useMemo(() => {
    const allCategory = { id: 'all', name: 'Tous', icon: Palette } as EventCategory & { icon: React.ElementType };
    return [
      allCategory,
      ...categories.map(c => ({ 
          ...c,
          icon: getIconComponentByName(c.iconName) || Ticket 
      }))
    ];
  }, [categories]);

  const [visibleEvents, setVisibleEvents] = React.useState(3);
  const [isClient, setIsClient] = React.useState(false);

  useEffect(() => {
    setIsClient(true);
    
    const fetchInitialCategories = async () => {
      setIsLoadingCategories(true);
      setCategoryError(null);
      try {
        const fetchedCategories = await getCategories();
        setCategories(fetchedCategories);
      } catch (err) {
        console.error("Failed to load categories for homepage", err);
        setCategoryError("Could not load categories.");
      } finally {
        setIsLoadingCategories(false);
      }
    };
    fetchInitialCategories();

    const fetchEventsAndPrices = async () => {
      setIsLoadingEvents(true);
      setEventError(null);
      try {
        const fetchedEvents = await getAllEvents();
        const publishedOnlyEvents = fetchedEvents.filter(event => event.isPublished);
        setAllEvents(publishedOnlyEvents);

        const prices: Record<string, string | number | null> = {};
        for (const event of publishedOnlyEvents) {
          try {
            const ticketTypes = await getTicketTypesForEvent(event.id);
            const validTicketTypes = ticketTypes.filter(tt => tt.price > 0);
            if (validTicketTypes.length > 0) {
              prices[event.id] = Math.min(...validTicketTypes.map(tt => tt.price));
            } else {
              prices[event.id] = null; 
            }
          } catch (priceError) {
            console.error(`Failed to fetch ticket types for event ${event.id}`, priceError);
            prices[event.id] = 'Error';
          }
        }
        setEventPrices(prices);

      } catch (err) {
        console.error("Failed to load events for homepage", err);
        setEventError("Could not load events. Please try again later.");
      } finally {
        setIsLoadingEvents(false);
      }
    };
    fetchEventsAndPrices();

  }, []); 


  React.useEffect(() => {
    if (!isClient) return;

    const updateVisibleEvents = () => {
      if (window.innerWidth < 768) setVisibleEvents(1);
      else if (window.innerWidth < 1024) setVisibleEvents(2);
      else setVisibleEvents(3);
    };

    updateVisibleEvents();
    window.addEventListener('resize', updateVisibleEvents);
    return () => window.removeEventListener('resize', updateVisibleEvents);
  }, [isClient]);


  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="p-4 flex justify-between items-center bg-card shadow-sm sticky top-0 z-50 md:px-8">
        <Link href="/">
          <ClicBillet />
        </Link>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Input
              type="search"
              placeholder="Rechercher..."
              className="h-10 pl-5 pr-10 rounded-lg text-foreground placeholder-muted-foreground w-full sm:w-64"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </div>
          <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-md">
            <Link href="/login" className="flex items-center text-sm font-medium">
              <ArrowRight className="mr-1.5 h-4 w-4 transform rotate-180" /> Connexion
            </Link>
          </Button>
        </div>
      </header>

      <section className="py-4 px-4 md:container md:mx-auto relative z-10 border-b">
        {isLoadingCategories && <div className="flex items-center justify-center py-2"><Loader2 className="mr-2 h-5 w-5 animate-spin text-primary" />Chargement des catégories...</div>}
        {categoryError && <div className="text-destructive flex items-center justify-center py-2"><AlertTriangle className="mr-2 h-5 w-5" />{categoryError}</div>}
        {!isLoadingCategories && !categoryError && displayCategories.length > 1 && ( 
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {displayCategories.map((category, index) => {
              const IconComponent = category.icon;
              return (
              <Button
                key={category.id}
                variant={index === 0 ? "default" : "secondary"} 
                asChild
                className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium shadow-md
                  ${index === 0 ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'bg-card text-card-foreground hover:bg-secondary/80 border border-border'}`}
              >
                <Link href={`/buyer?category=${category.id === 'all' ? 'all' : category.name}`}> {/* Ensure 'all' maps to a valid filter or adjust buyer page */}
                  {IconComponent && <IconComponent className="mr-2 h-4 w-4" />}
                  {category.name}
                </Link>
              </Button>
            )})}
          </div>
        )}
      </section>
      
      <section className="bg-gradient-to-br from-primary via-orange-500 to-red-600 text-white p-6 pt-8 pb-12">
        <div className="container mx-auto text-left md:text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Leader de la billeterie en Afrique de l&apos;ouest
          </h1>
          <p className="text-md md:text-lg">
            Découvrez et réservez les meilleurs événements en Côte d&apos;Ivoire
          </p>
        </div>
        {isLoadingEvents && (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-12 w-12 animate-spin text-white" />
              <p className="ml-4 text-white">Chargement des événements...</p>
            </div>
        )}
        {eventError && (
            <div className="text-center py-10 text-white">
                <AlertTriangle className="h-12 w-12 mx-auto mb-4" />
                <p className="text-lg">{eventError}</p>
            </div>
        )}
        {!isLoadingEvents && !eventError && allEvents.length > 0 ? (
            <Carousel
              opts={{
                align: "start",
                loop: isClient && allEvents.length > visibleEvents, 
              }}
              className="w-full max-w-xs sm:max-w-2xl md:max-w-4xl lg:max-w-6xl mx-auto"
            >
              <CarouselContent className="-ml-4">
                {allEvents.map((event) => (
                  <CarouselItem key={event.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                    <div className="p-1">
                      <Card className="overflow-hidden shadow-lg w-full transform transition-all hover:scale-105 bg-card">
                         <div className="relative aspect-[4/3] bg-muted flex items-center justify-center">
                           <Image src={event.imageUrl} alt={event.name} layout="fill" objectFit="cover" data-ai-hint="event poster" />
                           <Button variant="ghost" size="icon" className="absolute top-2 right-2 bg-black/30 hover:bg-black/50 text-white rounded-full">
                             <Heart className="h-5 w-5" />
                           </Button>
                         </div>
                         <CardContent className="p-4 space-y-1.5 text-card-foreground">
                           <CardTitle className="text-xl font-semibold truncate">{event.name}</CardTitle>
                           <div className="flex items-center text-sm text-muted-foreground">
                             <Calendar className="h-4 w-4 mr-2" />
                             <FormattedEventDate date={event.date} />
                           </div>
                           <div className="flex items-center text-sm text-muted-foreground">
                             <MapPin className="h-4 w-4 mr-2" />
                             {event.location}
                           </div>
                            <p className="text-lg font-bold text-primary pt-1">
                              {isLoadingEvents || !isClient ? 'Prix en chargement...' :
                                (eventPrices[event.id] !== null && eventPrices[event.id] !== undefined && typeof eventPrices[event.id] === 'number'
                                  ? `À partir de ${eventPrices[event.id]?.toLocaleString()} FCFA`
                                  : (eventPrices[event.id] === 'Error' ? 'Erreur prix' : 'Prix non disponible'))
                              }
                            </p>
                         </CardContent>
                         <CardFooter className="p-4">
                           <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" asChild>
                             <Link href={`/events/${event.slug || event.id}`}>Payer</Link>
                           </Button>
                         </CardFooter>
                       </Card>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              {isClient && allEvents.length > visibleEvents && (
                <>
                  <CarouselPrevious className="absolute left-[-16px] top-1/2 -translate-y-1/2 text-white bg-black/30 hover:bg-black/50 border-none sm:left-[-20px]" />
                  <CarouselNext className="absolute right-[-16px] top-1/2 -translate-y-1/2 text-white bg-black/30 hover:bg-black/50 border-none sm:right-[-20px]" />
                </>
              )}
            </Carousel>
          ) : (
             !isLoadingEvents && !eventError && (
                <div className="text-center py-10 text-white">
                    <Ticket className="h-12 w-12 mx-auto mb-4" />
                    <p className="text-lg">Aucun événement à afficher pour le moment.</p>
                </div>
             )
          )}
      </section>
      
      <footer className="container mx-auto py-12 px-4 md:px-6 border-t mt-auto text-center md:text-left">
        <div className="flex flex-col items-center md:items-start mb-8">
          <ClicBillet size="small" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h4 className="font-semibold text-foreground mb-3">ClicBillet</h4> {/* Changed from PassPro */}
            <ul className="space-y-2">
              <li><Link href="/about" className="text-sm text-muted-foreground hover:text-primary">À Propos</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Carrières</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Presse</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-3">Support</h4>
            <ul className="space-y-2">
              <li><Link href="/faq" className="text-sm text-muted-foreground hover:text-primary">Aide / FAQ</Link></li>
              <li><Link href="/contact" className="text-sm text-muted-foreground hover:text-primary">Contactez-nous</Link></li> {/* Assuming /contact exists or will */}
              <li><Link href="/cgv" className="text-sm text-muted-foreground hover:text-primary">CGV</Link></li>
              <li><Link href="/confidentiality" className="text-sm text-muted-foreground hover:text-primary">Confidentialité</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-3">Pour les Promoteurs</h4>
            <ul className="space-y-2">
              <li><Link href="/promoter" className="text-sm text-muted-foreground hover:text-primary">ClicBillet Business</Link></li> {/* Changed from PassPro */}
              <li><Link href="/promoter/events/create" className="text-sm text-muted-foreground hover:text-primary">Créer un événement</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Tarifs</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-3">Suivez-nous</h4>
            {/* Social media links placeholder */}
            <div className="flex space-x-3">
                <Link href="#" className="text-muted-foreground hover:text-primary"><Facebook className="h-5 w-5"/></Link>
                <Link href="#" className="text-muted-foreground hover:text-primary"><Heart className="h-5 w-5"/></Link> {/* Placeholder for Instagram */}
                <Link href="#" className="text-muted-foreground hover:text-primary"><Twitter className="h-5 w-5"/></Link>
            </div>
          </div>
        </div>
        <div className="text-center pt-8 border-t border-border">
          <div className="text-sm text-muted-foreground inline-flex items-center gap-1">
            &copy; {isClient ? new Date().getFullYear() : '...'} <ClicBillet size="small" />. Tous droits réservés.
          </div>
        </div>
      </footer>
    </div>
  );
}
