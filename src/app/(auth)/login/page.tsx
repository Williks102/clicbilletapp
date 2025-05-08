"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Ticket } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import type { User, UserRole } from "@/lib/types";
import { MOCK_USERS } from "@/lib/mockData";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();

  const handleLogin = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const emailInput = event.currentTarget.elements.namedItem('email') as HTMLInputElement;
    const email = emailInput?.value;

    if (!email) {
        toast({ title: "Login Failed", description: "Email is required.", variant: "destructive" });
        return;
    }

    let usersDB: User[] = [];
    const dbString = localStorage.getItem('eventConnectUserDB');
    if (dbString) {
      try {
        usersDB = JSON.parse(dbString);
      } catch (e) { 
        console.error("Error parsing userDB from localStorage on login", e);
        // If parsing fails, re-initialize with MOCK_USERS to recover
        usersDB = [...MOCK_USERS]; 
        localStorage.setItem('eventConnectUserDB', JSON.stringify(usersDB));
      }
    } else {
      // DB not found, initialize with MOCK_USERS
      usersDB = [...MOCK_USERS]; // Use a copy
      localStorage.setItem('eventConnectUserDB', JSON.stringify(usersDB));
    }
    
    let user = usersDB.find(u => u.email === email);
    let userRole: UserRole;

    if (user) {
      userRole = user.role;
    } else {
      // User not in DB, create them based on email heuristic (mimicking old "login creates user" behavior)
      // This is not typical for a real login but matches the previous mock's flexibility.
      // A real app would show "User not found" or "Invalid credentials".
      if (email.includes('admin@')) userRole = 'admin';
      else if (email.includes('promoter@')) userRole = 'promoter';
      else userRole = 'buyer'; // Default to buyer

      const newUser: User = {
        id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        email,
        role: userRole,
        name: email.split('@')[0], // Simple name derivation
        avatarUrl: `https://picsum.photos/seed/${encodeURIComponent(email)}/100/100`
      };
      usersDB.push(newUser);
      localStorage.setItem('eventConnectUserDB', JSON.stringify(usersDB));
      user = newUser; 
      toast({
          title: "Account Created",
          description: `No account found for ${email}. A new ${userRole} account has been created.`,
          variant: "default"
      })
    }
    
    localStorage.setItem('eventConnectCurrentUserEmail', email);
    localStorage.removeItem('mockCurrentUser'); // Clean up old key
    
    // Handle redirectAfterLogin path first
    if (typeof window !== 'undefined') {
        const redirectPath = localStorage.getItem('redirectAfterLogin');
        if (redirectPath) {
            localStorage.removeItem('redirectAfterLogin');
            router.push(redirectPath);
            return; 
        }
    }

    if (userRole === 'admin') {
      router.push('/admin');
    } else if (userRole === 'promoter') {
      router.push('/promoter');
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
          <CardTitle className="text-3xl font-bold">Welcome to EventConnect</CardTitle>
          <CardDescription>Sign in to access your dashboard or discover events.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" placeholder="you@example.com" required />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="#" className="text-sm text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
              <Input id="password" type="password" required />
            </div>
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-lg py-3">
              Sign In
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center">
          <p className="text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link href="/signup" className="font-semibold text-primary hover:underline">
              Sign Up
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
