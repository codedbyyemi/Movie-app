// src/pages/Favorites.jsx - NEW FILE
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaHeart, FaTrash, FaPlay, FaStar, FaSadTear, FaFilter } from "react-icons/fa";
import MovieCard from "../components/MovieCard";

export default function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [filteredFavorites, setFilteredFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("recent");
  const [genreFilter, setGenreFilter] = useState("all");

  useEffect(() => {
    loadFavorites();
  }, []);

  useEffect(() => {
    filterAndSortFavorites();
  }, [favorites, sortBy, genreFilter]);

  const loadFavorites = () => {
    try {
      setLoading(true);
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      setFavorites(user.favorites || []);
    } catch (error) {
      console.error("Error loading favorites:", error);
      setFavorites([]);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortFavorites = () => {
    let filtered = [...favorites];

    // Filter by genre
    if (genreFilter !== "all") {
      filtered = filtered.filter(movie => 
        movie.genre_ids?.includes(parseInt(genreFilter))
      );
    }

    // Sort
    switch (sortBy) {
      case "rating":
        filtered.sort((a, b) => b.vote_average - a.vote_average);
        break;
      case "year":
        filtered.sort((a, b) => 
          new Date(b.release_date) - new Date(a.release_date)
        );
        break;
      case "title":
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "recent":
      default:
        filtered.sort((a, b) => new Date(b.addedAt || 0) - new Date(a.addedAt || 0));
        break;
    }

    setFilteredFavorites(filtered);
  };

  const removeFromFavorites = (movieId) => {
    if (window.confirm("Remove from favorites?")) {
      try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        const updatedFavorites = favorites.filter(movie => movie.id !== movieId);
        
        user.favorites = updatedFavorites;
        localStorage.setItem("user", JSON.stringify(user));
        
        setFavorites(updatedFavorites);
      } catch (error) {
        console.error("Error removing from favorites:", error);
      }
    }
  };

  const clearFavorites = () => {
    if (window.confirm("Clear all favorites?")) {
      try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        user.favorites = [];
        localStorage.setItem("user", JSON.stringify(user));
        setFavorites([]);
      } catch (error) {
        console.error("Error clearing favorites:", error);
      }
    }
  };

  const getGenresFromFavorites = () => {
    const genres = new Set();
    favorites.forEach(movie => {
      movie.genre_ids?.forEach(genreId => genres.add(genreId));
    });
    return Array.from(genres);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600 mx-auto"></div>
          <p className="text-white text-xl mt-4">Loading favorites...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-pink-600/20 rounded-xl">
              <FaHeart className="text-pink-400 text-2xl" />
            </div>
            <div>
              <h1 className="text-4xl font-bold">My Favorites</h1>
              <p className="text-gray-400">Movies you've marked as favorites</p>
            </div>
          </div>

          {/* Stats & Actions */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-6">
              <div className="bg-gray-900/50 px-4 py-2 rounded-lg">
                <span className="text-gray-400">Total: </span>
                <span className="font-bold text-xl">{favorites.length}</span>
              </div>
              <div className="bg-gray-900/50 px-4 py-2 rounded-lg">
                <span className="text-gray-400">Avg Rating: </span>
                <span className="font-bold text-xl">
                  {favorites.length > 0
                    ? (favorites.reduce((sum, movie) => sum + (movie.vote_average || 0), 0) / favorites.length).toFixed(1)
                    : "0.0"}
                </span>
              </div>
            </div>

            {favorites.length > 0 && (
              <button
                onClick={clearFavorites}
                className="flex items-center gap-2 px-4 py-2 bg-red-600/20 text-red-400 
                         rounded-lg hover:bg-red-600/30 transition-colors border border-red-600/30"
              >
                <FaTrash /> Clear All
              </button>
            )}
          </div>

          {/* Filters */}
          {favorites.length > 0 && (
            <div className="bg-gray-900/50 p-4 rounded-xl mb-8">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <FaFilter className="text-gray-400" />
                  <span className="font-medium">Filter & Sort:</span>
                </div>

                {/* Sort By */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-gray-800 text-white px-4 py-2 rounded-lg border border-gray-700 
                           focus:outline-none focus:border-red-500"
                >
                  <option value="recent">Recently Added</option>
                  <option value="rating">Highest Rated</option>
                  <option value="year">Release Year</option>
                  <option value="title">Alphabetical</option>
                </select>

                {/* Genre Filter */}
                <select
                  value={genreFilter}
                  onChange={(e) => setGenreFilter(e.target.value)}
                  className="bg-gray-800 text-white px-4 py-2 rounded-lg border border-gray-700 
                           focus:outline-none focus:border-red-500"
                >
                  <option value="all">All Genres</option>
                  <option value="28">Action</option>
                  <option value="35">Comedy</option>
                  <option value="18">Drama</option>
                  <option value="878">Sci-Fi</option>
                  <option value="27">Horror</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Favorites Grid */}
        {favorites.length > 0 ? (
          <>
            {filteredFavorites.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {filteredFavorites.map((movie) => (
                  <div key={movie.id} className="relative group">
                    <MovieCard movie={movie} />
                    
                    {/* Remove Button */}
                    <button
                      onClick={() => removeFromFavorites(movie.id)}
                      className="absolute top-3 right-3 p-2 bg-red-600/90 text-white rounded-full 
                               opacity-0 group-hover:opacity-100 transition-opacity z-10
                               hover:bg-red-700"
                      title="Remove from favorites"
                    >
                      <FaTrash />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-gray-900/30 rounded-2xl">
                <FaFilter className="text-6xl text-gray-600 mx-auto mb-4" />
                <h3 className="text-2xl font-bold mb-2">No Movies Match Filters</h3>
                <p className="text-gray-400 mb-6">
                  Try changing your filter settings to see more movies.
                </p>
                <button
                  onClick={() => {
                    setGenreFilter("all");
                    setSortBy("recent");
                  }}
                  className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </>
        ) : (
          // Empty State
          <div className="text-center py-20">
            <div className="inline-block p-8 bg-gray-900/50 rounded-2xl border border-gray-800">
              <FaSadTear className="text-8xl text-gray-600 mx-auto mb-6" />
              <h3 className="text-2xl font-bold mb-3">No Favorites Yet</h3>
              <p className="text-gray-400 mb-8 max-w-md mx-auto">
                You haven't added any movies to your favorites. Click the heart icon on any movie to add it here.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/"
                  className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-xl font-semibold transition-colors"
                >
                  Browse Movies
                </Link>
                <Link
                  to="/search"
                  className="border border-gray-700 text-gray-300 hover:bg-gray-800 
                           hover:text-white px-8 py-3 rounded-xl font-semibold transition-colors"
                >
                  Explore Popular
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Stats Section */}
        {favorites.length > 0 && (
          <div className="mt-12 p-6 bg-gradient-to-r from-gray-900 to-black rounded-2xl border border-gray-800">
            <h3 className="text-xl font-bold mb-6">Your Favorites Stats</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-800/50 p-4 rounded-xl">
                <h4 className="font-bold mb-2 text-green-400">⭐ Average Rating</h4>
                <p className="text-3xl font-bold">
                  {(favorites.reduce((sum, movie) => sum + (movie.vote_average || 0), 0) / favorites.length).toFixed(1)}
                  <span className="text-gray-400 text-lg ml-2">/10</span>
                </p>
              </div>
              <div className="bg-gray-800/50 p-4 rounded-xl">
                <h4 className="font-bold mb-2 text-blue-400">🎭 Most Common Genre</h4>
                <p className="text-3xl font-bold">Action</p>
                <p className="text-gray-400 text-sm mt-1">
                  Based on your favorites
                </p>
              </div>
              <div className="bg-gray-800/50 p-4 rounded-xl">
                <h4 className="font-bold mb-2 text-purple-400">📅 Oldest Favorite</h4>
                <p className="text-2xl font-bold">
                  {favorites.reduce((oldest, movie) => {
                    const movieDate = new Date(movie.release_date);
                    const oldestDate = new Date(oldest.release_date);
                    return movieDate < oldestDate ? movie : oldest;
                  }, favorites[0])?.release_date?.split('-')[0] || 'N/A'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}