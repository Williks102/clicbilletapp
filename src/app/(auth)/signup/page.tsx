"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Ticket } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { User, UserRole } from "@/lib/types";
import { MOCK_USERS } from "@/lib/mockData";

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [selectedRole, setSelectedRole] = useState<UserRole>('buyer');

  const handleSignup = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const emailInput = event.currentTarget.elements.namedItem('email') as HTMLInputElement;
    const fullNameInput = event.currentTarget.elements.namedItem('fullName') as HTMLInputElement;
    
    const email = emailInput?.value;
    const name = fullNameInput?.value;

    if (!email || !name) {
        toast({ title: "Signup Failed", description: "Email and Full Name are required.", variant: "destructive" });
        return;
    }

    let usersDB: User[] = [];
    const dbString = localStorage.getItem('eventConnectUserDB');
    if (dbString) {
      try {
        usersDB = JSON.parse(dbString);
      } catch (e) { 
        console.error("Error parsing userDB from localStorage on signup", e);
        // If parsing fails, re-initialize with MOCK_USERS to recover, then try to merge/add new user
        usersDB = [...MOCK_USERS]; 
      }
    } else {
      // DB not found, initialize with MOCK_USERS
      usersDB = [...MOCK_USERS]; // Use a copy
    }

    const existingUser = usersDB.find(user => user.email === email);
    if (existingUser) {
      toast({ title: "Signup Failed", description: "User with this email already exists. Please login.", variant: "destructive" });
      router.push('/login');
      return;
    }

    const newUser: User = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`, // More unique ID
      email,
      role: selectedRole,
      name: name,
      avatarUrl: `https://picsum.photos/seed/${encodeURIComponent(email)}/100/100` // Ensure email is encoded for URL
    };

    usersDB.push(newUser);
    localStorage.setItem('eventConnectUserDB', JSON.stringify(usersDB));
    localStorage.setItem('eventConnectCurrentUserEmail', email);
    localStorage.removeItem('mockCurrentUser'); // Clean up old key

    toast({
        title: "Signup Successful!",
        description: `Welcome, ${name}! Your account as a ${selectedRole} has been created.`,
    });

    if (selectedRole === 'promoter') {
      router.push('/promoter');
    } else if (selectedRole === 'admin') { // Though admin signup isn't typical via UI
      router.push('/admin');
    } else { 
      router.push('/buyer');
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
                name="role"
                value={selectedRole} 
                onValueChange={(value: string) => setSelectedRole(value as UserRole)}
              >
                <SelectTrigger id="role">
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="buyer">Ticket Buyer</SelectItem>
                  <SelectItem value="promoter">Event Promoter</SelectItem>
                  {/* Admin role typically not selectable on public signup */}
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
