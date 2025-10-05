
import { db } from '@/lib/firebase';
import type { EventCategory } from '@/lib/types';
import { collection, getDocs, addDoc, deleteDoc, doc, setDoc, query, orderBy, getDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const CATEGORIES_COLLECTION = 'categories';

export async function getCategories(): Promise<EventCategory[]> {
  const categoriesCollection = collection(db, CATEGORIES_COLLECTION);
  const q = query(categoriesCollection, orderBy("name"));

  try {
    const categorySnapshot = await getDocs(q);
    const categoryList = categorySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as EventCategory));
    return categoryList;
  } catch (serverError: any) {
    if (serverError.code === 'permission-denied') {
      const permissionError = new FirestorePermissionError({
        path: categoriesCollection.path,
        operation: 'list',
      }, serverError);
      errorEmitter.emit('permission-error', permissionError);
    }
    // Re-throw other errors or handle them as needed
    throw serverError;
  }
}

export async function addCategory(categoryData: Omit<EventCategory, 'id'>): Promise<EventCategory> {
  const categoryId = categoryData.name.toLowerCase().replace(/\s+/g, '-') + `-${Date.now().toString().slice(-5)}`;
  const categoryRef = doc(db, CATEGORIES_COLLECTION, categoryId);

  try {
    await setDoc(categoryRef, categoryData);
    return { id: categoryId, ...categoryData };
  } catch (serverError: any) {
     if (serverError.code === 'permission-denied') {
      const permissionError = new FirestorePermissionError({
        path: categoryRef.path,
        operation: 'create',
        requestResourceData: categoryData,
      }, serverError);
      errorEmitter.emit('permission-error', permissionError);
    }
    throw serverError;
  }
}

export async function deleteCategory(categoryId: string): Promise<void> {
  const categoryDoc = doc(db, CATEGORIES_COLLECTION, categoryId);
  try {
    await deleteDoc(categoryDoc);
  } catch (serverError: any) {
     if (serverError.code === 'permission-denied') {
      const permissionError = new FirestorePermissionError({
        path: categoryDoc.path,
        operation: 'delete',
      }, serverError);
      errorEmitter.emit('permission-error', permissionError);
    }
    throw serverError;
  }
}

export async function getCategoryById(categoryId: string): Promise<EventCategory | null> {
  const categoryDocRef = doc(db, CATEGORIES_COLLECTION, categoryId);
  try {
    const categoryDoc = await getDoc(categoryDocRef);
    if (categoryDoc.exists()) {
      return { id: categoryDoc.id, ...categoryDoc.data() } as EventCategory;
    }
    return null;
  } catch (serverError: any) {
     if (serverError.code === 'permission-denied') {
      const permissionError = new FirestorePermissionError({
        path: categoryDocRef.path,
        operation: 'get',
      }, serverError);
      errorEmitter.emit('permission-error', permissionError);
    }
    throw serverError;
  }
}
