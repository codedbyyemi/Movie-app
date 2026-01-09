// src/services/tmdb.js - ENHANCED VERSION
const API_KEY = "fea506aaefa523b412cb7b515c4e5659";
const BASE_URL = "https://api.themoviedb.org/3";

// Cache for API responses
const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Enhanced fetch function with caching and retry logic
const fetchWithCache = async (endpoint, options = {}) => {
  const cacheKey = `${endpoint}-${JSON.stringify(options)}`;
  const cached = cache.get(cacheKey);
  
  // Return cached data if not expired
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Accept': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    // Cache the response
    cache.set(cacheKey, {
      data,
      timestamp: Date.now()
    });

    return data;
  } catch (error) {
    console.error(`TMDB API Error (${endpoint}):`, error);
    throw error;
  }
};

// Generic API call function
export const apiCall = async (endpoint, params = {}) => {
  const queryParams = new URLSearchParams({
    api_key: API_KEY,
    language: 'en-US',
    ...params
  }).toString();

  try {
    const data = await fetchWithCache(`${endpoint}?${queryParams}`);
    return data;
  } catch (error) {
    // Fallback data for offline/demo mode
    return getFallbackData(endpoint);
  }
};

// Get trending movies
export const getTrendingMovies = async (timeWindow = 'week', page = 1) => {
  const data = await apiCall(`/trending/movie/${timeWindow}`, { page });
  return data.results || [];
};

// Get popular movies
export const getPopularMovies = async (page = 1) => {
  const data = await apiCall('/movie/popular', { page });
  return data.results || [];
};

// Get top rated movies
export const getTopRated = async (page = 1) => {
  const data = await apiCall('/movie/top_rated', { page });
  return data.results || [];
};

// Get now playing movies
export const getNowPlaying = async (page = 1) => {
  const data = await apiCall('/movie/now_playing', { page });
  return data.results || [];
};

// Get movie genres
export const getGenres = async () => {
  const data = await apiCall('/genre/movie/list');
  return data.genres || [];
};

// Get movies by genre
export const getMoviesByGenre = async (genreId, page = 1, sortBy = 'popularity.desc') => {
  const data = await apiCall('/discover/movie', {
    with_genres: genreId,
    page,
    sort_by: sortBy
  });
  return data.results || [];
};

// ADD THIS FUNCTION - Get all movies for A-Z search
export const getAllMovies = async (page = 1) => {
  try {
    const data = await apiCall('/discover/movie', {
      page,
      sort_by: 'popularity.desc',
      'vote_count.gte': 50 // Only get movies with enough votes
    });
    return data.results || [];
  } catch (error) {
    console.error("Error fetching all movies:", error);
    return [];
  }
};

// OPTIONAL: Get movies by first letter (more efficient for A-Z)
export const getMoviesByFirstLetter = async (letter, page = 1) => {
  try {
    // Get all movies
    const allMovies = await getAllMovies(page);
    
    // Filter by first letter
    const filteredMovies = allMovies.filter(movie => {
      if (!movie.title || movie.title.length === 0) return false;
      const firstLetter = movie.title.charAt(0).toUpperCase();
      return firstLetter === letter.toUpperCase();
    });
    
    return filteredMovies;
  } catch (error) {
    console.error("Error fetching movies by letter:", error);
    return [];
  }
};

// Get movie details
export const getMovieDetails = async (movieId) => {
  const data = await apiCall(`/movie/${movieId}`, {
    append_to_response: 'credits,videos,similar,recommendations'
  });
  return data;
};

// Search movies
export const searchMovies = async (query, page = 1) => {
  if (!query.trim()) return [];
  
  const data = await apiCall('/search/movie', {
    query: encodeURIComponent(query),
    page,
    include_adult: false
  });
  return data.results || [];
};

// Get movie videos (trailers)
export const getMovieVideos = async (movieId) => {
  const data = await apiCall(`/movie/${movieId}/videos`);
  return data.results || [];
};

// Get movie credits
export const getMovieCredits = async (movieId) => {
  const data = await apiCall(`/movie/${movieId}/credits`);
  return {
    cast: data.cast || [],
    crew: data.crew || []
  };
};

// Get similar movies
export const getSimilarMovies = async (movieId, page = 1) => {
  const data = await apiCall(`/movie/${movieId}/similar`, { page });
  return data.results || [];
};

// Get recommended movies
export const getRecommendations = async (movieId, page = 1) => {
  const data = await apiCall(`/movie/${movieId}/recommendations`, { page });
  return data.results || [];
};

// Discover movies with filters
export const discoverMovies = async (filters = {}, page = 1) => {
  const data = await apiCall('/discover/movie', {
    page,
    ...filters
  });
  return data.results || [];
};

// Get movie images
export const getMovieImages = async (movieId) => {
  const data = await apiCall(`/movie/${movieId}/images`);
  return {
    backdrops: data.backdrops || [],
    posters: data.posters || [],
    logos: data.logos || []
  };
};

// Get person details (actor/director)
export const getPersonDetails = async (personId) => {
  const data = await apiCall(`/person/${personId}`, {
    append_to_response: 'movie_credits,images'
  });
  return data;
};

// Clear cache (useful for development)
export const clearCache = () => {
  cache.clear();
};

// Fallback data for offline/demo mode
const getFallbackData = (endpoint) => {
  console.log('Using fallback data for:', endpoint);
  
  // Return empty structure based on endpoint
  if (endpoint.includes('/discover') || endpoint.includes('/search')) {
    return { results: [] };
  }
  if (endpoint.includes('/genre')) {
    return { genres: [] };
  }
  return {};
};