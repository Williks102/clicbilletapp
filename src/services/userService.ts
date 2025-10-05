
import { db } from '@/lib/firebase';
import type { User, UserRole } from '@/lib/types';
import { doc, setDoc, getDoc, collection, getDocs, query, where, updateDoc, orderBy } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const USERS_COLLECTION = 'users';

export async function createUserProfile(
  userId: string,
  email: string,
  name: string,
  role: UserRole,
  avatarUrl?: string
): Promise<User> {
  const userRef = doc(db, USERS_COLLECTION, userId);
  try {
    const userData: User = {
      id: userId,
      uid: userId, 
      email,
      name,
      role,
      avatarUrl: avatarUrl || `https://picsum.photos/seed/${encodeURIComponent(email)}/100/100`,
    };
    await setDoc(userRef, userData);
    return userData;
  } catch (error: any) {
    if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: userRef.path, operation: 'create', requestResourceData: {email, name, role, avatarUrl} }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error("Error creating user profile: ", error);
    throw error;
  }
}

export async function getUserProfile(userId: string): Promise<User | null> {
  const userDocRef = doc(db, USERS_COLLECTION, userId);
  try {
    const userDoc = await getDoc(userDocRef);
    if (userDoc.exists()) {
      return { id: userDoc.id, ...userDoc.data() } as User;
    }
    console.warn(`User profile not found for UID: ${userId}`);
    return null;
  } catch (error: any) {
    if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: userDocRef.path, operation: 'get' }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error("Error fetching user profile: ", error);
    return null;
  }
}

export async function updateUserProfile(userId: string, userData: Partial<User>): Promise<void> {
  const userDocRef = doc(db, USERS_COLLECTION, userId);
  try {
    const { role, email, id, uid, ...updatableData } = userData; 
    await updateDoc(userDocRef, updatableData);
  } catch (error: any) {
    if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: userDocRef.path, operation: 'update', requestResourceData: userData }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error("Error updating user profile: ", error);
    throw error;
  }
}

export async function getAllUsers(): Promise<User[]> {
    const usersCollectionRef = collection(db, USERS_COLLECTION);
    const q = query(usersCollectionRef, orderBy("name"));
    try {
        const userSnapshot = await getDocs(q);
        const userList = userSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as User));
        return userList;
    } catch (error: any) {
        if (error.code === 'permission-denied') {
            const permissionError = new FirestorePermissionError({ path: usersCollectionRef.path, operation: 'list' }, error);
            errorEmitter.emit('permission-error', permissionError);
        }
        console.error("Error fetching all users: ", error);
        throw error;
    }
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const usersCollectionRef = collection(db, USERS_COLLECTION);
  const q = query(usersCollectionRef, where("email", "==", email));
  try {
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const userDoc = querySnapshot.docs[0];
      return { id: userDoc.id, ...userDoc.data() } as User;
    }
    return null;
  } catch (error: any) {
    if (error.code === 'permission-denied') {
        const permissionError = new FirestorePermissionError({ path: usersCollectionRef.path, operation: 'list' }, error);
        errorEmitter.emit('permission-error', permissionError);
    }
    console.error(`Error fetching user by email ${email}: `, error);
    throw error;
  }
}
