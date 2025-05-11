
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Settings } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center text-2xl">
            <Settings className="mr-3 h-6 w-6 text-primary" />
            Platform Settings
          </CardTitle>
          <CardDescription>
            Configure global application settings, integrations, and other platform-wide parameters. This feature is currently under development.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center py-12">
          <Settings className="h-24 w-24 text-muted-foreground mx-auto mb-6" />
          <h2 className="text-xl font-semibold mb-2">Coming Soon!</h2>
          <p className="text-muted-foreground mb-6">
            Advanced platform settings are being developed. Stay tuned for updates!
          </p>
          <Button asChild>
            <Link href="/admin">Back to Admin Overview</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
