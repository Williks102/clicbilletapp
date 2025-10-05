
import { db } from '@/lib/firebase';
import type { Order, TicketType } from '@/lib/types';
import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  query, 
  where,
  runTransaction,
  Timestamp,
  orderBy
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const ORDERS_COLLECTION = 'orders';
const EVENTS_COLLECTION = 'events'; 
const TICKET_TYPES_COLLECTION = 'ticketTypes';

const orderToClient = (orderData: any): Order => {
  return {
    ...orderData,
    orderDate: orderData.orderDate instanceof Timestamp ? orderData.orderDate.toDate().toISOString() : orderData.orderDate,
  } as Order;
};

const orderToServer = (orderData: Omit<Order, 'id'>): any => {
  const data = { ...orderData };
  if (data.orderDate && typeof data.orderDate === 'string') {
    data.orderDate = Timestamp.fromDate(new Date(data.orderDate));
  } else if (data.orderDate && data.orderDate instanceof Date) {
     data.orderDate = Timestamp.fromDate(data.orderDate);
  }
  return data;
};


export async function addOrder(orderData: Omit<Order, 'id'>): Promise<Order> {
  const orderCollectionRef = collection(db, ORDERS_COLLECTION);
  try {
    const orderRef = await addDoc(orderCollectionRef, orderToServer(orderData));
    return { id: orderRef.id, ...orderData };
  } catch (error: any) {
    if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: orderCollectionRef.path, operation: 'create', requestResourceData: orderData }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error("Error adding order: ", error);
    throw error;
  }
}

export async function getOrderById(orderId: string): Promise<Order | null> {
  const orderDocRef = doc(db, ORDERS_COLLECTION, orderId);
  try {
    const orderDoc = await getDoc(orderDocRef);
    if (orderDoc.exists()) {
      return orderToClient({ id: orderDoc.id, ...orderDoc.data() });
    }
    return null;
  } catch (error: any) {
    if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: orderDocRef.path, operation: 'get' }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error("Error fetching order by ID: ", error);
    throw error;
  }
}

export async function getOrdersByBuyerId(buyerId: string): Promise<Order[]> {
  const ordersCollection = collection(db, ORDERS_COLLECTION);
  const q = query(ordersCollection, where("buyerId", "==", buyerId), orderBy("orderDate", "desc"));
  try {
    const orderSnapshot = await getDocs(q);
    return orderSnapshot.docs.map(doc => orderToClient({ id: doc.id, ...doc.data() }));
  } catch (error: any) {
     if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: ordersCollection.path, operation: 'list' }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error("Error fetching orders by buyer ID: ", error);
    throw error;
  }
}

export async function updateTicketSoldCount(eventId: string, ticketTypeId: string, quantitySold: number): Promise<void> {
  const ticketTypeRef = doc(db, EVENTS_COLLECTION, eventId, TICKET_TYPES_COLLECTION, ticketTypeId);

  try {
    await runTransaction(db, async (transaction) => {
      const ticketTypeSnap = await transaction.get(ticketTypeRef);
      if (!ticketTypeSnap.exists()) {
        throw new Error(`Ticket type ${ticketTypeId} does not exist for event ${eventId}.`);
      }
      const currentSold = ticketTypeSnap.data().sold || 0;
      const totalQuantity = ticketTypeSnap.data().quantity;
      const newSold = currentSold + quantitySold;
      
      if (newSold > totalQuantity) {
         throw new Error(`Cannot sell ${quantitySold} tickets. Only ${totalQuantity - currentSold} of ${totalQuantity} available for ticket type ${ticketTypeSnap.data().name}.`);
      }

      transaction.update(ticketTypeRef, { sold: newSold });
    });
  } catch (error) {
    console.error(`Error updating sold count for ticket type ${ticketTypeId}:`, error);
    throw error;
  }
}

export async function getAllOrders(): Promise<Order[]> {
  const ordersCollection = collection(db, ORDERS_COLlection);
  const q = query(ordersCollection, orderBy("orderDate", "desc"));
  try {
    const orderSnapshot = await getDocs(q);
    return orderSnapshot.docs.map(doc => orderToClient({ id: doc.id, ...doc.data() }));
  } catch (error: any) {
    if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: ordersCollection.path, operation: 'list' }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error("Error fetching all orders: ", error);
    throw error;
  }
}

export async function getOrdersByEventId(eventId: string): Promise<Order[]> {
  const ordersCollection = collection(db, ORDERS_COLLECTION);
  const q = query(ordersCollection, where("eventId", "==", eventId), orderBy("orderDate", "desc"));
  try {
    const orderSnapshot = await getDocs(q);
    return orderSnapshot.docs.map(doc => orderToClient({ id: doc.id, ...doc.data() }));
  } catch (error: any) {
     if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: ordersCollection.path, operation: 'list' }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error(`Error fetching orders for event ID ${eventId}: `, error);
    throw error;
  }
}
