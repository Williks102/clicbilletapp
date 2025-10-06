
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDdE2T7y5_xWLPNg67JvL4jZk0cWtDMIy8",
  authDomain: "clicbillet-ci.firebaseapp.com",
  projectId: "clicbillet-ci",
  storageBucket: "clicbillet-ci.firebasestorage.app",
  messagingSenderId: "1061864975635",
  appId: "1:1061864975635:web:1291e76f660f820ba7fee6"
};

// Initialize Firebase
const app: FirebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db: Firestore = getFirestore(app);

// IMPORTANT: Export 'auth' as a function call to ensure it's initialized correctly in the client context.
const auth = getAuth(app);


export { app, db, auth };

