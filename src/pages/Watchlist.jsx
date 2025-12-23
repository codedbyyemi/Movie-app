import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaBookmark, FaPlay, FaTrash, FaEye } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { getWatchlist, removeFromWatchlist } from "../services/movieService";

export default function Watchlist() {
  const { user } = useAuth();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadWatchlist();
    }
  }, [user]);

  const loadWatchlist = async () => {
    try {
      setLoading(true);
      const watchlist = await getWatchlist(user.uid);
      setMovies(watchlist);
    } catch (error) {
      console.error("Error loading watchlist:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (movieId) => {
    try {
      await removeFromWatchlist(user.uid, movieId);
      setMovies(prev => prev.filter(movie => movie.id !== movieId));
    } catch (error) {
      console.error("Error removing from watchlist:", error);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <FaBookmark className="text-6xl text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Sign in to view your watchlist</h2>
          <p className="text-gray-400">Please sign in to save and manage your watchlist</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-xl">Loading your watchlist...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <FaBookmark className="text-red-600 text-3xl" />
            <h1 className="text-3xl font-bold">My Watchlist</h1>
          </div>
          <p className="text-gray-400">
            {movies.length} {movies.length === 1 ? 'movie' : 'movies'} saved
          </p>
        </div>

        {movies.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">🎬</div>
            <h3 className="text-2xl font-bold mb-2">Your watchlist is empty</h3>
            <p className="text-gray-400 mb-6">Start adding movies to watch later</p>
            <Link 
              to="/search"
              className="inline-block bg-red-600 text-white px-6 py-3 rounded-full 
                       hover:bg-red-700 transition-colors"
            >
              Browse Movies
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {movies.map(movie => (
              <div 
                key={movie.id}
                className="bg-gray-900 rounded-xl overflow-hidden group"
              >
                <div className="relative">
                  <img
                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                    alt={movie.title}
                    className="w-full h-64 object-cover"
                  />
                  
                  {/* OVERLAY */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 
                                transition-opacity flex items-center justify-center gap-4">
                    <Link
                      to={`/watch/${movie.id}`}
                      className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center 
                               hover:bg-red-700 transition-colors"
                    >
                      <FaPlay className="text-white ml-1" />
                    </Link>
                    <Link
                      to={`/movie/${movie.id}`}
                      className="w-12 h-12 bg-white rounded-full flex items-center justify-center 
                               hover:bg-gray-200 transition-colors"
                    >
                      <FaEye className="text-black" />
                    </Link>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-xl font-bold mb-1">{movie.title}</h3>
                      <div className="flex items-center gap-2 text-gray-400">
                        <span>{movie.release_date?.split('-')[0]}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <FaStar className="text-yellow-500" />
                          {movie.vote_average?.toFixed(1)}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemove(movie.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                      title="Remove from watchlist"
                    >
                      <FaTrash />
                    </button>
                  </div>

                  <p className="text-gray-300 line-clamp-2 mb-4">{movie.overview}</p>

                  <div className="flex flex-wrap gap-2">
                    {movie.genre_ids?.slice(0, 3).map(genreId => (
                      <span 
                        key={genreId}
                        className="bg-gray-800 text-white text-xs px-3 py-1 rounded-full"
                      >
                        {genreId} {/* You would map genre IDs to names here */}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}