
import { db } from '@/lib/firebase';
import type { Event, TicketType } from '@/lib/types';
import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  writeBatch,
  Timestamp,
  orderBy
} from 'firebase/firestore';
import { getUserProfile } from './userService'; 
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


const EVENTS_COLLECTION = 'events';
const TICKET_TYPES_COLLECTION = 'ticketTypes';

// Helper to convert Firestore Timestamps to ISO strings to ISO strings and vice-versa
const eventToClient = (eventData: any): Event => {
  return {
    ...eventData,
    date: eventData.date instanceof Timestamp ? eventData.date.toDate().toISOString() : eventData.date,
  } as Event;
};

const eventToServer = (eventData: Partial<Event>): any => {
  const data = { ...eventData };
  if (data.date && typeof data.date === 'string') {
    data.date = Timestamp.fromDate(new Date(data.date));
  } else if (data.date && data.date instanceof Date) {
    data.date = Timestamp.fromDate(data.date);
  }
  // Ensure promoterName is included if available from eventData
  if (eventData.promoterName && !data.promoterName) {
    data.promoterName = eventData.promoterName;
  }
  return data;
};


// Event functions
export async function addEvent(eventData: Omit<Event, 'id'>): Promise<Event> {
  const eventRef = collection(db, EVENTS_COLLECTION);
  try {
    let dataToSave = { ...eventData };

    if (!dataToSave.promoterName && dataToSave.promoterId) {
      const promoterProfile = await getUserProfile(dataToSave.promoterId);
      if (promoterProfile) {
        dataToSave.promoterName = promoterProfile.name;
      } else {
        console.warn(`Promoter profile not found for ID: ${dataToSave.promoterId}. Event will be saved without promoter name.`);
        dataToSave.promoterName = 'Unknown Promoter'; 
      }
    }
    
    const newDocRef = await addDoc(eventRef, eventToServer(dataToSave));
    return { id: newDocRef.id, ...dataToSave } as Event; 
  } catch (error: any) {
    if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({
            path: eventRef.path,
            operation: 'create',
            requestResourceData: eventData
        }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error("Error adding event: ", error);
    throw error;
  }
}

export async function getEventById(eventId: string): Promise<Event | null> {
  const eventDocRef = doc(db, EVENTS_COLLECTION, eventId);
  try {
    const eventDoc = await getDoc(eventDocRef);
    if (eventDoc.exists()) {
      return eventToClient({ id: eventDoc.id, ...eventDoc.data() });
    }
    return null;
  } catch (error: any) {
    if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: eventDocRef.path, operation: 'get' }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error("Error fetching event by ID: ", error);
    throw error;
  }
}

export async function getEventBySlug(slug: string): Promise<Event | null> {
  const eventsCollection = collection(db, EVENTS_COLLECTION);
  const q = query(eventsCollection, where("slug", "==", slug));
  try {
    const eventSnapshot = await getDocs(q);
    if (!eventSnapshot.empty) {
      const eventDoc = eventSnapshot.docs[0];
      return eventToClient({ id: eventDoc.id, ...eventDoc.data() });
    }
    return null;
  } catch (error: any) {
     if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: eventsCollection.path, operation: 'list' }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error("Error fetching event by slug: ", error);
    throw error;
  }
}

export async function getEventBySlugOrId(slugOrId: string): Promise<Event | null> {
    // Try fetching by slug first
    let event = await getEventBySlug(slugOrId);
    if (event) {
      return event;
    }
    // If not found by slug, try by ID 
    if (/^[a-zA-Z0-9]{20}$/.test(slugOrId)) {
        event = await getEventById(slugOrId);
        if (event) {
            return event;
        }
    }
    return null;
}


export async function getAllEvents(): Promise<Event[]> {
  const eventsCollection = collection(db, EVENTS_COLLECTION);
  const q = query(eventsCollection, orderBy("date", "desc"));
  try {
    const eventSnapshot = await getDocs(q);
    return eventSnapshot.docs.map(doc => eventToClient({ id: doc.id, ...doc.data() }));
  } catch (error: any) {
     if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: eventsCollection.path, operation: 'list' }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error("Error fetching all events: ", error);
    throw error;
  }
}

export async function getEventsByPromoter(promoterId: string): Promise<Event[]> {
  const eventsCollection = collection(db, EVENTS_COLLECTION);
  const q = query(eventsCollection, where("promoterId", "==", promoterId), orderBy("date", "desc"));
  try {
    const eventSnapshot = await getDocs(q);
    return eventSnapshot.docs.map(doc => eventToClient({ id: doc.id, ...doc.data() }));
  } catch (error: any) {
     if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: eventsCollection.path, operation: 'list' }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error("Error fetching events by promoter: ", error);
    throw error;
  }
}

export async function updateEvent(eventId: string, eventData: Partial<Event>): Promise<void> {
  const eventDocRef = doc(db, EVENTS_COLLECTION, eventId);
  try {
    await updateDoc(eventDocRef, eventToServer(eventData));
  } catch (error: any) {
     if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: eventDocRef.path, operation: 'update', requestResourceData: eventData }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error("Error updating event: ", error);
    throw error;
  }
}

