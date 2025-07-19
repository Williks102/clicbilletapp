
// src/app/api/admin/events/route.ts
import { NextResponse, type NextRequest } from 'next/server';
import { adminAuth } from '@/lib/firebase-admin';
import { getAllEvents } from '@/services/eventService';

const AUTH_DISABLED = false; // Set to true to disable auth checks

/**
 * API route for admins to get all events.
 * @param request NextRequest object.
 * @returns NextResponse with all events or an error message.
 */
export async function GET(request: NextRequest) {
  try {
    if (!AUTH_DISABLED) {
      const authorization = request.headers.get('Authorization');
      if (!authorization?.startsWith('Bearer ')) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      const idToken = authorization.split('Bearer ')[1];
      const decodedToken = await adminAuth.verifyIdToken(idToken);

      if (decodedToken.role !== 'admin') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    const events = await getAllEvents();
    return NextResponse.json(events, { status: 200 });

  } catch (error: any) {
    console.error('Admin Get All Events API Error:', error);
    if (error.code === 'auth/id-token-expired' || error.code === 'auth/argument-error') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
