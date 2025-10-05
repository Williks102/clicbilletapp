
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Settings, Sprout, Loader2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import React, { useState } from 'react';
import { useToast } from "@/hooks/use-toast";
import { db } from '@/lib/firebase';
import { writeBatch, doc, collection } from "firebase/firestore";
import { SAMPLE_FIRESTORE_CATEGORIES, MOCK_EVENTS } from '@/lib/mockData';

export default function AdminSettingsPage() {
  const [isSeeding, setIsSeeding] = useState(false);
  const { toast } = useToast();

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    toast({
      title: "Seeding Database...",
      description: "Please wait while we populate the database with sample data.",
    });

    try {
      const batch = writeBatch(db);

      // Seed categories
      SAMPLE_FIRESTORE_CATEGORIES.forEach(category => {
        const categoryRef = doc(db, "categories", category.id);
        batch.set(categoryRef, { name: category.name, iconName: category.iconName });
      });

      // Seed events
      MOCK_EVENTS.forEach(event => {
        const { id, ...eventData } = event;
        const eventRef = doc(db, "events", id);
        batch.set(eventRef, eventData);
      });

      await batch.commit();

      toast({
        title: "Database Seeded Successfully!",
        description: "Your database now contains sample categories and events.",
      });

    } catch (error) {
      console.error("Error seeding database:", error);
      toast({
        variant: "destructive",
        title: "Error Seeding Database",
        description: "An error occurred. Please check the console for details.",
      });
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center text-2xl">
            <Settings className="mr-3 h-6 w-6 text-primary" />
            Platform Settings
          </CardTitle>
          <CardDescription>
            Configure global application settings and perform data operations.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <Card className="bg-secondary/50">
            <CardHeader>
              <CardTitle className="flex items-center"><Sprout className="mr-3 h-5 w-5 text-green-600"/>Database Seeding</CardTitle>
              <CardDescription>
                Populate your Firestore database with initial sample data for categories and events. This is useful for development and testing. This action is non-destructive and will overwrite documents with the same ID.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={handleSeedDatabase} disabled={isSeeding}>
                {isSeeding ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Seeding...
                  </>
                ) : (
                  <>
                    <Sprout className="mr-2 h-4 w-4" />
                    Seed Database with Sample Data
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
          
          <div className="text-center py-10 border-t">
            <Settings className="h-20 w-20 text-muted-foreground mx-auto mb-6" />
            <h2 className="text-xl font-semibold mb-2">More Settings Coming Soon!</h2>
            <p className="text-muted-foreground mb-6">
              Advanced platform settings are being developed. Stay tuned for updates!
            </p>
            <Button asChild>
              <Link href="/admin">Back to Admin Overview</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
