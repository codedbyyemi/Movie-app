// src/pages/Watchlist.jsx - FIXED VERSION
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  FaTrash, 
  FaPlay, 
  FaStar, 
  FaCalendarAlt, 
  FaClock, 
  FaSadTear,
  FaTimes,
  FaCheck,
  FaExclamationTriangle,
  FaEye,
  FaShareAlt,
  FaFilter,
  FaSort
} from "react-icons/fa";
import MovieCard from "../components/MovieCard";

export default function Watchlist() {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [movieToDelete, setMovieToDelete] = useState(null);
  const [showClearModal, setShowClearModal] = useState(false);
  const [sortBy, setSortBy] = useState("recent");

  useEffect(() => {
    loadWatchlist();
  }, []);

  const loadWatchlist = () => {
    try {
      setLoading(true);
      const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
      const userWatchlist = currentUser.watchlist || [];
      
      // Sort the watchlist
      const sortedWatchlist = sortMovies(userWatchlist, sortBy);
      setWatchlist(sortedWatchlist);
    } catch (error) {
      console.error("Error loading watchlist:", error);
      setWatchlist([]);
    } finally {
      setLoading(false);
    }
  };

  const sortMovies = (movies, sortType) => {
    const moviesCopy = [...movies];
    
    switch(sortType) {
      case "rating":
        return moviesCopy.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
      case "year":
        return moviesCopy.sort((a, b) => {
          const yearA = a.release_date ? parseInt(a.release_date.split('-')[0]) : 0;
          const yearB = b.release_date ? parseInt(b.release_date.split('-')[0]) : 0;
          return yearB - yearA;
        });
      case "title":
        return moviesCopy.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
      case "recent":
      default:
        return moviesCopy; // Already sorted by recent addition (first is latest)
    }
  };

  const handleSortChange = (newSort) => {
    setSortBy(newSort);
    const sorted = sortMovies(watchlist, newSort);
    setWatchlist(sorted);
  };

  const confirmDeleteMovie = (movie) => {
    setMovieToDelete(movie);
    setShowDeleteModal(true);
  };

  const confirmClearAll = () => {
    setShowClearModal(true);
  };

  const removeFromWatchlist = () => {
    if (!movieToDelete) return;
    
    try {
      const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
      const updatedWatchlist = currentUser.watchlist?.filter(movie => movie.id !== movieToDelete.id) || [];
      
      currentUser.watchlist = updatedWatchlist;
      localStorage.setItem("user", JSON.stringify(currentUser));
      
      // Sort the updated watchlist
      const sortedWatchlist = sortMovies(updatedWatchlist, sortBy);
      setWatchlist(sortedWatchlist);
      
      // Show success message
      showToast(`${movieToDelete.title} removed from watchlist`, "success");
    } catch (error) {
      console.error("Error removing from watchlist:", error);
      showToast("Failed to remove movie", "error");
    } finally {
      setShowDeleteModal(false);
      setMovieToDelete(null);
    }
  };

  const clearWatchlist = () => {
    try {
      const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
      currentUser.watchlist = [];
      localStorage.setItem("user", JSON.stringify(currentUser));
      setWatchlist([]);
      showToast("Watchlist cleared", "success");
    } catch (error) {
      console.error("Error clearing watchlist:", error);
      showToast("Failed to clear watchlist", "error");
    } finally {
      setShowClearModal(false);
    }
  };

  const showToast = (message, type = "info") => {
    // Create toast element
    const toast = document.createElement("div");
    toast.className = `fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg transform transition-all duration-300 ${
      type === "success" ? "bg-green-600" : 
      type === "error" ? "bg-red-600" : 
      "bg-blue-600"
    } text-white`;
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    // Remove toast after 3 seconds
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(100%)";
      setTimeout(() => {
        document.body.removeChild(toast);
      }, 300);
    }, 3000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600 mx-auto"></div>
          <p className="text-white text-xl mt-4">Loading your watchlist...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="mb-6 md:mb-10">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2 md:mb-3">My Watchlist</h1>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-gray-400 text-sm md:text-base">
              {watchlist.length === 0 
                ? "Your watchlist is empty" 
                : `${watchlist.length} movie${watchlist.length === 1 ? '' : 's'} in your list`
              }
            </p>
            
            {watchlist.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {/* Sort Dropdown */}
                <div className="relative">
                  <button className="flex items-center gap-2 px-3 py-2 bg-gray-800 text-gray-300 
                           rounded-lg hover:bg-gray-700 transition-colors text-sm"
                          onClick={() => document.getElementById('sortDropdown').classList.toggle('hidden')}>
                    <FaSort /> Sort
                  </button>
                  <div id="sortDropdown" className="hidden absolute top-full left-0 mt-2 bg-gray-900 
                           border border-gray-700 rounded-lg shadow-xl z-10 min-w-[150px]">
                    <button onClick={() => handleSortChange("recent")} 
                            className={`block w-full text-left px-4 py-2 hover:bg-gray-800 ${sortBy === "recent" ? "bg-red-600/20 text-red-400" : ""}`}>
                      Recently Added
                    </button>
                    <button onClick={() => handleSortChange("rating")} 
                            className={`block w-full text-left px-4 py-2 hover:bg-gray-800 ${sortBy === "rating" ? "bg-red-600/20 text-red-400" : ""}`}>
                      Highest Rating
                    </button>
                    <button onClick={() => handleSortChange("year")} 
                            className={`block w-full text-left px-4 py-2 hover:bg-gray-800 ${sortBy === "year" ? "bg-red-600/20 text-red-400" : ""}`}>
                      Release Year
                    </button>
                    <button onClick={() => handleSortChange("title")} 
                            className={`block w-full text-left px-4 py-2 hover:bg-gray-800 ${sortBy === "title" ? "bg-red-600/20 text-red-400" : ""}`}>
                      Title A-Z
                    </button>
                  </div>
                </div>
                
                <button
                  onClick={confirmClearAll}
                  className="flex items-center gap-2 px-3 py-2 bg-red-600/20 text-red-400 
                           rounded-lg hover:bg-red-600/30 transition-colors border border-red-600/30 text-sm"
                >
                  <FaTrash /> Clear All
                </button>
              </div>
            )}
          </div>
        </div>

        {/* WATCHLIST CONTENT */}
        {watchlist.length > 0 ? (
          <>
            {/* STATS - Responsive grid */}
            <div className="mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
              <div className="bg-gray-900/50 p-4 md:p-6 rounded-xl border border-gray-800">
                <div className="flex items-center gap-3">
                  <div className="p-2 md:p-3 bg-blue-600/20 rounded-lg">
                    <FaClock className="text-blue-400 text-lg md:text-xl" />
                  </div>
                  <div>
                    <h3 className="text-sm md:text-lg font-semibold">Total Movies</h3>
                    <p className="text-2xl md:text-3xl font-bold">{watchlist.length}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-900/50 p-4 md:p-6 rounded-xl border border-gray-800">
                <div className="flex items-center gap-3">
                  <div className="p-2 md:p-3 bg-yellow-600/20 rounded-lg">
                    <FaStar className="text-yellow-400 text-lg md:text-xl" />
                  </div>
                  <div>
                    <h3 className="text-sm md:text-lg font-semibold">Avg Rating</h3>
                    <p className="text-2xl md:text-3xl font-bold">
                      {(watchlist.reduce((sum, movie) => sum + (movie.vote_average || 0), 0) / watchlist.length).toFixed(1)}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-900/50 p-4 md:p-6 rounded-xl border border-gray-800">
                <div className="flex items-center gap-3">
                  <div className="p-2 md:p-3 bg-green-600/20 rounded-lg">
                    <FaCalendarAlt className="text-green-400 text-lg md:text-xl" />
                  </div>
                  <div>
                    <h3 className="text-sm md:text-lg font-semibold">Latest Year</h3>
                    <p className="text-xl md:text-2xl font-bold">
                      {watchlist[0]?.release_date?.split('-')[0] || 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* MOVIES GRID - Responsive */}
            <div className="mb-8">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <h2 className="text-xl md:text-2xl font-bold">Your Saved Movies</h2>
                <span className="text-gray-400 text-sm">
                  Sorted by {sortBy === "recent" ? "Recently Added" : 
                           sortBy === "rating" ? "Highest Rating" :
                           sortBy === "year" ? "Release Year" : "Title"}
                </span>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4 lg:gap-6">
                {watchlist.map((movie, index) => (
                  <div key={movie.id || index} className="relative group">
                    <MovieCard movie={movie} />
                    
                    {/* Action Buttons Container */}
                    <div className="absolute top-2 right-2 flex flex-col gap-2 z-10">
                      {/* REMOVE BUTTON */}
                      <button
                        onClick={() => confirmDeleteMovie(movie)}
                        className="p-2 bg-red-600/90 text-white rounded-full 
                                 opacity-0 group-hover:opacity-100 transition-all duration-300
                                 hover:bg-red-700 hover:scale-110 active:scale-95"
                        title="Remove from watchlist"
                      >
                        <FaTrash className="text-sm" />
                      </button>
                      
                      {/* WATCH BUTTON - Mobile always visible, desktop on hover */}
                      <Link
                        to={`/watch/${movie.id}`}
                        className="p-2 bg-green-600/90 text-white rounded-full 
                                 opacity-0 group-hover:opacity-100 transition-all duration-300
                                 hover:bg-green-700 hover:scale-110 active:scale-95
                                 sm:hidden sm:group-hover:block"
                        title="Watch movie"
                      >
                        <FaPlay className="text-sm" />
                      </Link>
                    </div>
                    
                    {/* WATCH BUTTON - Bottom (Desktop) */}
                    <Link
                      to={`/watch/${movie.id}`}
                      className="absolute bottom-3 left-1/2 transform -translate-x-1/2 
                               px-3 py-1.5 md:px-4 md:py-2 bg-red-600 text-white rounded-full font-semibold
                               opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10
                               hover:bg-red-700 whitespace-nowrap flex items-center gap-1 md:gap-2
                               text-xs md:text-sm"
                    >
                      <FaPlay className="text-xs md:text-sm" /> Watch Now
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            {/* Empty state message */}
            <div className="text-center py-6 md:py-8 border-t border-gray-800 mt-6 md:mt-8">
              <p className="text-gray-400 text-sm md:text-base">
                Tip: Click the trash icon to remove movies from your watchlist.
              </p>
            </div>
          </>
        ) : (
          // EMPTY WATCHLIST STATE - FIXED: Changed "/" to "/home"
          <div className="text-center py-12 md:py-20 px-4">
            <div className="inline-block p-6 md:p-8 bg-gray-900/50 rounded-2xl border border-gray-800 max-w-md">
              <FaSadTear className="text-6xl md:text-8xl text-gray-600 mx-auto mb-4 md:mb-6" />
              <h3 className="text-xl md:text-2xl font-bold mb-2 md:mb-3">Your Watchlist is Empty</h3>
              <p className="text-gray-400 mb-6 md:mb-8 text-sm md:text-base">
                You haven't added any movies to your watchlist yet. Browse movies and click "Add to Watchlist" to save them here.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center">
                <Link
                  to="/home"  // FIXED: Changed from "/" to "/home"
                  className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 md:px-8 md:py-3 
                           rounded-xl font-semibold transition-colors text-sm md:text-base"
                >
                  Go to Homepage
                </Link>
                <Link
                  to="/search"
                  className="border border-gray-700 text-gray-300 hover:bg-gray-800 
                           hover:text-white px-6 py-2.5 md:px-8 md:py-3 rounded-xl 
                           font-semibold transition-colors text-sm md:text-base"
                >
                  Browse Movies
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* TIPS SECTION */}
        {watchlist.length > 0 && (
          <div className="mt-8 md:mt-12 p-4 md:p-6 bg-gradient-to-r from-gray-900 to-black rounded-2xl border border-gray-800">
            <h3 className="text-lg md:text-xl font-bold mb-3 md:mb-4">Watchlist Tips</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
              <div className="p-3 md:p-4 bg-gray-800/50 rounded-lg">
                <h4 className="font-bold mb-1 md:mb-2 text-green-400 text-sm md:text-base">🎯 Stay Organized</h4>
                <p className="text-gray-300 text-xs md:text-sm">
                  Keep your watchlist focused. Remove movies you've already watched.
                </p>
              </div>
              <div className="p-3 md:p-4 bg-gray-800/50 rounded-lg">
                <h4 className="font-bold mb-1 md:mb-2 text-blue-400 text-sm md:text-base">📱 Sync Across Devices</h4>
                <p className="text-gray-300 text-xs md:text-sm">
                  Your watchlist is saved locally. Consider login for cross-device sync.
                </p>
              </div>
              <div className="p-3 md:p-4 bg-gray-800/50 rounded-lg">
                <h4 className="font-bold mb-1 md:mb-2 text-purple-400 text-sm md:text-base">🎬 Watch Together</h4>
                <p className="text-gray-300 text-xs md:text-sm">
                  Share your watchlist with friends for movie nights.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* DELETE CONFIRMATION MODAL */}
        {showDeleteModal && movieToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-gray-900 rounded-2xl max-w-md w-full border border-gray-800">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-red-600/20 rounded-full">
                    <FaExclamationTriangle className="text-red-400 text-xl" />
                  </div>
                  <h3 className="text-xl font-bold">Remove from Watchlist</h3>
                </div>
                
                <p className="text-gray-300 mb-6">
                  Are you sure you want to remove <span className="font-bold text-white">{movieToDelete.title}</span> from your watchlist?
                </p>
                
                {movieToDelete.poster_path && (
                  <div className="flex items-center gap-4 mb-6 p-3 bg-gray-800/50 rounded-lg">
                    <img 
                      src={`https://image.tmdb.org/t/p/w92${movieToDelete.poster_path}`}
                      alt={movieToDelete.title}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                    <div>
                      <p className="font-semibold">{movieToDelete.title}</p>
                      <p className="text-gray-400 text-sm">
                        {movieToDelete.release_date?.split('-')[0] || 'Unknown year'}
                        {movieToDelete.vote_average && ` • ⭐ ${movieToDelete.vote_average.toFixed(1)}`}
                      </p>
                    </div>
                  </div>
                )}
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={removeFromWatchlist}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white px-6 py-3 
                             rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                  >
                    <FaCheck /> Yes, Remove
                  </button>
                  <button
                    onClick={() => {
                      setShowDeleteModal(false);
                      setMovieToDelete(null);
                    }}
                    className="flex-1 border border-gray-700 text-gray-300 hover:bg-gray-800 
                             hover:text-white px-6 py-3 rounded-lg font-semibold transition-colors 
                             flex items-center justify-center gap-2"
                  >
                    <FaTimes /> Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CLEAR ALL CONFIRMATION MODAL */}
        {showClearModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-gray-900 rounded-2xl max-w-md w-full border border-gray-800">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-red-600/20 rounded-full">
                    <FaExclamationTriangle className="text-red-400 text-xl" />
                  </div>
                  <h3 className="text-xl font-bold">Clear Entire Watchlist</h3>
                </div>
                
                <p className="text-gray-300 mb-6">
                  Are you sure you want to clear your entire watchlist? This will remove <span className="font-bold text-white">{watchlist.length} movies</span> and cannot be undone.
                </p>
                
                <div className="mb-6 p-3 bg-gray-800/50 rounded-lg">
                  <p className="text-sm text-gray-400 mb-2">You'll lose:</p>
                  <ul className="space-y-1">
                    <li className="flex items-center gap-2">
                      <FaTimes className="text-red-400 text-xs" />
                      <span className="text-sm">{watchlist.length} saved movies</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <FaEye className="text-yellow-400 text-xs" />
                      <span className="text-sm">All your watch history</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <FaStar className="text-blue-400 text-xs" />
                      <span className="text-sm">Movie ratings and notes</span>
                    </li>
                  </ul>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={clearWatchlist}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white px-6 py-3 
                             rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
                  >
                    <FaTrash /> Yes, Clear All
                  </button>
                  <button
                    onClick={() => setShowClearModal(false)}
                    className="flex-1 border border-gray-700 text-gray-300 hover:bg-gray-800 
                             hover:text-white px-6 py-3 rounded-lg font-semibold transition-colors 
                             flex items-center justify-center gap-2"
                  >
                    <FaTimes /> Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}