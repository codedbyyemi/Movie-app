// src/services/tmdb.js - UPDATED VERSION WITH FIREBASE INTEGRATION
import { getMovies } from "./movieService";
const API_KEY = "fea506aaefa523b412cb7b515c4e5659";
const BASE_URL = "https://api.themoviedb.org/3";

// Cache for API responses
const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Enhanced fetch function with caching and retry logic
const fetchWithCache = async (endpoint, options = {}) => {
  const cacheKey = `${endpoint}-${JSON.stringify(options)}`;
  const cached = cache.get(cacheKey);
  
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
    cache.set(cacheKey, { data, timestamp: Date.now() });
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
    return getFallbackData(endpoint);
  }
};

// NEW FUNCTION: Get movie stream from Firebase or TMDB
export const getMovieStream = async (movieId, movieDetails = null) => {
  try {
    console.log("Getting movie stream for ID:", movieId);
    
    // FIRST: Check if movie exists in our Firebase database (uploaded movies)
    try {
      const uploadedMovies = await getMovies();
      console.log("Uploaded movies found:", uploadedMovies.length);
      
      const uploadedMovie = uploadedMovies.find(movie => {
        // Try to match by TMDB ID or title
        return movie.tmdbId === movieId || 
               movie.id === movieId || 
               (movieDetails && movie.title === movieDetails.title);
      });
      
      if (uploadedMovie && uploadedMovie.videoUrl) {
        console.log("Found uploaded movie:", uploadedMovie.title);
        return {
          title: uploadedMovie.title,
          url: uploadedMovie.videoUrl,
          duration: uploadedMovie.duration || 120,
          quality: uploadedMovie.quality || ["HD"],
          subtitles: uploadedMovie.subtitles || [],
          available: true,
          type: "uploaded_movie",
          posterUrl: uploadedMovie.posterUrl || null,
          description: uploadedMovie.description || "",
          year: uploadedMovie.year || new Date().getFullYear(),
          genre: uploadedMovie.genre || "Movie"
        };
      }
    } catch (firebaseError) {
      console.log("Firebase not available, using TMDB:", firebaseError);
    }
    
    // SECOND: If not in Firebase, use TMDB with sample videos
    if (movieDetails) {
      return {
        title: movieDetails.title,
        url: getSampleVideoByGenre(movieDetails.genres?.[0]?.id),
        duration: movieDetails.runtime || 120,
        quality: ["HD"],
        subtitles: [
          { lang: "en", label: "English", src: "https://gist.githubusercontent.com/samdutton/ca37f3adaf4e23679957b8083e061177/raw/e19399fbccbc069a2af4266e5120ae6bad62699a/sample.vtt" }
        ],
        available: true,
        type: "sample_movie",
        posterUrl: `https://image.tmdb.org/t/p/w500${movieDetails.poster_path}`,
        description: movieDetails.overview || "",
        year: movieDetails.release_date?.split('-')[0] || new Date().getFullYear(),
        genre: movieDetails.genres?.[0]?.name || "Movie"
      };
    }
    
    // THIRD: Fallback to default sample
    return {
      title: "Movie",
      url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      duration: 120,
      quality: ["HD"],
      subtitles: [
        { lang: "en", label: "English", src: "https://gist.githubusercontent.com/samdutton/ca37f3adaf4e23679957b8083e061177/raw/e19399fbccbc069a2af4266e5120ae6bad62699a/sample.vtt" }
      ],
      available: true,
      type: "sample_movie",
      posterUrl: null,
      description: "",
      year: new Date().getFullYear(),
      genre: "Movie"
    };
    
  } catch (error) {
    console.error("Error getting movie stream:", error);
    return getDefaultStream();
  }
};

// Helper function to get sample video by genre
const getSampleVideoByGenre = (genreId) => {
  const genreVideos = {
    28: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4", // Action
    35: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",    // Comedy
    18: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4", // Drama
    878: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",  // Sci-Fi
    16: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",   // Animation
    27: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4", // Horror
    12: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4", // Adventure
    10749: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4", // Romance
  };
  
  return genreVideos[genreId] || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
};

