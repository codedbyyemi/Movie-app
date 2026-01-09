// src/context/AuthContext.jsx - FIXED
import { createContext, useState, useEffect, useContext } from "react";

const AuthContext = createContext();

// Use a different name for the hook export if needed
const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize user from localStorage
    const initializeUser = () => {
      try {
        const savedUser = JSON.parse(localStorage.getItem("user"));
        if (savedUser) {
          setUser(savedUser);
        } else {
          // Create guest user
          const guestUser = {
            id: `guest_${Date.now()}`,
            name: "Guest",
            email: null,
            isGuest: true,
            watchlist: [],
            favorites: [],
            watchHistory: [],
            preferences: {
              genres: [],
              language: "en",
              adultContent: false
            },
            createdAt: new Date().toISOString()
          };
          localStorage.setItem("user", JSON.stringify(guestUser));
          setUser(guestUser);
        }
      } catch (error) {
        console.error("Error initializing user:", error);
      } finally {
        setLoading(false);
      }
    };

    initializeUser();
  }, []);

  const login = (userData) => {
    const userWithDefaults = {
      ...userData,
      watchlist: userData.watchlist || [],
      favorites: userData.favorites || [],
      watchHistory: userData.watchHistory || [],
      preferences: userData.preferences || {
        genres: [],
        language: "en",
        adultContent: false
      }
    };
    
    localStorage.setItem("user", JSON.stringify(userWithDefaults));
    setUser(userWithDefaults);
  };

  const logout = () => {
    // Create new guest user on logout
    const guestUser = {
      id: `guest_${Date.now()}`,
      name: "Guest",
      email: null,
      isGuest: true,
      watchlist: [],
      favorites: [],
      watchHistory: [],
      preferences: {
        genres: [],
        language: "en",
        adultContent: false
      },
      createdAt: new Date().toISOString()
    };
    
    localStorage.setItem("user", JSON.stringify(guestUser));
    setUser(guestUser);
  };

  const updateUser = (updates) => {
    const updatedUser = { ...user, ...updates };
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const addToWatchlist = (movie) => {
    if (!user) return;
    
    const updatedUser = {
      ...user,
      watchlist: [movie, ...user.watchlist.filter(m => m.id !== movie.id)]
    };
    
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const removeFromWatchlist = (movieId) => {
    if (!user) return;
    
    const updatedUser = {
      ...user,
      watchlist: user.watchlist.filter(m => m.id !== movieId)
    };
    
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const addToFavorites = (movie) => {
    if (!user) return;
    
    const updatedUser = {
      ...user,
      favorites: [movie, ...user.favorites.filter(m => m.id !== movie.id)]
    };
    
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const removeFromFavorites = (movieId) => {
    if (!user) return;
    
    const updatedUser = {
      ...user,
      favorites: user.favorites.filter(m => m.id !== movieId)
    };
    
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const value = {
    user,
    loading,
    login,
    logout,
    updateUser,
    addToWatchlist,
    removeFromWatchlist,
    addToFavorites,
    removeFromFavorites
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Export the hook with a different name
export { useAuthContext as useAuth };