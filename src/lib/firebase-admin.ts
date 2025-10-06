
// src/lib/firebase-admin.ts
import admin from 'firebase-admin';
import dotenv from 'dotenv';

// Load environment variables from .env.local
dotenv.config();

// Ensure this file is only run on the server
if (typeof window !== 'undefined') {
  throw new Error('Firebase Admin SDK should only be used on the server.');
}

if (!admin.apps.length) {
  try {
    const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;
    if (!privateKey) {
      throw new Error('FIREBASE_ADMIN_PRIVATE_KEY environment variable is not set.');
    }
    if (!process.env.FIREBASE_ADMIN_PROJECT_ID) {
      throw new Error('FIREBASE_ADMIN_PROJECT_ID environment variable is not set.');
    }
    if (!process.env.FIREBASE_ADMIN_CLIENT_EMAIL) {
      throw new Error('FIREBASE_ADMIN_CLIENT_EMAIL environment variable is not set.');
    }

    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
        clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
        privateKey: privateKey.replace(/\\n/g, '\n'),
      }),
      // databaseURL: `https://${process.env.FIREBASE_ADMIN_PROJECT_ID}.firebaseio.com` // Optional: if using Realtime Database
    });
    console.log('Firebase Admin SDK initialized successfully.');
  } catch (error: any) {
    console.error('Firebase Admin SDK initialization error:', error.message);
    // Optionally, you might want to throw the error or handle it in a way
    // that prevents the app from running if admin SDK is crucial for all backend operations.
    // For now, we log it. Some API routes might fail if adminAuth or adminDb are used without successful init.
  }
}

let adminAuthInstance: admin.auth.Auth | null = null;
let adminDbInstance: admin.firestore.Firestore | null = null;

try {
  if (admin.apps.length > 0) {
    adminAuthInstance = admin.auth();
    adminDbInstance = admin.firestore();
  }
} catch (e) {
    console.error("Failed to get Firebase Admin instances after potential initialization:", e)
}


export const adminAuth = adminAuthInstance;
export const adminDb = adminDbInstance;
