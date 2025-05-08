"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Ticket } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation"; // To redirect after login

export default function LoginPage() {
  const router = useRouter();

  // Dummy login handler
  const handleLogin = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const emailInput = event.currentTarget.elements.namedItem('email') as HTMLInputElement;
    const email = emailInput?.value;

    // Mock setting the user after login
    if (typeof window !== 'undefined' && email) {
        let role = 'buyer'; // default role
        if (email.includes('admin')) role = 'admin';
        else if (email.includes('promoter')) role = 'promoter';
        localStorage.setItem('mockCurrentUser', JSON.stringify({ email, role }));
    }
    
    if (typeof window !== 'undefined') {
        const redirectPath = localStorage.getItem('redirectAfterLogin');
        if (redirectPath) {
            localStorage.removeItem('redirectAfterLogin');
            router.push(redirectPath);
            return; // Exit after redirecting
        }
    }

    // Existing role-based redirect if no redirectAfterLogin path
    if (email?.includes('admin')) {
      router.push('/admin');
    } else if (email?.includes('promoter')) {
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
          <div className="mt-6 text-center text-sm text-muted-foreground">
            {/* Placeholder for OAuth buttons or alternative sign-in methods */}
            {/* <p className="mb-4">Or sign in with</p>
            <div className="grid grid-cols-2 gap-4">
              <Button variant="outline">Provider 1</Button>
              <Button variant="outline">Provider 2</Button>
            </div> */}
          </div>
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
