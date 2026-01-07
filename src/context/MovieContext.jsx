import React, { createContext, useContext, useState, useEffect } from 'react';
import { getMovies } from '../services/movieService';
import { getTrendingMovies } from '../services/tmdb';

const MovieContext = createContext();

export function useMovies() {
  return useContext(MovieContext);
}

export function MovieProvider({ children }) {
  const [movies, setMovies] = useState([]);
  const [trending, setTrending] = useState([]);
  const [featured, setFeatured] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        
        // Fetch movies from both sources
        const [dbMovies, trendingMovies] = await Promise.all([
          getMovies(), // Your Firebase movies
          getTrendingMovies() // TMDB trending
        ]);
        
        setMovies(dbMovies || []);
        setTrending(trendingMovies || []);
        
        // Set featured movie (first trending or first from db)
        if (trendingMovies && trendingMovies.length > 0) {
          setFeatured(trendingMovies[0]);
        } else if (dbMovies && dbMovies.length > 0) {
          setFeatured(dbMovies[0]);
        }
      } catch (error) {
        console.error("Error fetching movies:", error);
        setMovies([]);
        setTrending([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  const searchMovies = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      // Simple client-side search
      const filtered = movies.filter(movie =>
        movie.title?.toLowerCase().includes(query.toLowerCase()) ||
        movie.description?.toLowerCase().includes(query.toLowerCase()) ||
        movie.genre?.toLowerCase().includes(query.toLowerCase())
      );
      
      setSearchResults(filtered);
    } catch (error) {
      console.error("Error searching movies:", error);
      setSearchResults([]);
    }
  };

  const getMovieById = (id) => {
    return movies.find(movie => movie.id === id) || 
           trending.find(movie => movie.id === id);
  };

  const filterByCategory = (category) => {
    setSelectedCategory(category);
    if (category === 'all') {
      return movies;
    }
    return movies.filter(movie => 
      movie.genre?.toLowerCase().includes(category.toLowerCase())
    );
  };

  const addMovie = async (movieData) => {
    // This would call your movieService upload function
    console.log("Adding movie:", movieData);
    // In a real app: await uploadMovie(movieData);
    // Then refresh movies
  };

  const value = {
    movies,
    trending,
    featured,
    loading,
    searchResults,
    selectedCategory,
    searchMovies,
    getMovieById,
    filterByCategory,
    addMovie,
    setSelectedCategory,
  };

  return (
    <MovieContext.Provider value={value}>
      {children}
    </MovieContext.Provider>
  );
}

// Keep default export for backward compatibility
export default MovieContext;