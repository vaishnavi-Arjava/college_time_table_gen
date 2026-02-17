import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration
// IMPORTANT: Replace these with your actual Firebase project credentials
const firebaseConfig = {
  apiKey: "AIzaSyDSqrT08oJJae8cny1yZdB3JDdO-R8uGo4",
  authDomain: "schedule-generator-383b9.firebaseapp.com",
  projectId: "schedule-generator-383b9",
  storageBucket: "schedule-generator-383b9.firebasestorage.app",
  messagingSenderId: "578868659442",
  appId: "1:578868659442:web:eb651a082247e3e41ffc6b",
  measurementId: "G-PRQDWJ38F9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

export default app;
