
"use client";

import type { User } from '@/lib/types';
import { auth } from '@/lib/firebase';
import { getUserProfile } from '@/services/userService';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';

interface AuthContextType {
  currentUser: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  error: Error | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (user) => {
        setFirebaseUser(user);
        if (user) {
          try {
            const userProfile = await getUserProfile(user.uid);
            if (userProfile) {
              setCurrentUser(userProfile);
            } else {
              // This case might happen if Firestore profile creation failed during signup
              // or if a user exists in Auth but not in Firestore 'users' collection.
              console.warn(`User profile not found in Firestore for UID: ${user.uid}. Logging out.`);
              // Optionally, sign out the user if profile is mandatory
              // await auth.signOut(); 
              // setCurrentUser(null); 
              // setError(new Error("User profile not found."));
              // For now, let's set currentUser to null and let UI handle it.
              setCurrentUser(null);
            }
          } catch (e) {
            console.error("Error fetching user profile:", e);
            setError(e instanceof Error ? e : new Error("Failed to fetch user profile"));
            setCurrentUser(null); // Ensure currentUser is null on error
          }
        } else {
          setCurrentUser(null);
        }
        setLoading(false);
      },
      (error) => {
        console.error("Auth state error:", error);
        setError(error);
        setCurrentUser(null);
        setFirebaseUser(null);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ currentUser, firebaseUser, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
