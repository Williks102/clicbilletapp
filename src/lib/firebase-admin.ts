
// src/lib/firebase-admin.ts
import admin from 'firebase-admin';
import dotenv from 'dotenv';

// Load environment variables from .env.local
dotenv.config();

// Ensure this file is only run on the server
if (typeof window !== 'undefined') {
  throw new Error('Firebase Admin SDK should only be used on the server.');
}

let adminAuth: admin.auth.Auth | null = null;
let adminDb: admin.firestore.Firestore | null = null;

if (!admin.apps.length) {
  try {
    const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;
    if (!privateKey) {
      throw new Error('FIREBASE_ADMIN_PRIVATE_KEY environment variable is not set. Please check your .env.local file.');
    }
    if (!process.env.FIREBASE_ADMIN_PROJECT_ID) {
      throw new Error('FIREBASE_ADMIN_PROJECT_ID environment variable is not set. Please check your .env.local file.');
    }
    if (!process.env.FIREBASE_ADMIN_CLIENT_EMAIL) {
      throw new Error('FIREBASE_ADMIN_CLIENT_EMAIL environment variable is not set. Please check your .env.local file.');
    }

    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
        clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
        // This is the crucial fix: replace literal '\n' with actual newlines
        privateKey: privateKey.replace(/\\n/g, '\n'),
      }),
    });
    console.log('Firebase Admin SDK initialized successfully.');
  } catch (error: any) {
    console.error('CRITICAL: Firebase Admin SDK initialization error:', error.message);
    // Do not proceed if initialization fails. The instances will remain null.
  }
}

// Only assign instances if initialization was successful
if (admin.apps.length > 0) {
    adminAuth = admin.auth();
    adminDb = admin.firestore();
} else {
    console.error("CRITICAL: Firebase Admin SDK not initialized. API routes using admin features will fail.");
}

// Export potentially null objects, but the API routes should check for their existence.
export { adminAuth, adminDb };

