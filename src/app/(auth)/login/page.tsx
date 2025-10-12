
"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Ticket, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react"; // Added React import
import { useToast } from "@/hooks/use-toast";
import { auth } from "@/lib/firebase"; 
import { signInWithEmailAndPassword, sendEmailVerification } from "firebase/auth";
// import { getUserProfile } from "@/services/userService"; // Backend API will fetch profile
import type { UserRole } from "@/lib/types";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const loginFormSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
});

type LoginFormValues = z.infer<typeof loginFormSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const handleResendVerificationEmail = async (user: any) => {
    setIsLoading(true);
    try {
      await sendEmailVerification(user);
      toast({
        title: "Verification Email Sent",
        description: "A new verification email has been sent. Please check your inbox.",
        duration: 7000,
      });
    } catch (error) {
      console.error("Error resending verification email:", error);
      toast({
        title: "Error",
        description: "Could not resend verification email. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };


  const handleLogin = async (values: LoginFormValues) => {
    setIsLoading(true);

    try {
      // Step 1: Sign in with Firebase Client SDK
      const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
      const firebaseUser = userCredential.user;

      if (!firebaseUser.emailVerified) {
        toast({
          title: "Email Not Verified",
          description: "Please verify your email address before logging in. Check your inbox for the verification email.",
          variant: "destructive",
          duration: 7000,
          action: (
            <Button variant="outline" size="sm" onClick={() => handleResendVerificationEmail(firebaseUser)}>
              Resend Email
            </Button>
          ),
        });
        await auth.signOut(); 
        setIsLoading(false);
        return;
      }

      // Step 2: Get ID token
      const idToken = await firebaseUser.getIdToken();

      // Step 3: Call backend API to verify token and get user profile
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}` // Or send token in body
        },
        body: JSON.stringify({ idToken }), // Send token in body as well, common pattern
      });

      const data = await response.json();

      if (!response.ok) {
        // If API call fails, sign out the user from client-side Firebase session too
        await auth.signOut();
        throw new Error(data.error || `Login API failed: ${response.status}`);
      }
      
      const userProfile = data.user;

      if (!userProfile) {
        toast({ title: "Login Failed", description: "User profile not found after verification.", variant: "destructive" });
        await auth.signOut(); 
        setIsLoading(false);
        return;
      }
      
      const userRole: UserRole = userProfile.role;
      if (typeof window !== 'undefined') {
        localStorage.setItem('eventConnectCurrentUserRole', userRole);
      }
      
      toast({
          title: "Login Successful!",
          description: `Welcome back, ${userProfile.name}! Logged in as ${userRole}.`,
      });
      
      if (typeof window !== 'undefined') {
          const redirectAfterLogin = localStorage.getItem('redirectAfterLogin');
          if (redirectAfterLogin) {
              localStorage.removeItem('redirectAfterLogin');
              router.push(redirectAfterLogin);
              setIsLoading(false);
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

    } catch (error: any) {
      console.error("Login error:", error);
      let errorMessage = "An unexpected error occurred during login.";
      if (error.code) { // Firebase client SDK errors
        switch (error.code) {
          case 'auth/user-not-found':
          case 'auth/wrong-password':
          case 'auth/invalid-credential':
            errorMessage = "Invalid email or password. Please try again.";
            break;
          case 'auth/invalid-email':
            errorMessage = "The email address is not valid.";
            break;
          case 'auth/user-disabled':
            errorMessage = "This account has been disabled.";
            break;
          case 'auth/configuration-not-found':
             errorMessage = "Firebase configuration error. Please check your setup.";
             break;
          default:
            errorMessage = `Login failed: ${error.message}`;
            break;
        }
      } else if (error.message) { // Errors from fetch or API
         errorMessage = error.message;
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
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleLogin)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="you@example.com" {...field} disabled={isLoading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Password</FormLabel>
                      <Link href="/forgot-password" className="text-sm text-primary hover:underline">
                        Forgot password?
                      </Link>
                    </div>
                    <FormControl>
                      <Input type="password" {...field} disabled={isLoading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-lg py-3" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Sign In"}
              </Button>
            </form>
          </Form>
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
