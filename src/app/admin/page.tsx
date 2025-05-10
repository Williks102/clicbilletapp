
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, Users, CalendarDays, Settings, PlusCircle, Edit, Activity } from "lucide-react";
import Link from "next/link";
import { MOCK_USERS, MOCK_EVENTS } from "@/lib/mockData"; // MOCK_ORDERS removed

// These would typically come from a data fetching layer or service
const totalUsers = MOCK_USERS.length; // This is still mock, should be replaced
const totalEvents = MOCK_EVENTS.length; // This is still mock, should be replaced

// For MOCK_ORDERS related stats, use placeholders until real data fetching is implemented
const totalTicketsSold = 0; // Placeholder - TODO: Implement real data fetching
const totalRevenue = 0; // Placeholder - TODO: Implement real data fetching


export default function AdminOverviewPage() {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalUsers}</div>
            <p className="text-xs text-muted-foreground">Registered users on the platform</p>
          </CardContent>
        </Card>
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
            <CalendarDays className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalEvents}</div>
            <p className="text-xs text-muted-foreground">Active and past events</p>
          </CardContent>
        </Card>
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tickets Sold</CardTitle>
            <BarChart3 className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalTicketsSold}</div>
            <p className="text-xs text-muted-foreground">Across all events (real data pending)</p>
          </CardContent>
        </Card>
        <Card className="shadow-md hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <Activity className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">${totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Platform-wide sales (real data pending)</p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Perform common administrative tasks quickly.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Link href="/admin/users" passHref>
            <Button variant="outline" className="w-full justify-start py-6 text-left h-auto">
              <Users className="mr-3 h-6 w-6 text-primary" />
              <div>
                <p className="font-semibold">Manage Users</p>
                <p className="text-sm text-muted-foreground">View, edit, or suspend user accounts.</p>
              </div>
            </Button>
          </Link>
          <Link href="/admin/events" passHref>
            <Button variant="outline" className="w-full justify-start py-6 text-left h-auto">
              <CalendarDays className="mr-3 h-6 w-6 text-primary" />
               <div>
                <p className="font-semibold">Manage Events</p>
                <p className="text-sm text-muted-foreground">Oversee all listed events.</p>
              </div>
            </Button>
          </Link>
          <Link href="/admin/settings" passHref>
            <Button variant="outline" className="w-full justify-start py-6 text-left h-auto">
              <Settings className="mr-3 h-6 w-6 text-primary" />
               <div>
                <p className="font-semibold">Platform Settings</p>
                <p className="text-sm text-muted-foreground">Configure global application settings.</p>
              </div>
            </Button>
          </Link>
        </CardContent>
      </Card>

       {/* Placeholder for recent activity or reports */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Recent Platform Activity</CardTitle>
          <CardDescription>A summary of recent happenings on EventConnect.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            <li className="flex items-center gap-3 p-3 bg-secondary/50 rounded-md">
              <Users className="h-5 w-5 text-accent"/>
              <p className="text-sm"><span className="font-semibold">New user registered:</span> buyer3@example.com</p>
              <span className="ml-auto text-xs text-muted-foreground">2 min ago</span>
            </li>
            <li className="flex items-center gap-3 p-3 bg-secondary/50 rounded-md">
              <PlusCircle className="h-5 w-5 text-accent"/>
              <p className="text-sm"><span className="font-semibold">New event created:</span> "Charity Gala Dinner"</p>
              <span className="ml-auto text-xs text-muted-foreground">15 min ago</span>
            </li>
            <li className="flex items-center gap-3 p-3 bg-secondary/50 rounded-md">
              <Edit className="h-5 w-5 text-destructive"/>
              <p className="text-sm"><span className="font-semibold">Event updated:</span> "Summer Music Fest" details changed.</p>
              <span className="ml-auto text-xs text-muted-foreground">1 hour ago</span>
            </li>
          </ul>
           <div className="mt-4 text-center">
            <Button variant="link" asChild>
              <Link href="/admin/logs">View All Activity Logs</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}

    