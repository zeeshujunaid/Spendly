import { initializeApp, getApps, getApp } from "firebase/app";

import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
} from "firebase/auth";

import { initializeFirestore, getFirestore } from "firebase/firestore";

import AsyncStorage from "@react-native-async-storage/async-storage";

// =========================================
// FIREBASE CONFIG
// =========================================

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// =========================================
// CHECK CONFIG
// =========================================

const missingConfig = Object.entries(firebaseConfig)
  .filter(([key, value]) => !value)
  .map(([key]) => key);

if (missingConfig.length > 0) {
  console.error("Firebase configuration missing:", missingConfig);
}

// =========================================
// INITIALIZE FIREBASE APP
// =========================================

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// =========================================
// INITIALIZE FIREBASE AUTH
// =========================================

let auth;

try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
  
  console.log("Firebase Auth initialized with AsyncStorage");
} catch (error) {
  if (error.code === "auth/already-initialized") {
    auth = getAuth(app);

    console.log("Firebase Auth already initialized");
  } else {
    console.error("Firebase Auth initialization error:", error);
    throw error;
  }
}

// =========================================
// INITIALIZE FIRESTORE (long polling fix for Expo Go)
// =========================================

let firestore;

try {
  firestore = initializeFirestore(app, {
    experimentalForceLongPolling: true,
    useFetchStreams: false,
  });
} catch (error) {
  // Already initialized (e.g. after fast refresh)
  firestore = getFirestore(app);
}

export { auth, firestore };
export default app;
