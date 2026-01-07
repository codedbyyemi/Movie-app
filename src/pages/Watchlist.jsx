// src/pages/Watchlist.jsx
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaTrash, FaPlay, FaStar, FaCalendarAlt, FaClock, FaSadTear } from "react-icons/fa";
import MovieCard from "../components/MovieCard";

export default function Watchlist() {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWatchlist();
  }, []);

  const loadWatchlist = () => {
    try {
      setLoading(true);
      const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
      const userWatchlist = currentUser.watchlist || [];
      setWatchlist(userWatchlist);
    } catch (error) {
      console.error("Error loading watchlist:", error);
      setWatchlist([]);
    } finally {
      setLoading(false);
    }
  };

  const removeFromWatchlist = (movieId) => {
    try {
      const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
      const updatedWatchlist = currentUser.watchlist?.filter(movie => movie.id !== movieId) || [];
      
      currentUser.watchlist = updatedWatchlist;
      localStorage.setItem("user", JSON.stringify(currentUser));
      
      setWatchlist(updatedWatchlist);
    } catch (error) {
      console.error("Error removing from watchlist:", error);
    }
  };

  const clearWatchlist = () => {
    if (window.confirm("Are you sure you want to clear your entire watchlist?")) {
      try {
        const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
        currentUser.watchlist = [];
        localStorage.setItem("user", JSON.stringify(currentUser));
        setWatchlist([]);
      } catch (error) {
        console.error("Error clearing watchlist:", error);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600 mx-auto"></div>
          <p className="text-white text-xl mt-4">Loading your watchlist...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="mb-10">
          <h1 className="text-4xl md:text-5xl font-bold mb-3">My Watchlist</h1>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-gray-400">
              {watchlist.length === 0 
                ? "Your watchlist is empty" 
                : `${watchlist.length} movie${watchlist.length === 1 ? '' : 's'} in your list`
              }
            </p>
            
            {watchlist.length > 0 && (
              <button
                onClick={clearWatchlist}
                className="flex items-center gap-2 px-4 py-2 bg-red-600/20 text-red-400 
                         rounded-lg hover:bg-red-600/30 transition-colors border border-red-600/30"
              >
                <FaTrash /> Clear All
              </button>
            )}
          </div>
        </div>

        {/* WATCHLIST CONTENT */}
        {watchlist.length > 0 ? (
          <>
            {/* STATS */}
            <div className="mb-10 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-800">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-3 bg-blue-600/20 rounded-lg">
                    <FaClock className="text-blue-400 text-xl" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Total Movies</h3>
                    <p className="text-3xl font-bold">{watchlist.length}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-800">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-3 bg-yellow-600/20 rounded-lg">
                    <FaStar className="text-yellow-400 text-xl" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Average Rating</h3>
                    <p className="text-3xl font-bold">
                      {(watchlist.reduce((sum, movie) => sum + (movie.vote_average || 0), 0) / watchlist.length).toFixed(1)}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-800">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-3 bg-green-600/20 rounded-lg">
                    <FaCalendarAlt className="text-green-400 text-xl" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Latest Addition</h3>
                    <p className="text-2xl font-bold">
                      {watchlist[0]?.release_date?.split('-')[0] || 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* MOVIES GRID */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Your Saved Movies</h2>
                <span className="text-gray-400">Sorted by Recently Added</span>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {watchlist.map((movie, index) => (
                  <div key={movie.id || index} className="relative group">
                    <MovieCard movie={movie} />
                    
                    {/* REMOVE BUTTON */}
                    <button
                      onClick={() => removeFromWatchlist(movie.id)}
                      className="absolute top-3 right-3 p-2 bg-red-600/90 text-white rounded-full 
                               opacity-0 group-hover:opacity-100 transition-opacity z-10
                               hover:bg-red-700"
                      title="Remove from watchlist"
                    >
                      <FaTrash />
                    </button>
                    
                    {/* WATCH BUTTON */}
                    <Link
                      to={`/watch/${movie.id}`}
                      className="absolute bottom-3 left-1/2 transform -translate-x-1/2 
                               px-4 py-2 bg-red-600 text-white rounded-full font-semibold
                               opacity-0 group-hover:opacity-100 transition-opacity z-10
                               hover:bg-red-700 whitespace-nowrap flex items-center gap-2"
                    >
                      <FaPlay /> Watch Now
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            {/* EMPTY STATE MESSAGE - When movies are removed */}
            <div className="text-center py-8 border-t border-gray-800 mt-8">
              <p className="text-gray-400">
                Movies will be removed from this list when you watch them or remove them manually.
              </p>
            </div>
          </>
        ) : (
          // EMPTY WATCHLIST STATE
          <div className="text-center py-20">
            <div className="inline-block p-8 bg-gray-900/50 rounded-2xl border border-gray-800">
              <FaSadTear className="text-8xl text-gray-600 mx-auto mb-6" />
              <h3 className="text-2xl font-bold mb-3">Your Watchlist is Empty</h3>
              <p className="text-gray-400 mb-8 max-w-md mx-auto">
                You haven't added any movies to your watchlist yet. Browse movies and click "Add to Watchlist" to save them here.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/"
                  className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-xl font-semibold transition-colors"
                >
                  Go to Homepage
                </Link>
                <Link
                  to="/search"
                  className="border border-gray-700 text-gray-300 hover:bg-gray-800 
                           hover:text-white px-8 py-3 rounded-xl font-semibold transition-colors"
                >
                  Browse Movies
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* TIPS SECTION */}
        {watchlist.length > 0 && (
          <div className="mt-12 p-6 bg-gradient-to-r from-gray-900 to-black rounded-2xl border border-gray-800">
            <h3 className="text-xl font-bold mb-4">Watchlist Tips</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-gray-800/50 rounded-lg">
                <h4 className="font-bold mb-2 text-green-400">🎯 Stay Organized</h4>
                <p className="text-gray-300 text-sm">
                  Keep your watchlist focused. Remove movies you've already watched.
                </p>
              </div>
              <div className="p-4 bg-gray-800/50 rounded-lg">
                <h4 className="font-bold mb-2 text-blue-400">📱 Sync Across Devices</h4>
                <p className="text-gray-300 text-sm">
                  Your watchlist is saved locally. Consider login for cross-device sync.
                </p>
              </div>
              <div className="p-4 bg-gray-800/50 rounded-lg">
                <h4 className="font-bold mb-2 text-purple-400">🎬 Watch Together</h4>
                <p className="text-gray-300 text-sm">
                  Share your watchlist with friends for movie nights.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}