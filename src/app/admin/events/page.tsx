
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CalendarDays } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AdminEventsPage() {
  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center text-2xl">
            <CalendarDays className="mr-3 h-6 w-6 text-primary" />
            Event Management
          </CardTitle>
          <CardDescription>
            Oversee all events listed on the platform, manage details, and view statuses. This feature is currently under development.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center py-12">
          <CalendarDays className="h-24 w-24 text-muted-foreground mx-auto mb-6" />
          <h2 className="text-xl font-semibold mb-2">Coming Soon!</h2>
          <p className="text-muted-foreground mb-6">
            We're developing robust event management tools. Please check back soon!
          </p>
          <Button asChild>
            <Link href="/admin">Back to Admin Overview</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
