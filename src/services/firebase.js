// src/services/firebase.js
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider,
  GithubAuthProvider,
  FacebookAuthProvider,
  TwitterAuthProvider 
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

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

let app, auth, db, googleProvider, githubProvider, facebookProvider, twitterProvider;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  
  // Initialize all OAuth providers
  googleProvider = new GoogleAuthProvider();
  googleProvider.addScope('email');
  googleProvider.addScope('profile');
  
  githubProvider = new GithubAuthProvider();
  githubProvider.addScope('user:email');
  
  facebookProvider = new FacebookAuthProvider();
  facebookProvider.addScope('email');
  facebookProvider.addScope('public_profile');
  
  twitterProvider = new TwitterAuthProvider();
  
  console.log("Firebase initialized successfully with all OAuth providers!");
} catch (error) {
  console.error("Firebase initialization error:", error);
  // Provide mock implementations
  auth = {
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
      callback(null);
      return () => {};
    }
  };
  db = null;
  
  // Mock providers
  googleProvider = new GoogleAuthProvider();
  githubProvider = new GithubAuthProvider();
  facebookProvider = new FacebookAuthProvider();
  twitterProvider = new TwitterAuthProvider();
}

export { 
  auth, 
  db, 
  googleProvider, 
  githubProvider, 
  facebookProvider, 
  twitterProvider 
};