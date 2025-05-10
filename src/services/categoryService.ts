
import { db } from '@/lib/firebase';
import type { EventCategory } from '@/lib/types';
import { collection, getDocs, addDoc, deleteDoc, doc, setDoc, query, orderBy } from 'firebase/firestore';

const CATEGORIES_COLLECTION = 'categories';

export async function getCategories(): Promise<EventCategory[]> {
  try {
    const categoriesCollection = collection(db, CATEGORIES_COLLECTION);
    const q = query(categoriesCollection, orderBy("name")); // Optional: order by name
    const categorySnapshot = await getDocs(q);
    const categoryList = categorySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as EventCategory));
    return categoryList;
  } catch (error) {
    console.error("Error fetching categories: ", error);
    // Depending on how you want to handle errors, you might throw it or return an empty array
    throw error; 
    // return []; 
  }
}

export async function addCategory(categoryData: Omit<EventCategory, 'id'>): Promise<EventCategory> {
  try {
    // Create a slug-like ID from the name for consistency if desired, or let Firestore auto-generate
    const categoryId = categoryData.name.toLowerCase().replace(/\s+/g, '-') + `-${Date.now()}`;
    const categoryRef = doc(db, CATEGORIES_COLLECTION, categoryId);
    await setDoc(categoryRef, categoryData);
    return { id: categoryId, ...categoryData };
  } catch (error) {
    console.error("Error adding category: ", error);
    throw error;
  }
}

export async function deleteCategory(categoryId: string): Promise<void> {
  try {
    const categoryDoc = doc(db, CATEGORIES_COLLECTION, categoryId);
    await deleteDoc(categoryDoc);
  } catch (error) {
    console.error("Error deleting category: ", error);
    throw error;
  }
}
