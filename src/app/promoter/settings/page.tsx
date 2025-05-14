
"use client";

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Settings, UserCircle, ArrowLeft, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { updateUserProfile } from '@/services/userService';

const promoterSettingsSchema = z.object({
  promoterName: z.string().min(2, "Promoter name must be at least 2 characters."),
  email: z.string().email("Invalid email address.").optional(), // Email is usually not editable by user
  // password: z.string().min(6, "Password must be at least 6 characters.").optional().or(z.literal('')), // Optional password change
  // confirmPassword: z.string().optional().or(z.literal('')),
  contactPhone: z.string().optional(),
  companyWebsite: z.string().url("Invalid URL format.").optional().or(z.literal('')),
});
// .refine(data => data.password === data.confirmPassword, {
//   message: "Passwords don't match",
//   path: ["confirmPassword"],
// });

type PromoterSettingsFormValues = z.infer<typeof promoterSettingsSchema>;

export default function PromoterSettingsPage() {
  const { currentUser, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<PromoterSettingsFormValues>({
    resolver: zodResolver(promoterSettingsSchema),
    defaultValues: {
      promoterName: "",
      email: "",
      contactPhone: "",
      companyWebsite: "",
    },
  });

  useEffect(() => {
    if (currentUser) {
      form.reset({
        promoterName: currentUser.name || "",
        email: currentUser.email || "",
        // You might want to fetch and set other promoter-specific details here
        // contactPhone: currentUser.contactPhone || "", 
        // companyWebsite: currentUser.companyWebsite || "",
      });
    }
  }, [currentUser, form]);

  const onSubmit = async (data: PromoterSettingsFormValues) => {
    setIsSubmitting(true);
    if (!currentUser) {
        toast({ title: "Error", description: "User not found.", variant: "destructive"});
        setIsSubmitting(false);
        return;
    }
    try {
      // Simulate API call
      await updateUserProfile(currentUser.id, { name: data.promoterName });
      // Add other fields to update as needed, e.g., contactPhone, companyWebsite
      // await updateUserProfile(currentUser.id, { name: data.promoterName, contactPhone: data.contactPhone, companyWebsite: data.companyWebsite });


      toast({
        title: "Settings Updated",
        description: "Your promoter profile information has been updated.",
      });
    } catch (error) {
      console.error("Error updating settings:", error);
      toast({
        title: "Update Failed",
        description: "Could not update your settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-lg text-muted-foreground">Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
       <Button variant="outline" asChild className="mb-6">
          <Link href="/promoter">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
          </Link>
        </Button>
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center text-2xl">
            <Settings className="mr-3 h-6 w-6 text-primary" />
            Account Settings
          </CardTitle>
          <CardDescription>
            Manage your promoter profile and account preferences.
          </CardDescription>
        </CardHeader>
        <CardContent className="max-w-lg mx-auto py-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="promoterName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Promoter/Company Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your Promoter Name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} disabled />
                    </FormControl>
                    <FormDescription>Your email address cannot be changed here.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="contactPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Phone (Optional)</FormLabel>
                    <FormControl>
                      <Input type="tel" placeholder="+1234567890" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="companyWebsite"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Website (Optional)</FormLabel>
                    <FormControl>
                      <Input type="url" placeholder="https://yourcompany.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Password change fields - can be complex, consider a separate page or modal */}
              {/* <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Leave blank to keep current password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm New Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Confirm new password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              /> */}
              
              <Button type="submit" className="w-full" disabled={isSubmitting || authLoading}>
                {isSubmitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save Changes
              </Button>
            </form>
          </Form>
        
          <div className="text-center py-10 mt-8 border-t">
            <UserCircle className="h-20 w-20 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-lg font-semibold mb-1">Profile Customization</h2>
            <p className="text-muted-foreground mb-4 text-sm">
              Further profile details and company information management coming soon.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
