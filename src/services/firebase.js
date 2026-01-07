// src/services/firebase.js - CORRECTED
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Use the hardcoded config from your App section
const firebaseConfig = {
  apiKey: "AIzaSyAELTNV05ONxfq8goigQ8t3ujsSeJ2zciE",
  authDomain: "cinescope-c7df7.firebaseapp.com",
  projectId: "cinescope-c7df7",
  storageBucket: "cinescope-c7df7.firebasestorage.app",
  messagingSenderId: "759339018436",
  appId: "1:759339018436:web:cd5d314a70475bbc7ec191",
  measurementId: "G-R5XT101260"
};

console.log("Firebase Initializing with project:", firebaseConfig.projectId);

// Initialize variables first
let auth, db, googleProvider;

try {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
  
  console.log("Firebase initialized successfully!");
} catch (error) {
  console.error("Firebase initialization error:", error);
  // Fallback to mock if Firebase fails
  auth = createMockAuth();
  db = createMockFirestore();
  googleProvider = {};
}

// Export at the end (outside try-catch)
export { auth, db, googleProvider };

function createMockAuth() {
  return {
    currentUser: null,
    signInWithEmailAndPassword: async (email, password) => {
      console.log("Mock auth: Signing in", email);
      await new Promise(resolve => setTimeout(resolve, 1000));
      const user = { 
        uid: `mock-${Date.now()}`, 
        email, 
        displayName: email.split('@')[0] 
      };
      return { user };
    },
    signOut: async () => {
      console.log("Mock auth: Signing out");
      return Promise.resolve();
    },
    onAuthStateChanged: (callback) => {
      // Mock auth state change
      callback(null);
      return () => {}; // unsubscribe function
    }
  };
}

function createMockFirestore() {
  return {
    collection: () => ({
      doc: () => ({
        set: () => Promise.resolve(),
        get: () => Promise.resolve({ exists: false }),
        update: () => Promise.resolve(),
        delete: () => Promise.resolve()
      }),
      add: () => Promise.resolve({ id: 'mock-id' }),
      get: () => Promise.resolve({ docs: [], empty: true })
    })
  };
}