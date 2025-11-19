
// src/app/api/auth/login/route.ts
import { NextResponse, type NextRequest } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase-admin';

export async function POST(request: NextRequest) {
  if (!adminAuth || !adminDb) {
    console.error('Firebase Admin SDK not initialized. Login endpoint cannot function.');
    return NextResponse.json({ error: 'Server configuration error, please try again later.' }, { status: 500 });
  }

  try {
    const { idToken } = await request.json();

    if (!idToken) {
      return NextResponse.json({ error: 'ID token is required.' }, { status: 400 });
    }

    // Verify the ID token
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    const uid = decodedToken.uid;

    // Fetch user profile from Firestore
    const userDocRef = adminDb.collection('users').doc(uid);
    const userDoc = await userDocRef.get();

    if (!userDoc.exists) {
      // This case should ideally not happen if signup ensures profile creation
      console.error(`No user profile found in Firestore for UID: ${uid} after token verification.`);
      return NextResponse.json({ error: 'User profile not found in database.' }, { status: 404 });
    }

    const userProfile = { id: userDoc.id, ...userDoc.data() };

    // In a production app, you might create a session cookie here and send it back
    // For now, just return the user profile
    return NextResponse.json({ message: 'Token verified, user logged in.', user: userProfile }, { status: 200 });

  } catch (error: any) {
    console.error('Login API (token verification) error:', error);
    if (error.code === 'auth/id-token-expired' || error.code === 'auth/argument-error') {
      return NextResponse.json({ error: 'Invalid or expired ID token.' }, { status: 401 });
    }
    return NextResponse.json({ error: 'An unexpected error occurred during token verification.', details: error.message }, { status: 500 });
  }
}

