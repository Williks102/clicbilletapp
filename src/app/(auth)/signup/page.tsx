
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Ticket, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { UserRole } from "@/lib/types";
import { auth } from "@/lib/firebase"; // Import Firebase auth
import { createUserWithEmailAndPassword } from "firebase/auth";
import { createUserProfile } from "@/services/userService"; // Import createUserProfile

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [selectedRole, setSelectedRole] = useState<UserRole>('buyer');
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    const emailInput = event.currentTarget.elements.namedItem('email') as HTMLInputElement;
    const fullNameInput = event.currentTarget.elements.namedItem('fullName') as HTMLInputElement;
    const passwordInput = event.currentTarget.elements.namedItem('password') as HTMLInputElement;
    
    const email = emailInput?.value;
    const name = fullNameInput?.value;
    const password = passwordInput?.value;

    if (!email || !name || !password) {
        toast({ title: "Signup Failed", description: "Email, Full Name, and Password are required.", variant: "destructive" });
        setIsLoading(false);
        return;
    }

    try {
      // Create user with Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      // Create user profile in Firestore
      await createUserProfile(firebaseUser.uid, email, name, selectedRole);
      
      // Store role in localStorage for immediate redirection (useAuth hook will be source of truth later)
      localStorage.setItem('eventConnectCurrentUserRole', selectedRole);


      toast({
          title: "Signup Successful!",
          description: `Welcome, ${name}! Your account as a ${selectedRole} has been created.`,
      });

      // Redirect based on role
      if (selectedRole === 'promoter') {
        router.push('/promoter');
      } else if (selectedRole === 'admin') { // Admin role typically not from UI signup
        router.push('/admin');
      } else { 
        router.push('/buyer');
      }

    } catch (error: any) {
      console.error("Signup error:", error);
      let errorMessage = "An unexpected error occurred during signup.";
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = "This email address is already in use. Please login or use a different email.";
      } else if (error.code === 'auth/weak-password') {
        errorMessage = "The password is too weak. Please choose a stronger password.";
      }
      toast({ title: "Signup Failed", description: errorMessage, variant: "destructive" });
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
          <CardTitle className="text-3xl font-bold">Create Your EventConnect Account</CardTitle>
          <CardDescription>Join our community to discover or promote amazing events.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" type="text" placeholder="John Doe" required disabled={isLoading} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" placeholder="you@example.com" required disabled={isLoading} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required disabled={isLoading} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input id="confirmPassword" type="password" required disabled={isLoading} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">I am a...</Label>
              <Select 
                name="role"
                value={selectedRole} 
                onValueChange={(value: string) => setSelectedRole(value as UserRole)}
                disabled={isLoading}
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
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-lg py-3" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Sign Up"}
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
