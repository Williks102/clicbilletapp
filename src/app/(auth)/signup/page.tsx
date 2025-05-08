
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Ticket } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react"; // Import useState

export default function SignupPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<'buyer' | 'promoter'>('buyer'); // State for role

  const handleSignup = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const emailInput = event.currentTarget.elements.namedItem('email') as HTMLInputElement;
    const email = emailInput?.value;

    // In a real app, you'd also get password, full name, etc. and perform validation & user creation.
    // For this mock, we'll just use email and the selected role.

    if (email && selectedRole) {
      // Store the mock user with the selected role in localStorage
      // This simulates that the user is "created" and "logged in"
      localStorage.setItem('mockCurrentUser', JSON.stringify({ email, role: selectedRole }));

      // Redirect based on the selected role
      if (selectedRole === 'promoter') {
        router.push('/promoter');
      } else { // Default to buyer dashboard for 'buyer' role
        router.push('/buyer');
      }
    } else {
      // This case should ideally not be hit if email is required and role has a default
      console.error("Email or role was not available for signup.");
      // Fallback to login page or show an error toast
      router.push('/login'); 
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-background to-secondary/30 p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <Link href="/" className="inline-block mb-4">
            <Ticket className="h-12 w-12 text-primary mx-auto" />
          </Link>
          <CardTitle className="text-3xl font-bold">Create Your EventConnect Account</CardTitle>
          <CardDescription>Join our community to discover or promote amazing events.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" type="text" placeholder="John Doe" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" placeholder="you@example.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input id="confirmPassword" type="password" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">I am a...</Label>
              <Select 
                name="role" // name attribute can be useful for non-JS form submissions or other libraries
                value={selectedRole} 
                onValueChange={(value: 'buyer' | 'promoter') => setSelectedRole(value)}
                // `required` on Select itself is not standard, rely on form validation or initial state
              >
                <SelectTrigger id="role">
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="buyer">Ticket Buyer</SelectItem>
                  <SelectItem value="promoter">Event Promoter</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-lg py-3">
              Sign Up
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center">
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Sign In
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
