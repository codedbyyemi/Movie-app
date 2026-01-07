// src/services/tmdb.js - UPDATED WITH getMoviesByGenre
const API_KEY = "fea506aaefa523b412cb7b515c4e5659";
const BASE_URL = "https://api.themoviedb.org/3";

// Helper function for API calls
const fetchFromAPI = async (endpoint) => {
  try {
    const response = await fetch(`${BASE_URL}${endpoint}api_key=${API_KEY}`);
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error("Error fetching from TMDB:", error);
    return [];
  }
};

// Get trending movies
export const getTrendingMovies = async () => {
  return fetchFromAPI("/trending/movie/week?");
};

// Get popular movies
export const getPopularMovies = async () => {
  return fetchFromAPI("/movie/popular?");
};

// Get top rated movies
export const getTopRated = async () => {
  return fetchFromAPI("/movie/top_rated?");
};

// Get now playing movies
export const getNowPlaying = async () => {
  return fetchFromAPI("/movie/now_playing?");
};

// Get movie genres
export const getGenres = async () => {
  try {
    const response = await fetch(`${BASE_URL}/genre/movie/list?api_key=${API_KEY}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch genres: ${response.status}`);
    }
    const data = await response.json();
    return data.genres || [];
  } catch (error) {
    console.error("Error fetching genres:", error);
    return [];
  }
};

// ADD THIS FUNCTION - Get movies by specific genre
export const getMoviesByGenre = async (genreId, page = 1) => {
  try {
    const response = await fetch(
      `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=${genreId}&page=${page}&sort_by=popularity.desc`
    );
    if (!response.ok) {
      throw new Error(`Failed to fetch movies by genre: ${response.status}`);
    }
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error("Error fetching movies by genre:", error);
    return [];
  }
};

// Get movie details
export const getMovieDetails = async (movieId) => {
  try {
    const response = await fetch(`${BASE_URL}/movie/${movieId}?api_key=${API_KEY}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch movie details: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching movie details:", error);
    return null;
  }
};

// Get movie videos (trailers)
export const getMovieVideos = async (movieId) => {
  try {
    const response = await fetch(`${BASE_URL}/movie/${movieId}/videos?api_key=${API_KEY}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch videos: ${response.status}`);
    }
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error("Error fetching movie videos:", error);
    return [];
  }
};

// Search movies
export const searchMovies = async (query) => {
  try {
    const response = await fetch(
      `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}&include_adult=false`
    );
    if (!response.ok) {
      throw new Error(`Search failed: ${response.status}`);
    }
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error("Error searching movies:", error);
    return [];
  }
};

// Get movie credits
export const getMovieCredits = async (movieId) => {
  try {
    const response = await fetch(`${BASE_URL}/movie/${movieId}/credits?api_key=${API_KEY}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch credits: ${response.status}`);
    }
    const data = await response.json();
    return data.cast || [];
  } catch (error) {
    console.error("Error fetching movie credits:", error);
    return [];
  }
};

// Get similar movies
export const getSimilarMovies = async (movieId) => {
  try {
    const response = await fetch(`${BASE_URL}/movie/${movieId}/similar?api_key=${API_KEY}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch similar movies: ${response.status}`);
    }
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error("Error fetching similar movies:", error);
    return [];
  }
};

// Optional: Get movies by multiple filters
export const discoverMovies = async (filters = {}) => {
  try {
    let queryString = `api_key=${API_KEY}`;
    
    // Add filters to query string
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        queryString += `&${key}=${value}`;
      }
    });
    
    const response = await fetch(`${BASE_URL}/discover/movie?${queryString}`);
    if (!response.ok) {
      throw new Error(`Discover request failed: ${response.status}`);
    }
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error("Error discovering movies:", error);
    return [];
  }
};