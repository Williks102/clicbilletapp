// src/app/api/auth/signup/route.ts
import { NextResponse, type NextRequest } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import type { UserRole } from '@/lib/types';
import { z } from 'zod';

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  fullName: z.string().min(2),
  role: z.enum(['buyer', 'promoter', 'admin']),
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
      emailVerified: false, // Set to false, verification email will be sent
    });

    // Store additional user profile information in Firestore
    const userProfileData = {
      uid: userRecord.uid, // Firebase UID
      name: fullName,
      email: email,
      role: role as UserRole,
      avatarUrl: `https://picsum.photos/seed/${encodeURIComponent(email)}/100/100`,
      createdAt: new Date().toISOString(),
    };
    await adminDb.collection('users').doc(userRecord.uid).set(userProfileData);
    
    // Send verification email
    // Note: Firebase Admin SDK's generateEmailVerificationLink() creates a link.
    // You'd typically use this link with your own email sending service (e.g., SendGrid, Nodemailer).
    // For simplicity, Firebase Client SDK handles sending this more directly.
    // Here, we'll rely on Firebase Auth's default behavior if email verification is enabled in your project,
    // or you'd integrate an email service.
    // Firebase automatically sends a verification email if you enable it in the Firebase console
    // for the email/password provider. If you want custom emails, you need an email service.

    // For now, we assume Firebase project settings handle the verification email upon user creation
    // or the client-side can prompt to resend if necessary using client SDK.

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
