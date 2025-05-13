
import { db } from '@/lib/firebase';
import type { User, UserRole } from '@/lib/types';
import { doc, setDoc, getDoc, collection, getDocs, query, where, updateDoc, orderBy } from 'firebase/firestore';

const USERS_COLLECTION = 'users';

export async function createUserProfile(
  userId: string,
  email: string,
  name: string,
  role: UserRole,
  avatarUrl?: string
): Promise<User> {
  try {
    const userRef = doc(db, USERS_COLLECTION, userId);
    const userData: User = {
      id: userId, // Firestore document ID will be the Firebase UID
      uid: userId, // Store uid explicitly as well if needed for queries/consistency
      email,
      name,
      role,
      avatarUrl: avatarUrl || `https://picsum.photos/seed/${encodeURIComponent(email)}/100/100`, // Default avatar
    };
    await setDoc(userRef, userData);
    return userData;
  } catch (error) {
    console.error("Error creating user profile: ", error);
    throw error;
  }
}

export async function getUserProfile(userId: string): Promise<User | null> {
  try {
    const userDocRef = doc(db, USERS_COLLECTION, userId);
    const userDoc = await getDoc(userDocRef);
    if (userDoc.exists()) {
      // Ensure the id field is populated from the document id
      return { id: userDoc.id, ...userDoc.data() } as User;
    }
    console.warn(`User profile not found for UID: ${userId}`);
    return null;
  } catch (error) {
    console.error("Error fetching user profile: ", error);
    // Depending on how you want to handle errors, you might throw it or return null
    // throw error; 
    return null;
  }
}

export async function updateUserProfile(userId: string, userData: Partial<User>): Promise<void> {
  try {
    const userDocRef = doc(db, USERS_COLLECTION, userId);
    // Ensure sensitive fields like 'role' or 'email' (if managed by Firebase Auth) aren't directly updated here
    // unless intended and secured. For example, role changes should be handled by an admin.
    const { role, email, id, uid, ...updatableData } = userData; // Exclude role, email, id, uid
    await updateDoc(userDocRef, updatableData);
  } catch (error) {
    console.error("Error updating user profile: ", error);
    throw error;
  }
}


// Example function to get all users (useful for admin)
export async function getAllUsers(): Promise<User[]> {
    try {
        const usersCollectionRef = collection(db, USERS_COLLECTION);
        const q = query(usersCollectionRef, orderBy("name")); // Optional: order by name
        const userSnapshot = await getDocs(q);
        const userList = userSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        } as User));
        return userList;
    } catch (error) {
        console.error("Error fetching all users: ", error);
        throw error;
    }
}

export async function getUserByEmail(email: string): Promise<User | null> {
  try {
    const usersCollectionRef = collection(db, USERS_COLLECTION);
    const q = query(usersCollectionRef, where("email", "==", email));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const userDoc = querySnapshot.docs[0];
      return { id: userDoc.id, ...userDoc.data() } as User;
    }
    return null;
  } catch (error) {
    console.error(`Error fetching user by email ${email}: `, error);
    throw error;
  }
}
