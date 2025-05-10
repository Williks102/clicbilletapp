
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Ticket, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { auth } from "@/lib/firebase"; // Import Firebase auth
import { signInWithEmailAndPassword } from "firebase/auth";
import { getUserProfile } from "@/services/userService"; // Import getUserProfile
import type { UserRole } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    const emailInput = event.currentTarget.elements.namedItem('email') as HTMLInputElement;
    const passwordInput = event.currentTarget.elements.namedItem('password') as HTMLInputElement;
    
    const email = emailInput?.value;
    const password = passwordInput?.value;

    if (!email || !password) {
        toast({ title: "Login Failed", description: "Email and Password are required.", variant: "destructive" });
        setIsLoading(false);
        return;
    }

    try {
      // Sign in with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      // Fetch user profile from Firestore to get the role
      const userProfile = await getUserProfile(firebaseUser.uid);

      if (!userProfile) {
        toast({ title: "Login Failed", description: "User profile not found. Please contact support.", variant: "destructive" });
        // Optionally sign out the user if profile is missing
        // await auth.signOut();
        setIsLoading(false);
        return;
      }
      
      const userRole: UserRole = userProfile.role;

      // Store role in localStorage for immediate redirection (useAuth hook will be source of truth later)
      localStorage.setItem('eventConnectCurrentUserRole', userRole);


      toast({
          title: "Login Successful!",
          description: `Welcome back, ${userProfile.name || email}!`,
      });
      
      // Handle redirectAfterLogin path first
      if (typeof window !== 'undefined') {
          const redirectPath = localStorage.getItem('redirectAfterLogin');
          if (redirectPath) {
              localStorage.removeItem('redirectAfterLogin');
              router.push(redirectPath);
              setIsLoading(false);
              return; 
          }
      }

      // Redirect based on role
      if (userRole === 'admin') {
        router.push('/admin');
      } else if (userRole === 'promoter') {
        router.push('/promoter');
      } else { 
        router.push('/buyer');
      }

    } catch (error: any) {
      console.error("Login error:", error);
      let errorMessage = "An unexpected error occurred during login.";
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        errorMessage = "Invalid email or password. Please try again.";
      }
      toast({ title: "Login Failed", description: errorMessage, variant: "destructive" });
    } finally {
      setIsLoading(false);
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
              <Input id="email" type="email" placeholder="you@example.com" required disabled={isLoading} />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="#" className="text-sm text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>
              <Input id="password" type="password" required disabled={isLoading} />
            </div>
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-lg py-3" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Sign In"}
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
