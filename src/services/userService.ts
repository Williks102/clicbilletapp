
import { db } from '@/lib/firebase';
import type { User, UserRole } from '@/lib/types';
import { doc, setDoc, getDoc, collection, getDocs, query, where } from 'firebase/firestore';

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
      id: userId,
      uid: userId,
      email,
      name,
      role,
      avatarUrl: avatarUrl || `https://picsum.photos/seed/${encodeURIComponent(email)}/100/100`,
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
      return { id: userDoc.id, ...userDoc.data() } as User;
    }
    return null;
  } catch (error) {
    console.error("Error fetching user profile: ", error);
    // Depending on how you want to handle errors, you might throw it or return null
    // throw error; 
    return null;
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
