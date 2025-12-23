const TMDB_API_KEY = 'YOUR_TMDB_API_KEY';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

const tmdb = {
  async fetch(endpoint, params = {}) {
    const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
    url.searchParams.append('api_key', TMDB_API_KEY);
    url.searchParams.append('language', 'en-US');
    
    Object.keys(params).forEach(key => {
      url.searchParams.append(key, params[key]);
    });

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`TMDB API error: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('TMDB API Error:', error);
      throw error;
    }
  },

  async getTrendingMovies() {
    const data = await this.fetch('/trending/movie/week');
    return data.results;
  },

  async getPopularMovies() {
    const data = await this.fetch('/movie/popular');
    return data.results;
  },

  async getTopRated() {
    const data = await this.fetch('/movie/top_rated');
    return data.results;
  },

  async getNowPlaying() {
    const data = await this.fetch('/movie/now_playing');
    return data.results;
  },

  async getMovieDetails(movieId) {
    return await this.fetch(`/movie/${movieId}`, {
      append_to_response: 'videos,credits,similar'
    });
  },

  async getMovieCredits(movieId) {
    const data = await this.fetch(`/movie/${movieId}/credits`);
    return data;
  },

  async getSimilarMovies(movieId) {
    const data = await this.fetch(`/movie/${movieId}/similar`);
    return data.results;
  },

  async searchMovies(query, page = 1) {
    const data = await this.fetch('/search/movie', {
      query,
      page,
      include_adult: false
    });
    return data;
  },

  async getGenres() {
    const data = await this.fetch('/genre/movie/list');
    return data.genres;
  },

  async getMovieVideos(movieId) {
    const data = await this.fetch(`/movie/${movieId}/videos`);
    return data.results;
  }
};

export {
  tmdb,
  getTrendingMovies,
  getPopularMovies,
  getTopRated,
  getNowPlaying,
  getMovieDetails,
  getMovieCredits,
  getSimilarMovies,
  searchMovies,
  getGenres,
  getMovieVideos
};

// Individual exports
export const getTrendingMovies = () => tmdb.getTrendingMovies();
export const getPopularMovies = () => tmdb.getPopularMovies();
export const getTopRated = () => tmdb.getTopRated();
export const getNowPlaying = () => tmdb.getNowPlaying();
export const getMovieDetails = (movieId) => tmdb.getMovieDetails(movieId);
export const getMovieCredits = (movieId) => tmdb.getMovieCredits(movieId);
export const getSimilarMovies = (movieId) => tmdb.getSimilarMovies(movieId);
export const searchMovies = (query, page) => tmdb.searchMovies(query, page);
export const getGenres = () => tmdb.getGenres();
export const getMovieVideos = (movieId) => tmdb.getMovieVideos(movieId);