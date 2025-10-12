
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getAuth, type Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDdE2T7y5_xWLPNg67JvL4jZk0cWtDMIy8",
  authDomain: "clicbillet-ci.firebaseapp.com",
  projectId: "clicbillet-ci",
  storageBucket: "clicbillet-ci.firebasestorage.app",
  messagingSenderId: "1061864975635",
  appId: "1:1061864975635:web:1291e76f660f820ba7fee6"
};

// Initialize Firebase
let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

const db: Firestore = getFirestore(app);
const auth: Auth = getAuth(app);


export { app, db, auth };

    