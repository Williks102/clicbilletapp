
"use client"; 

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Ticket, Search, ArrowRight, Calendar, MapPin, Heart, Film, Music, Users as TheatreIcon, Sparkles, CalendarDays, Users, BarChart3, ShieldCheck, CreditCard, Smartphone, Clock, Phone, Mail, Facebook, Twitter, Instagram, Dribbble, LayoutDashboard, Palette } from "lucide-react"; 
import Image from "next/image";
import Link from "next/link";
import { MOCK_EVENTS, MOCK_CATEGORIES, MOCK_TICKET_TYPES } from "@/lib/mockData";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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

// Logo component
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

const featureItems = [
  {
    icon: ShieldCheck,
    title: "Paiement sécurisé",
    description: "Transactions cryptées et sécurisées.",
  },
  {
    icon: CreditCard,
    title: "Plusieurs moyens de paiement",
    description: "Carte bancaire, mobile money.",
  },
  {
    icon: Smartphone,
    title: "E-ticket instantané",
    description: "Recevez vos billets sur votre mobile.",
  },
  {
    icon: Clock,
    title: "Service 24/7",
    description: "Support client disponible à tout moment.",
  },
];


export default function HomePage() {
  const publishedEvents = MOCK_EVENTS.filter(event => event.isPublished);
  
  const displayCategories = React.useMemo(() => [
    { id: 'all', name: 'Tous', icon: Palette }, // Using Palette as a generic "All" icon
    ...MOCK_CATEGORIES.map(c => ({ 
        id: c.id, 
        name: c.name, 
        icon: getIconComponentByName(c.iconName) || Ticket // Fallback to Ticket icon
    }))
  ], []);


  const [visibleEvents, setVisibleEvents] = React.useState(3);
  const [isClient, setIsClient] = React.useState(false);
  const [eventPrices, setEventPrices] = useState<Record<string, number | null>>({});


  useEffect(() => {
    // Price generation moved to client-side only
    const newPrices: Record<string, number> = {};
    publishedEvents.forEach(event => {
      // Find the minimum price for each event from MOCK_TICKET_TYPES
      const ticketsForEvent = MOCK_TICKET_TYPES.filter(ticket => ticket.eventId === event.id && ticket.price > 0);
      if (ticketsForEvent.length > 0) {
        newPrices[event.id] = Math.min(...ticketsForEvent.map(ticket => ticket.price));
      } else {
        // Fallback price if no ticket types found or all prices are 0
        newPrices[event.id] = (Math.floor(Math.random() * 20) + 5) * 1000;
      }
    });
    setEventPrices(newPrices);
    setIsClient(true); // Set isClient to true after initial mount
  }, []); // Empty dependency array ensures this runs once on mount (client-side)


  React.useEffect(() => {
    if (!isClient) return; // Only run resize listener on client

    const updateVisibleEvents = () => {
      if (window.innerWidth < 768) {
        setVisibleEvents(1);
      } else if (window.innerWidth < 1024) {
        setVisibleEvents(2);
      } else {
        setVisibleEvents(3);
      }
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
              <Link href={`/buyer?category=${category.id}`}>
                {IconComponent && <IconComponent className="mr-2 h-4 w-4" />}
                {category.name}
              </Link>
            </Button>
          )})}
        </div>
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
        {publishedEvents.length > 0 ? (
            <Carousel
              opts={{
                align: "start",
                loop: isClient && publishedEvents.length > visibleEvents, 
              }}
              className="w-full max-w-xs sm:max-w-2xl md:max-w-4xl lg:max-w-6xl mx-auto"
            >
              <CarouselContent className="-ml-4">
                {publishedEvents.map((event) => (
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
                              {eventPrices[event.id] !== null && eventPrices[event.id] !== undefined ? (
                                `À partir de ${eventPrices[event.id]} FCFA`
                              ) : (
                                isClient ? 'Prix en chargement...' : 'Prix non disponible'
                              )}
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
              {isClient && publishedEvents.length > visibleEvents && (
                <>
                  <CarouselPrevious className="absolute left-[-16px] top-1/2 -translate-y-1/2 text-white bg-black/30 hover:bg-black/50 border-none sm:left-[-20px]" />
                  <CarouselNext className="absolute right-[-16px] top-1/2 -translate-y-1/2 text-white bg-black/30 hover:bg-black/50 border-none sm:right-[-20px]" />
                </>
              )}
            </Carousel>
          ) : (
             <div className="text-center py-10 text-white">
                <p className="text-lg">Aucun événement à afficher pour le moment.</p>
             </div>
          )}
      </section>

      {/* Features Section */}
      <section className="py-12 md:py-16 bg-secondary/30">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-bold text-center text-foreground mb-10">Pourquoi choisir PassPro ?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featureItems.map((feature, index) => (
              <Card key={index} className="text-center shadow-lg hover:shadow-xl transition-shadow duration-300 bg-card">
                <CardHeader className="items-center">
                  <div className="p-3 bg-primary/10 rounded-full mb-3 inline-block">
                    <feature.icon className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Promoter CTA - "Vous organisez des événements ?" section */}
      <section className="bg-card py-12 px-4 text-center mt-0 shadow-lg rounded-lg md:mx-auto md:max-w-5xl md:my-12">
        <div className="container mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Vous organisez des événements ?
          </h2>
          <p className="text-md text-muted-foreground max-w-2xl mx-auto mb-10">
            Rejoignez PassPro Business et bénéficiez d&apos;une solution complète pour la gestion de vos événements.
          </p>
          
          <div className="grid md:grid-cols-3 gap-8 mb-10 text-left">
            <div className="flex flex-col items-center md:items-start">
              <CalendarDays className="h-10 w-10 text-primary mb-3" />
              <h3 className="text-xl font-semibold text-foreground mb-1">Gestion simplifiée</h3>
              <p className="text-muted-foreground text-center md:text-left">
                Gérez vos événements et vos billets en quelques clics.
              </p>
            </div>
            <div className="flex flex-col items-center md:items-start">
              <Users className="h-10 w-10 text-primary mb-3" />
              <h3 className="text-xl font-semibold text-foreground mb-1">Large audience</h3>
              <p className="text-muted-foreground text-center md:text-left">
                Touchez des milliers de participants potentiels.
              </p>
            </div>
            <div className="flex flex-col items-center md:items-start">
              <BarChart3 className="h-10 w-10 text-primary mb-3" />
              <h3 className="text-xl font-semibold text-foreground mb-1">Analyses détaillées</h3>
              <p className="text-muted-foreground text-center md:text-left">
                Suivez vos ventes en temps réel.
              </p>
            </div>
          </div>

          <Button 
            size="lg" 
            className="bg-gradient-to-r from-orange-500 to-primary hover:from-orange-600 hover:to-primary/90 text-primary-foreground text-lg py-3 px-8 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105"
            asChild
          >
            <Link href="/promoter">
              Devenir promoteur <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>

      <footer className="container mx-auto py-12 px-4 md:px-6 border-t mt-auto text-center md:text-left">
        <div className="flex flex-col items-center md:items-start mb-8">
          <ClicBillet size="small" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h4 className="font-semibold text-foreground mb-3">PassPro</h4>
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
              <li><Link href="/contact" className="text-sm text-muted-foreground hover:text-primary">Contactez-nous</Link></li>
              <li><Link href="/cgv" className="text-sm text-muted-foreground hover:text-primary">CGV</Link></li>
              <li><Link href="/confidentiality" className="text-sm text-muted-foreground hover:text-primary">Confidentialité</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-3">Pour les Promoteurs</h4>
            <ul className="space-y-2">
              <li><Link href="/promoter" className="text-sm text-muted-foreground hover:text-primary">PassPro Business</Link></li>
              <li><Link href="/promoter/events/create" className="text-sm text-muted-foreground hover:text-primary">Créer un événement</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">Tarifs</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-3">Suivez-nous</h4>
            <div className="flex space-x-4 justify-center md:justify-start">
             <Link href="tel:+2250702490277" className="text-muted-foreground hover:text-primary">
                 <Phone className="h-5 w-5" />
             </Link>
              <Link href="mailito:clicbillet.com" className="text-muted-foreground hover:text-primary"><Mail className="h-5 w-5" /></Link>
              <Link href="#" className="text-muted-foreground hover:text-primary"><Facebook className="h-5 w-5" /></Link>
              <Link href="#" className="text-muted-foreground hover:text-primary"><Twitter className="h-5 w-5" /></Link>
              <Link href="#" className="text-muted-foreground hover:text-primary"><Instagram className="h-5 w-5" /></Link>
            </div>
          </div>
        </div>
        <div className="text-center pt-8 border-t border-border">
          <div className="text-sm text-muted-foreground inline-flex items-center gap-1">
            &copy; {new Date().getFullYear()} <ClicBillet size="small" />. Tous droits réservés.
          </div>
        </div>
      </footer>
    </div>
  );
}

