
// src/app/api/admin/events/[id]/route.ts
import { NextResponse, type NextRequest } from 'next/server';
import { adminAuth } from '@/lib/firebase-admin';
import { updateEvent, deleteEvent, getEventById } from '@/services/eventService';
import { z } from 'zod';

const eventUpdateSchema = z.object({
  name: z.string().min(3).optional(),
  date: z.string().datetime().optional(),
  location: z.string().min(3).optional(),
  description: z.string().min(10).optional(),
  category: z.string().min(1).optional(),
  imageUrl: z.string().url().optional().or(z.literal("")),
  isPublished: z.boolean().optional(),
  slug: z.string().min(3).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
}).strict();

const AUTH_DISABLED = false; // Set to true to disable auth checks

async function verifyAdmin(request: NextRequest) {
    if (AUTH_DISABLED) return; // Skip verification if auth is disabled

    const authorization = request.headers.get('Authorization');
    if (!authorization?.startsWith('Bearer ')) {
        throw new Error('Unauthorized');
    }
    const idToken = authorization.split('Bearer ')[1];
    const decodedToken = await adminAuth.verifyIdToken(idToken);

    if (decodedToken.role !== 'admin') {
        throw new Error('Forbidden');
    }
    return decodedToken;
}

/**
 * API route for an admin to update an event.
 * @param request NextRequest object.
 * @param params Contains the event ID.
 * @returns NextResponse with success message or an error.
 */
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const { id: eventId } = params;
  if (!eventId) {
    return NextResponse.json({ error: 'Event ID is required' }, { status: 400 });
  }

  try {
    await verifyAdmin(request);
    
    const body = await request.json();
    const validation = eventUpdateSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ error: 'Invalid input.', details: validation.error.flatten() }, { status: 400 });
    }
    
    await updateEvent(eventId, validation.data);
    return NextResponse.json({ message: 'Event updated successfully.' }, { status: 200 });

  } catch (error: any) {
    console.error(`Admin Update Event API Error (ID: ${eventId}):`, error);
     if (error.message === 'Unauthorized' || error.code === 'auth/id-token-expired' || error.code === 'auth/argument-error') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * API route for an admin to delete an event.
 * @param request NextRequest object.
 * @param params Contains the event ID.
 * @returns NextResponse with success message or an error.
 */
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const { id: eventId } = params;
  if (!eventId) {
    return NextResponse.json({ error: 'Event ID is required' }, { status: 400 });
  }
  
  try {
    await verifyAdmin(request);

    // Check if event exists before attempting delete
    const event = await getEventById(eventId);
    if (!event) {
        return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }
    
    await deleteEvent(eventId);
    return NextResponse.json({ message: 'Event deleted successfully.' }, { status: 200 });

  } catch (error: any) {
    console.error(`Admin Delete Event API Error (ID: ${eventId}):`, error);
     if (error.message === 'Unauthorized' || error.code === 'auth/id-token-expired' || error.code === 'auth/argument-error') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
