
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function PromoterAnalyticsPage() {
  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center text-2xl">
            <BarChart3 className="mr-3 h-6 w-6 text-primary" />
            Sales Analytics
          </CardTitle>
          <CardDescription>
            Detailed insights into your event sales and performance. This feature is currently under development.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center py-12">
          <BarChart3 className="h-24 w-24 text-muted-foreground mx-auto mb-6" />
          <h2 className="text-xl font-semibold mb-2">Coming Soon!</h2>
          <p className="text-muted-foreground mb-6">
            We're working hard to bring you comprehensive analytics. Check back later!
          </p>
          <Button asChild>
            <Link href="/promoter">Back to Dashboard</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
