
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input"; 
import { ArrowRight, Ticket, Users, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-background to-secondary/30">
      <header className="container mx-auto py-6 px-4 md:px-6">
        <div className="flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2">
            <Ticket className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">EventConnect</h1>
          </Link>
          <nav className="space-x-2 sm:space-x-4">
            <Button variant="ghost" asChild>
              <Link href="/buyer">Discover Events</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/promoter">For Promoters</Link>
            </Button>
             <Button asChild>
              <Link href="/login">Login</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-grow">
        <section className="container mx-auto py-12 px-4 md:px-6 md:py-24 text-center">
          <h2 className="text-4xl md:text-6xl font-extrabold text-foreground mb-6 leading-tight">
            The <span className="text-primary">Future</span> of Event Ticketing
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-10">
            EventConnect streamlines the entire ticketing lifecycle, connecting event organizers directly with attendees in a user-friendly and efficient marketplace.
          </p>
          
          {/* Added Search Input */}
          <div className="my-8">
            <Input type="search" placeholder="Search for events, artists, or venues..." className="max-w-lg mx-auto h-12 text-base shadow-md" />
          </div>

          <div className="space-x-4">
            <Button size="lg" asChild className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg transition-transform hover:scale-105">
              <Link href="/buyer">
                Find Your Next Event <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="secondary" asChild className="shadow-lg transition-transform hover:scale-105">
              <Link href="/promoter/events/create">
                Create an Event
              </Link>
            </Button>
          </div>
        </section>

        <section className="py-16 md:py-24 bg-background/70">
          <div className="container mx-auto px-4 md:px-6">
            <h3 className="text-3xl font-bold text-center text-foreground mb-12">Why Choose EventConnect?</h3>
            <div className="grid md:grid-cols-3 gap-8">
              <Card className="shadow-xl hover:shadow-2xl transition-shadow duration-300">
                <CardHeader className="items-center text-center">
                  <div className="p-4 bg-primary/10 rounded-full mb-4">
                    <Ticket className="h-10 w-10 text-primary" />
                  </div>
                  <CardTitle className="text-2xl">Seamless Ticketing</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center">
                    Easily discover, purchase, and manage your event tickets all in one place. Secure and reliable.
                  </p>
                </CardContent>
              </Card>
              <Card className="shadow-xl hover:shadow-2xl transition-shadow duration-300">
                <CardHeader className="items-center text-center">
                  <div className="p-4 bg-accent/10 rounded-full mb-4">
                     <Users className="h-10 w-10 text-accent" />
                  </div>
                  <CardTitle className="text-2xl">Empowering Promoters</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center">
                    Create, manage, and sell tickets for your events with powerful tools and analytics.
                  </p>
                </CardContent>
              </Card>
              <Card className="shadow-xl hover:shadow-2xl transition-shadow duration-300">
                <CardHeader className="items-center text-center">
                  <div className="p-4 bg-primary/10 rounded-full mb-4">
                    <Zap className="h-10 w-10 text-primary" />
                  </div>
                  <CardTitle className="text-2xl">Modern Platform</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center">
                    A beautifully designed, responsive experience for both buyers and organizers.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
        
        <section className="container mx-auto py-12 px-4 md:px-6 md:py-24 text-center">
            <div className="relative aspect-video max-w-4xl mx-auto rounded-xl overflow-hidden shadow-2xl">
                <Image 
                    src="https://picsum.photos/seed/eventconnect-hero/1200/675" 
                    alt="EventConnect Platform Showcase"
                    layout="fill"
                    objectFit="cover"
                    data-ai-hint="event concert crowd"
                />
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                     <h4 className="text-4xl font-bold text-white drop-shadow-md">Experience Events Like Never Before</h4>
                </div>
            </div>
        </section>
      </main>

      <footer className="container mx-auto py-8 px-4 md:px-6 border-t">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-muted-foreground">&copy; {new Date().getFullYear()} EventConnect. All rights reserved.</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <Link href="/about" className="text-muted-foreground hover:text-primary">About Us</Link> {/* Added About Us link */}
            <Link href="#" className="text-muted-foreground hover:text-primary">Privacy Policy</Link>
            <Link href="#" className="text-muted-foreground hover:text-primary">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
