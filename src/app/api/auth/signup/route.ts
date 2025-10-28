
// src/app/api/auth/signup/route.ts
import { NextResponse, type NextRequest } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import type { UserRole } from '@/lib/types';
import { z } from 'zod';

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  fullName: z.string().min(2),
  role: z.enum(['buyer', 'promoter']), // Admin role removed from public signup
});

export async function POST(request: NextRequest) {
  if (!adminAuth || !adminDb) {
    console.error('Firebase Admin SDK not initialized. Signup endpoint cannot function.');
    return NextResponse.json({ error: 'Server configuration error, please try again later.' }, { status: 500 });
  }

  try {
    const body = await request.json();
    const validation = signupSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ error: 'Invalid input.', details: validation.error.flatten() }, { status: 400 });
    }

    const { email, password, fullName, role } = validation.data;
    
    // Create user in Firebase Authentication
    const userRecord = await adminAuth.createUser({
      email: email,
      password: password,
      displayName: fullName,
      emailVerified: false, 
    });

    // Set custom claim for the user's role
    await adminAuth.setCustomUserClaims(userRecord.uid, { role: role });

    // Store additional user profile information in Firestore
    const userProfileData = {
      uid: userRecord.uid,
      name: fullName,
      email: email,
      role: role as UserRole,
      avatarUrl: `https://picsum.photos/seed/${encodeURIComponent(email)}/100/100`,
      createdAt: new Date().toISOString(),
    };
    await adminDb.collection('users').doc(userRecord.uid).set(userProfileData);
    
    return NextResponse.json({ message: 'User created successfully. Please check your email for verification.', userId: userRecord.uid }, { status: 201 });

  } catch (error: any) {
    console.error('Signup API error:', error);
    if (error.code === 'auth/email-already-exists') {
      return NextResponse.json({ error: 'Email already in use.' }, { status: 409 });
    }
    if (error.code === 'auth/invalid-password') {
         return NextResponse.json({ error: 'Password must be at least 6 characters long.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'An unexpected error occurred.', details: error.message }, { status: 500 });
  }
}
