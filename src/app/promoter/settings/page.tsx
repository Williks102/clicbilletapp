
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Settings, UserCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function PromoterSettingsPage() {
  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center text-2xl">
            <Settings className="mr-3 h-6 w-6 text-primary" />
            Account Settings
          </CardTitle>
          <CardDescription>
            Manage your promoter profile and account preferences. This feature is currently under development.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8 max-w-lg mx-auto py-8">
            <div className="space-y-4">
                <div>
                    <Label htmlFor="promoterName">Promoter Name</Label>
                    <Input id="promoterName" defaultValue="Event Promoter Alice" disabled />
                </div>
                 <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" defaultValue="alice@events.com" disabled />
                </div>
                 <div>
                    <Label htmlFor="password">New Password</Label>
                    <Input id="password" type="password" placeholder="••••••••" disabled />
                     <p className="text-xs text-muted-foreground mt-1">Password changes are not functional in this demo.</p>
                </div>
            </div>
          
            <div className="text-center py-6">
                <UserCircle className="h-20 w-20 text-muted-foreground mx-auto mb-4" />
                <h2 className="text-lg font-semibold mb-1">Profile Customization Coming Soon</h2>
                <p className="text-muted-foreground mb-4 text-sm">
                    Soon you'll be able to update your profile picture, company details, and more.
                </p>
            </div>

          <Button asChild className="w-full">
            <Link href="/promoter">Back to Dashboard</Link>
          </Button>
           <Button variant="secondary" className="w-full" disabled>Save Changes (Disabled)</Button>
        </CardContent>
      </Card>
    </div>
  );
}
