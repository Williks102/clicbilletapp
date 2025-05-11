"use client";

import type { User } from '@/lib/types';
// import { auth } from '@/lib/firebase'; // Firebase auth no longer directly used here for auth state
// import { getUserProfile } from '@/services/userService';
// import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import type { User as FirebaseUser } from 'firebase/auth'; // Keep type for mock
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';

interface AuthContextType {
  currentUser: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  error: Error | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock admin user for testing purposes when auth is disabled
const MOCK_ADMIN_USER: User = {
  id: 'mock-admin-uid',
  uid: 'mock-admin-uid',
  name: 'Mock Admin User',
  email: 'admin@example.com',
  role: 'admin',
  avatarUrl: `https://picsum.photos/seed/mockadmin/100/100`,
};

const MOCK_FIREBASE_USER = {
  uid: 'mock-admin-uid',
  email: 'admin@example.com',
  emailVerified: true,
  displayName: 'Mock Admin User',
  isAnonymous: false,
  photoURL: `https://picsum.photos/seed/mockadmin/100/100`,
  providerData: [],
  // Add other required FirebaseUser properties with mock values
  metadata: {},
  providerId: 'password', // Or any other mock provider
  delete: async () => {},
  getIdToken: async () => 'mock-id-token',
  getIdTokenResult: async () => ({ token: 'mock-id-token', claims: { role: 'admin'}, authTime: '', expirationTime: '', issuedAtTime: '', signInProvider: null, signInSecondFactor: null}),
  reload: async () => {},
  toJSON: () => ({}),
  phoneNumber: null,
  tenantId: null,
} as unknown as FirebaseUser;


export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Simulate an authenticated admin user
  const [currentUser, setCurrentUser] = useState<User | null>(MOCK_ADMIN_USER);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(MOCK_FIREBASE_USER);
  const [loading, setLoading] = useState(false); // Set loading to false as we are not waiting for Firebase
  const [error, setError] = useState<Error | null>(null);

  // Original Firebase auth logic is commented out for temporary disablement
  /*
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
              console.warn(`User profile not found in Firestore for UID: ${user.uid}. Logging out.`);
              setCurrentUser(null);
            }
          } catch (e) {
            console.error("Error fetching user profile:", e);
            setError(e instanceof Error ? e : new Error("Failed to fetch user profile"));
            setCurrentUser(null); 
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
  */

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

