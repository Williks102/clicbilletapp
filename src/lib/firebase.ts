
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getAuth, type Auth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDRuH0Yaj5hQHoeBYzJ2AqSLf0cZ351Z9g",
  authDomain: "clicbillet.firebaseapp.com",
  projectId: "clicbillet",
  storageBucket: "clicbillet.firebasestorage.app",
  messagingSenderId: "963065240188",
  appId: "1:963065240188:web:3dd6030a6e58b76496c7f9"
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