const getDefaultStream = () => ({
  title: "Movie",
  url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  duration: 120,
  quality: ["HD"],
  subtitles: [
    { lang: "en", label: "English", src: "https://gist.githubusercontent.com/samdutton/ca37f3adaf4e23679957b8083e061177/raw/e19399fbccbc069a2af4266e5120ae6bad62699a/sample.vtt" }
  ],
  available: true,
  type: "sample_movie"
});

// NEW FUNCTION: Get movies from Firebase (uploaded by admin)
export const getFirebaseMovies = async () => {
  try {
    const movies = await getMovies();
    return movies.map(movie => ({
      id: movie.id,
      title: movie.title,
      poster_path: movie.posterUrl || `https://via.placeholder.com/300x450/333/666?text=${encodeURIComponent(movie.title)}`,
      backdrop_path: movie.backdropUrl || `https://via.placeholder.com/1280x720/333/666?text=${encodeURIComponent(movie.title)}`,
      overview: movie.description || "No description available",
      release_date: movie.year ? `${movie.year}-01-01` : "2023-01-01",
      vote_average: movie.rating || 7.5,
      vote_count: 100,
      genre_ids: movie.genre ? [getGenreId(movie.genre)] : [28],
      isUploaded: true,
      videoUrl: movie.videoUrl,
      duration: movie.duration
    }));
  } catch (error) {
    console.error("Error fetching Firebase movies:", error);
    return [];
  }
};

// Helper function to convert genre name to TMDB ID
const getGenreId = (genreName) => {
  const genreMap = {
    "Action": 28,
    "Comedy": 35,
    "Drama": 18,
    "Sci-Fi": 878,
    "Animation": 16,
    "Horror": 27,
    "Adventure": 12,
    "Romance": 10749,
    "Thriller": 53,
    "Fantasy": 14,
    "Mystery": 9648,
    "Crime": 80
  };
  return genreMap[genreName] || 28;
};

// NEW FUNCTION: Get all movies (TMDB + Firebase)
export const getAllMoviesMixed = async (page = 1) => {
  try {
    // Get TMDB movies
    const tmdbMovies = await getAllMovies(page);
    
    // Get Firebase movies (only once, not paginated)
    const firebaseMovies = page === 1 ? await getFirebaseMovies() : [];
    
    // Combine both
    const allMovies = [...firebaseMovies, ...tmdbMovies];
    
    return allMovies;
  } catch (error) {
    console.error("Error fetching mixed movies:", error);
    return [];
  }
};

// NEW FUNCTION: Search across TMDB and Firebase
export const searchAllMovies = async (query, page = 1) => {
  try {
    const tmdbResults = await searchMovies(query, page);
    const firebaseMovies = await getFirebaseMovies();
    
    // Filter Firebase movies by query
    const firebaseResults = firebaseMovies.filter(movie => 
      movie.title.toLowerCase().includes(query.toLowerCase())
    );
    
    return [...firebaseResults, ...tmdbResults];
  } catch (error) {
    console.error("Error searching all movies:", error);
    return [];
  }
};

