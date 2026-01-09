// firebase/firebase.js
import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence, browserLocalPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getFunctions } from "firebase/functions";
import { Platform } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  // TODO: Replace with your HVAC Pro X Firebase project credentials
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "your-hvac-pro-x-project.firebaseapp.com",
  projectId: "your-hvac-pro-x-project",
  storageBucket: "your-hvac-pro-x-project.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID"
};

const app = initializeApp(firebaseConfig);

// Platform-specific auth initialization
let auth;
if (Platform.OS === 'web') {
  auth = initializeAuth(app, {
    persistence: browserLocalPersistence
  });
} else {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
}

const db = getFirestore(app);
const storage = getStorage(app);
const functions = getFunctions(app);

console.log('🔥 Firebase initialized for', Platform.OS);

export { auth, db, storage, functions };
export default app;