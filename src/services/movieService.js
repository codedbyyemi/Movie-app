// src/services/movieService.js - FINAL CORRECTED VERSION
import { db } from "./firebase";
import { 
  collection, 
  addDoc, 
  getDocs, 
  deleteDoc, 
  doc, 
  query, 
  where 
} from "firebase/firestore";

// ========== MOVIE FUNCTIONS ==========
export const uploadMovie = async (movieData) => {
  try {
    const docRef = await addDoc(collection(db, "movies"), {
      ...movieData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error uploading movie:", error);
    throw error;
  }
};

export const getAdminMovies = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "movies"));
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error("Error fetching movies:", error);
    return [];
  }
};

export const deleteMovie = async (movieId) => {
  try {
    await deleteDoc(doc(db, "movies", movieId));
  } catch (error) {
    console.error("Error deleting movie:", error);
    throw error;
  }
};

export const getMovies = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "movies"));
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error("Error fetching movies:", error);
    return [];
  }
};

// ========== WATCHLIST FUNCTIONS ==========
export const addToWatchlist = async (userId, movieId, movieData) => {
  try {
    const docRef = await addDoc(collection(db, "watchlists"), {
      userId,
      movieId,
      movieData,
      addedAt: new Date().toISOString()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding to watchlist:", error);
    throw error;
  }
};

export const removeFromWatchlist = async (watchlistId) => {
  try {
    await deleteDoc(doc(db, "watchlists", watchlistId));
  } catch (error) {
    console.error("Error removing from watchlist:", error);
    throw error;
  }
};

export const getUserWatchlist = async (userId) => {
  try {
    const q = query(
      collection(db, "watchlists"),
      where("userId", "==", userId)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error("Error fetching watchlist:", error);
    return [];
  }
};

// KEEP THIS ONE - FIX FOR Watchlist.jsx IMPORT
export const getWatchlist = getUserWatchlist;

export const isInWatchlist = async (userId, movieId) => {
  try {
    const q = query(
      collection(db, "watchlists"),
      where("userId", "==", userId),
      where("movieId", "==", movieId)
    );
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (error) {
    console.error("Error checking watchlist:", error);
    return false;
  }
};

// ========== RATING FUNCTIONS ==========
export const addRating = async (userId, movieId, rating, review = "") => {
  try {
    const docRef = await addDoc(collection(db, "ratings"), {
      userId,
      movieId,
      rating,
      review,
      createdAt: new Date().toISOString()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding rating:", error);
    throw error;
  }
};

export const getMovieRatings = async (movieId) => {
  try {
    const q = query(
      collection(db, "ratings"),
      where("movieId", "==", movieId)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error("Error fetching ratings:", error);
    return [];
  }
};

export const getUserRating = async (userId, movieId) => {
  try {
    const q = query(
      collection(db, "ratings"),
      where("userId", "==", userId),
      where("movieId", "==", movieId)
    );
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data()
      };
    }
    return null;
  } catch (error) {
    console.error("Error fetching user rating:", error);
    return null;
  }
};

// ========== MOCK FUNCTIONS FOR DEVELOPMENT ==========
export const mockAddToWatchlist = async (userId, movieId, movieData) => {
  console.log("Mock: Adding to watchlist", { movieId, title: movieData?.title });
  alert(`Added "${movieData?.title}" to watchlist!`);
  return "mock-watchlist-id-" + Date.now();
};

export const mockIsInWatchlist = async (userId, movieId) => {
  console.log("Mock: Checking if movie is in watchlist", movieId);
  // Check localStorage for mock data
  const watchlist = JSON.parse(localStorage.getItem('mock-watchlist') || '[]');
  return watchlist.some(item => item.movieId === movieId);
};

export const mockGetUserWatchlist = async (userId) => {
  console.log("Mock: Getting user watchlist");
  return JSON.parse(localStorage.getItem('mock-watchlist') || '[]');
};

// ADD THIS MOCK FUNCTION
export const mockGetWatchlist = mockGetUserWatchlist;

export const mockAddRating = async (userId, movieId, rating, review = "") => {
  console.log("Mock: Adding rating", { movieId, rating });
  alert(`Rated ${rating} stars!`);
  return "mock-rating-id-" + Date.now();
};

export const mockGetUserRating = async (userId, movieId) => {
  console.log("Mock: Getting user rating", movieId);
  return null;
};

// ========== USER PROFILE FUNCTIONS ==========
export const updateUserProfile = async (userId, profileData) => {
  try {
    await addDoc(collection(db, "users"), {
      userId,
      ...profileData,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    throw error;
  }
};

export const getUserProfile = async (userId) => {
  try {
    const q = query(
      collection(db, "users"),
      where("userId", "==", userId)
    );
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return {
        id: doc.id,
        ...doc.data()
      };
    }
    return null;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return null;
  }
};

// NO DUPLICATE EXPORTS HERE - THE FILE ENDS HERE