// NEW FUNCTION: Get movie details with Firebase check
export const getMovieDetailsEnhanced = async (movieId) => {
  try {
    // First check Firebase
    const uploadedMovies = await getMovies();
    const uploadedMovie = uploadedMovies.find(m => m.id === movieId || m.tmdbId === movieId);
    
    if (uploadedMovie) {
      console.log("Found uploaded movie in Firebase:", uploadedMovie.title);
      return {
        id: uploadedMovie.id,
        title: uploadedMovie.title,
        poster_path: uploadedMovie.posterUrl || `https://via.placeholder.com/500x750/333/666?text=${encodeURIComponent(uploadedMovie.title)}`,
        backdrop_path: uploadedMovie.backdropUrl || `https://via.placeholder.com/1280x720/333/666?text=${encodeURIComponent(uploadedMovie.title)}`,
        overview: uploadedMovie.description || "No description available",
        release_date: uploadedMovie.year ? `${uploadedMovie.year}-01-01` : "2023-01-01",
        runtime: uploadedMovie.duration || 120,
        vote_average: uploadedMovie.rating || 7.5,
        vote_count: 100,
        genres: uploadedMovie.genre ? [{ id: getGenreId(uploadedMovie.genre), name: uploadedMovie.genre }] : [{ id: 28, name: "Action" }],
        isUploaded: true,
        videoUrl: uploadedMovie.videoUrl,
        quality: uploadedMovie.quality || ["HD"],
        subtitles: uploadedMovie.subtitles || []
      };
    }
    
    // If not in Firebase, get from TMDB
    return await getMovieDetails(movieId);
  } catch (error) {
    console.error("Error getting enhanced movie details:", error);
    return null;
  }
};

// Existing TMDB functions (keep these)
export const getTrendingMovies = async (timeWindow = 'week', page = 1) => {
  const data = await apiCall(`/trending/movie/${timeWindow}`, { page });
  return data.results || [];
};

export const getPopularMovies = async (page = 1) => {
  const data = await apiCall('/movie/popular', { page });
  return data.results || [];
};

export const getTopRated = async (page = 1) => {
  const data = await apiCall('/movie/top_rated', { page });
  return data.results || [];
};

export const getNowPlaying = async (page = 1) => {
  const data = await apiCall('/movie/now_playing', { page });
  return data.results || [];
};

export const getGenres = async () => {
  const data = await apiCall('/genre/movie/list');
  return data.genres || [];
};

export const getMoviesByGenre = async (genreId, page = 1) => {
  const data = await apiCall('/discover/movie', {
    with_genres: genreId,
    page,
    sort_by: 'popularity.desc'
  });
  return data.results || [];
};

export const getAllMovies = async (page = 1) => {
  try {
    const data = await apiCall('/discover/movie', {
      page,
      sort_by: 'popularity.desc',
      'vote_count.gte': 50
    });
    return data.results || [];
  } catch (error) {
    console.error("Error fetching all movies:", error);
    return [];
  }
};

export const getMovieDetails = async (movieId) => {
  const data = await apiCall(`/movie/${movieId}`, {
    append_to_response: 'credits,videos,similar,recommendations'
  });
  return data;
};

export const searchMovies = async (query, page = 1) => {
  if (!query.trim()) return [];
  const data = await apiCall('/search/movie', {
    query: encodeURIComponent(query),
    page,
    include_adult: false
  });
  return data.results || [];
};

export const getMovieVideos = async (movieId) => {
  const data = await apiCall(`/movie/${movieId}/videos`);
  return data.results || [];
};

export const getMovieCredits = async (movieId) => {
  const data = await apiCall(`/movie/${movieId}/credits`);
  return {
    cast: data.cast || [],
    crew: data.crew || []
  };
};

export const getSimilarMovies = async (movieId, page = 1) => {
  const data = await apiCall(`/movie/${movieId}/similar`, { page });
  return data.results || [];
};

export const getRecommendations = async (movieId, page = 1) => {
  const data = await apiCall(`/movie/${movieId}/recommendations`, { page });
  return data.results || [];
};

export const discoverMovies = async (filters = {}, page = 1) => {
  const data = await apiCall('/discover/movie', { page, ...filters });
  return data.results || [];
};

export const clearCache = () => {
  cache.clear();
};

const getFallbackData = (endpoint) => {
  console.log('Using fallback data for:', endpoint);
  if (endpoint.includes('/discover') || endpoint.includes('/search')) {
    return { results: [] };
  }
  if (endpoint.includes('/genre')) {
    return { genres: [] };
  }
  return {};
};     