export async function deleteEvent(eventId: string): Promise<void> {
  const eventDocRef = doc(db, EVENTS_COLLECTION, eventId);
  try {
    const ticketTypes = await getTicketTypesForEvent(eventId);
    const batch = writeBatch(db);
    ticketTypes.forEach(tt => {
      batch.delete(doc(db, EVENTS_COLLECTION, eventId, TICKET_TYPES_COLLECTION, tt.id));
    });
    batch.delete(eventDocRef);
    await batch.commit();
  } catch (error: any) {
    if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: eventDocRef.path, operation: 'delete' }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error("Error deleting event: ", error);
    throw error;
  }
}

// TicketType functions 

export async function addTicketTypeToEvent(eventId: string, ticketTypeData: Omit<TicketType, 'id' | 'eventId' | 'sold'>): Promise<TicketType> {
  const ticketTypeCollectionRef = collection(db, EVENTS_COLLECTION, eventId, TICKET_TYPES_COLLECTION);
  try {
    const newTicketTypeRef = await addDoc(ticketTypeCollectionRef, {
        ...ticketTypeData,
        sold: 0, 
    });
    return { id: newTicketTypeRef.id, eventId, ...ticketTypeData, sold: 0 };
  } catch (error: any) {
    if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: ticketTypeCollectionRef.path, operation: 'create', requestResourceData: ticketTypeData }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error("Error adding ticket type to event: ", error);
    throw error;
  }
}

export async function addTicketTypesForEvent(eventId: string, ticketTypesData: Omit<TicketType, 'id' | 'eventId' | 'sold'>[]): Promise<TicketType[]> {
  const batch = writeBatch(db);
  const addedTicketTypes: TicketType[] = [];

  ticketTypesData.forEach(ttData => {
    const newTicketTypeRef = doc(collection(db, EVENTS_COLLECTION, eventId, TICKET_TYPES_COLLECTION));
    batch.set(newTicketTypeRef, {
      ...ttData,
      sold: 0,
    });
    addedTicketTypes.push({ id: newTicketTypeRef.id, eventId, ...ttData, sold: 0 });
  });

  try {
    await batch.commit();
    return addedTicketTypes;
  } catch (error) {
    console.error("Error batch adding ticket types to event: ", error);
    throw error;
  }
}


export async function getTicketTypesForEvent(eventId: string): Promise<TicketType[]> {
  const ticketTypesCollectionRef = collection(db, EVENTS_COLLECTION, eventId, TICKET_TYPES_COLLECTION);
  const q = query(ticketTypesCollectionRef, orderBy("price"));
  try {
    const ticketTypesSnapshot = await getDocs(q);
    return ticketTypesSnapshot.docs.map(doc => ({
      id: doc.id,
      eventId,
      ...doc.data()
    } as TicketType));
  } catch (error: any) {
     if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: ticketTypesCollectionRef.path, operation: 'list' }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error("Error fetching ticket types for event: ", error);
    throw error;
  }
}

export async function updateTicketType(eventId: string, ticketTypeId: string, ticketTypeData: Partial<Omit<TicketType, 'id' | 'eventId'>>): Promise<void> {
  const ticketTypeDocRef = doc(db, EVENTS_COLLECTION, eventId, TICKET_TYPES_COLLECTION, ticketTypeId);
  try {
    await updateDoc(ticketTypeDocRef, ticketTypeData);
  } catch (error: any) {
    if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: ticketTypeDocRef.path, operation: 'update', requestResourceData: ticketTypeData }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error("Error updating ticket type: ", error);
    throw error;
  }
}

export async function deleteTicketTypeFromEvent(eventId: string, ticketTypeId: string): Promise<void> {
  const ticketTypeDocRef = doc(db, EVENTS_COLLECTION, eventId, TICKET_TYPES_COLLECTION, ticketTypeId);
  try {
    const ticketTypeSnap = await getDoc(ticketTypeDocRef);

    if (ticketTypeSnap.exists()) {
      const ticketType = ticketTypeSnap.data() as TicketType;
      if (ticketType.sold > 0) {
        throw new Error(`Ticket type "${ticketType.name}" cannot be deleted because it has sales.`);
      }
      await deleteDoc(ticketTypeDocRef);
    } else {
      throw new Error("Ticket type not found for deletion.");
    }
  } catch (error: any) {
     if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: ticketTypeDocRef.path, operation: 'delete' }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error("Error deleting ticket type from event: ", error);
    throw error;
  }
}

export async function getEventsByCategory(categoryName: string): Promise<Event[]> {
  const eventsCollection = collection(db, EVENTS_COLLECTION);
  const q = query(
      eventsCollection, 
      where("category", "==", categoryName),
      where("isPublished", "==", true), 
      orderBy("date", "desc")
    );
  try {
    const eventSnapshot = await getDocs(q);
    return eventSnapshot.docs.map(doc => eventToClient({ id: doc.id, ...doc.data() }));
  } catch (error: any) {
     if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: eventsCollection.path, operation: 'list' }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error(`Error fetching events for category ${categoryName}: `, error);
    throw error;
  }
}

