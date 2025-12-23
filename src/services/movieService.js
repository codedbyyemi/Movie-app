import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  deleteDoc, 
  updateDoc,
  query, 
  where,
  orderBy,
  arrayUnion,
} from 'firebase/firestore';
import { db } from './firebase';

const moviesCollection = collection(db, 'movies');
const watchlistsCollection = collection(db, 'watchlists');
const ratingsCollection = collection(db, 'ratings');

export const movieService = {
  // Upload movie (admin only)
  async uploadMovie(movieData) {
    try {
      const docRef = await addDoc(moviesCollection, {
        ...movieData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'active'
      });
      return docRef.id;
    } catch (error) {
      console.error('Error uploading movie:', error);
      throw error;
    }
  },

  // Get all movies
  async getMovies(filters = {}) {
    try {
      let q = query(moviesCollection, orderBy('createdAt', 'desc'));
      
      if (filters.genre) {
        q = query(q, where('genre', 'array-contains', filters.genre));
      }
      
      if (filters.year) {
        q = query(q, where('year', '==', parseInt(filters.year)));
      }
      
      if (filters.rating) {
        q = query(q, where('rating', '>=', parseFloat(filters.rating)));
      }
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error getting movies:', error);
      throw error;
    }
  },

  // Get movie by ID
  async getMovieById(movieId) {
    try {
      const q = query(moviesCollection, where('__name__', '==', movieId));
      const snapshot = await getDocs(q);
      if (snapshot.empty) return null;
      return {
        id: snapshot.docs[0].id,
        ...snapshot.docs[0].data()
      };
    } catch (error) {
      console.error('Error getting movie:', error);
      throw error;
    }
  },

  // Get admin movies
  async getAdminMovies(userId) {
    try {
      const q = query(moviesCollection, where('uploadedBy', '==', userId));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error getting admin movies:', error);
      throw error;
    }
  },

  // Delete movie
  async deleteMovie(movieId) {
    try {
      await deleteDoc(doc(db, 'movies', movieId));
    } catch (error) {
      console.error('Error deleting movie:', error);
      throw error;
    }
  },

  // Watchlist operations
  async addToWatchlist(userId, movie) {
    try {
      const q = query(watchlistsCollection, where('userId', '==', userId));
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) {
        await addDoc(watchlistsCollection, {
          userId,
          movies: [movie],
          updatedAt: new Date().toISOString()
        });
      } else {
        const watchlistDoc = snapshot.docs[0];
        await updateDoc(doc(db, 'watchlists', watchlistDoc.id), {
          movies: arrayUnion(movie),
          updatedAt: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Error adding to watchlist:', error);
      throw error;
    }
  },

  async removeFromWatchlist(userId, movieId) {
    try {
      const q = query(watchlistsCollection, where('userId', '==', userId));
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        const watchlistDoc = snapshot.docs[0];
        const watchlistData = watchlistDoc.data();
        const updatedMovies = watchlistData.movies.filter(m => m.id !== movieId);
        
        await updateDoc(doc(db, 'watchlists', watchlistDoc.id), {
          movies: updatedMovies,
          updatedAt: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Error removing from watchlist:', error);
      throw error;
    }
  },

  async getWatchlist(userId) {
    try {
      const q = query(watchlistsCollection, where('userId', '==', userId));
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) return [];
      return snapshot.docs[0].data().movies || [];
    } catch (error) {
      console.error('Error getting watchlist:', error);
      throw error;
    }
  },

  // Rating operations
  async addRating(userId, movieId, rating) {
    try {
      await addDoc(ratingsCollection, {
        userId,
        movieId,
        rating,
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error adding rating:', error);
      throw error;
    }
  },

  async getUserRating(userId, movieId) {
    try {
      const q = query(
        ratingsCollection, 
        where('userId', '==', userId),
        where('movieId', '==', movieId)
      );
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) return null;
      return snapshot.docs[0].data().rating;
    } catch (error) {
      console.error('Error getting user rating:', error);
      throw error;
    }
  },

  // Increment view count
  async incrementViewCount(movieId) {
    try {
      const movieRef = doc(db, 'movies', movieId);
      await updateDoc(movieRef, {
        views: increment(1),
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error incrementing view count:', error);
      throw error;
    }
  }
};

// Export individual functions
export const uploadMovie = (movieData) => movieService.uploadMovie(movieData);
export const getMovies = (filters) => movieService.getMovies(filters);
export const getMovieById = (movieId) => movieService.getMovieById(movieId);
export const getAdminMovies = (userId) => movieService.getAdminMovies(userId);
export const deleteMovie = (movieId) => movieService.deleteMovie(movieId);
export const addToWatchlist = (userId, movie) => movieService.addToWatchlist(userId, movie);
export const removeFromWatchlist = (userId, movieId) => movieService.removeFromWatchlist(userId, movieId);
export const getWatchlist = (userId) => movieService.getWatchlist(userId);
export const addRating = (userId, movieId, rating) => movieService.addRating(userId, movieId, rating);
export const getUserRating = (userId, movieId) => movieService.getUserRating(userId, movieId);
export const incrementViewCount = (movieId) => movieService.incrementViewCount(movieId);

// Get video URL (fallback to dummy data if no Firebase video)
export const getVideoUrl = (movieId) => {
  // In production, this would fetch from Firebase Storage
  // For demo, using sample videos
  const sampleVideos = [
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4'
  ];
  
  // Use movieId to determine which sample video to use
  const index = parseInt(movieId) % sampleVideos.length;
  return sampleVideos[index];
};