
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Ticket, Users, Zap, Search, ShieldCheck, Share2, LayoutDashboard } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function AboutPage() {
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
            <Button asChild>
              <Link href="/login">Login</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-grow container mx-auto py-12 px-4 md:px-6">
        <section className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-extrabold text-foreground mb-4">
            About EventConnect
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
            Our mission is to streamline the entire ticketing lifecycle, connecting event organizers directly with attendees in a user-friendly and efficient marketplace.
          </p>
        </section>

        <section className="mb-16">
            <div className="relative aspect-video max-w-4xl mx-auto rounded-xl overflow-hidden shadow-2xl mb-12">
                <Image 
                    src="https://picsum.photos/seed/aboutpage/1200/675" 
                    alt="Diverse group of people enjoying an event"
                    layout="fill"
                    objectFit="cover"
                    data-ai-hint="diverse group event"
                />
            </div>
            <h3 className="text-3xl font-bold text-center text-foreground mb-8">Core Functionalities</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="items-center text-center">
                  <div className="p-3 bg-primary/10 rounded-full mb-3">
                    <Search className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Event Discovery</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center">
                    Find upcoming concerts, festivals, sports, and more with intuitive search and categorization.
                  </p>
                </CardContent>
              </Card>
              <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="items-center text-center">
                  <div className="p-3 bg-accent/10 rounded-full mb-3">
                    <ShieldCheck className="h-8 w-8 text-accent" />
                  </div>
                  <CardTitle className="text-xl">Secure Ticket Purchasing</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center">
                    Buy tickets confidently with our secure payment gateway and instant confirmation.
                  </p>
                </CardContent>
              </Card>
              <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="items-center text-center">
                  <div className="p-3 bg-primary/10 rounded-full mb-3">
                    <Ticket className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Digital Ticket Storage</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center">
                    Access your tickets anytime, anywhere directly from your account. No more lost paper tickets.
                  </p>
                </CardContent>
              </Card>
              <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="items-center text-center">
                  <div className="p-3 bg-accent/10 rounded-full mb-3">
                    <Share2 className="h-8 w-8 text-accent" />
                  </div>
                  <CardTitle className="text-xl">Ticket Transfer Options</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center">
                    Easily and securely transfer tickets to friends or family if your plans change.
                  </p>
                </CardContent>
              </Card>
              <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="items-center text-center">
                  <div className="p-3 bg-primary/10 rounded-full mb-3">
                    <LayoutDashboard className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Tools for Organizers</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center">
                    Manage events, track sales, and utilize ticket scanning with our dedicated promoter dashboard.
                  </p>
                </CardContent>
              </Card>
               <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardHeader className="items-center text-center">
                  <div className="p-3 bg-accent/10 rounded-full mb-3">
                    <Zap className="h-8 w-8 text-accent" />
                  </div>
                  <CardTitle className="text-xl">User-Friendly Experience</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center">
                    A beautifully designed, responsive platform for a seamless experience on any device.
                  </p>
                </CardContent>
              </Card>
            </div>
        </section>

        <section className="text-center py-12 bg-secondary/50 rounded-lg shadow-inner">
            <h3 className="text-3xl font-bold text-foreground mb-6">
                Join the EventConnect Community
            </h3>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
                Whether you're looking for your next great experience or aiming to host a sell-out event, EventConnect is your ultimate partner.
            </p>
            <div className="space-x-4">
                <Button size="lg" asChild className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-md">
                    <Link href="/buyer">
                        Explore Events
                    </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="shadow-md">
                    <Link href="/promoter">
                        Become a Promoter
                    </Link>
                </Button>
            </div>
        </section>
      </main>

      <footer className="container mx-auto py-8 px-4 md:px-6 border-t">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-muted-foreground">&copy; {new Date().getFullYear()} EventConnect. All rights reserved.</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <Link href="/about" className="text-muted-foreground hover:text-primary">About Us</Link>
            <Link href="#" className="text-muted-foreground hover:text-primary">Privacy Policy</Link>
            <Link href="#" className="text-muted-foreground hover:text-primary">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
