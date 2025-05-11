
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center text-2xl">
            <Users className="mr-3 h-6 w-6 text-primary" />
            User Management
          </CardTitle>
          <CardDescription>
            View, edit, or manage user accounts on the platform. This feature is currently under development.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center py-12">
          <Users className="h-24 w-24 text-muted-foreground mx-auto mb-6" />
          <h2 className="text-xl font-semibold mb-2">Coming Soon!</h2>
          <p className="text-muted-foreground mb-6">
            We're working hard to bring you comprehensive user management tools. Check back later!
          </p>
          <Button asChild>
            <Link href="/admin">Back to Admin Overview</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
