import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, CalendarDays, PlusCircle, ScanLine, Users, Ticket as TicketIcon } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { MOCK_EVENTS, MOCK_TICKET_TYPES } from "@/lib/mockData"; // Assuming promoter1 is the current user
import { Badge } from "@/components/ui/badge";


const promoterId = 'promoter1'; // Hardcoded for now
const promoterEvents = MOCK_EVENTS.filter(event => event.promoterId === promoterId);
const upcomingEventsCount = promoterEvents.filter(event => new Date(event.date) >= new Date() && event.isPublished).length;
const totalTicketsSoldByPromoter = MOCK_TICKET_TYPES
  .filter(tt => promoterEvents.some(e => e.id === tt.eventId))
  .reduce((acc, tt) => acc + tt.sold, 0);
const totalRevenueByPromoter = MOCK_TICKET_TYPES
  .filter(tt => promoterEvents.some(e => e.id === tt.eventId))
  .reduce((acc, tt) => acc + (tt.sold * tt.price), 0);


export default function PromoterOverviewPage() {
  const latestEvent = promoterEvents.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
            <CalendarDays className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{upcomingEventsCount}</div>
            <p className="text-xs text-muted-foreground">Published and upcoming</p>
          </CardContent>
        </Card>
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tickets Sold</CardTitle>
            <TicketIcon className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalTicketsSoldByPromoter}</div>
            <p className="text-xs text-muted-foreground">For all your events</p>
          </CardContent>
        </Card>
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <BarChart3 className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">${totalRevenueByPromoter.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">From your ticket sales</p>
          </CardContent>
        </Card>
         <Card className="shadow-md hover:shadow-lg transition-shadow bg-primary text-primary-foreground">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-primary-foreground/80">Create New Event</CardTitle>
            <PlusCircle className="h-5 w-5 text-primary-foreground/80" />
          </CardHeader>
          <CardContent>
            <Link href="/promoter/events/create" passHref>
                <Button variant="secondary" className="w-full text-lg py-6">
                    Launch Your Next Event
                </Button>
            </Link>
             <p className="text-xs text-primary-foreground/70 mt-2 text-center">Get started in minutes</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2 shadow-lg">
          <CardHeader>
            <CardTitle>Your Events</CardTitle>
            <CardDescription>A quick look at your upcoming and recent events.</CardDescription>
          </CardHeader>
          <CardContent>
            {promoterEvents.length > 0 ? (
              <div className="space-y-4">
                {promoterEvents.slice(0, 3).map(event => (
                  <div key={event.id} className="flex items-center gap-4 p-3 border rounded-lg hover:bg-secondary/50 transition-colors">
                    <Image src={event.imageUrl} alt={event.name} width={80} height={60} className="rounded-md object-cover aspect-[4/3]" data-ai-hint="event thumbnail" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">{event.name}</h3>
                      <p className="text-sm text-muted-foreground">{new Date(event.date).toLocaleDateString()} - {event.location}</p>
                      <Badge variant={event.isPublished ? "default" : "secondary"} className={event.isPublished ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground"}>
                        {event.isPublished ? 'Published' : 'Draft'}
                      </Badge>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/promoter/events/${event.slug || event.id}`}>Manage</Link>
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">You haven't created any events yet.</p>
            )}
            <div className="mt-6 text-center">
              <Button variant="default" asChild>
                <Link href="/promoter/events">View All Events</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start text-left h-auto py-3" asChild>
              <Link href="/promoter/events/create">
                <PlusCircle className="mr-2 h-5 w-5 text-primary" /> Create New Event
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start text-left h-auto py-3" asChild>
              <Link href="/promoter/analytics">
                <BarChart3 className="mr-2 h-5 w-5 text-primary" /> View Sales Analytics
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start text-left h-auto py-3" asChild>
              <Link href="/promoter/scan">
                <ScanLine className="mr-2 h-5 w-5 text-primary" /> Scan Tickets
              </Link>
            </Button>
             <Button variant="outline" className="w-full justify-start text-left h-auto py-3" asChild>
              <Link href="/promoter/settings">
                <Users className="mr-2 h-5 w-5 text-primary" /> Account Settings
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
