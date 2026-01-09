// src/components/MovieCard.jsx - ENHANCED VERSION
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaStar, FaPlay, FaPlus, FaCheck, FaHeart, FaRegHeart } from "react-icons/fa";

const MovieCard = ({ movie, showRating = true, showWatchlistBtn = true, size = "medium" }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  const sizes = {
    small: "w-36 h-52",
    medium: "w-44 h-64",
    large: "w-56 h-80"
  };

  const cardSize = sizes[size] || sizes.medium;

  useEffect(() => {
    // Check if movie is in watchlist and favorites
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const watchlist = user.watchlist || [];
    const favorites = user.favorites || [];
    
    setIsInWatchlist(watchlist.some(item => item.id === movie.id));
    setIsFavorite(favorites.some(item => item.id === movie.id));
  }, [movie.id]);

  const toggleWatchlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const watchlist = user.watchlist || [];
    
    if (isInWatchlist) {
      // Remove from watchlist
      const updatedWatchlist = watchlist.filter(item => item.id !== movie.id);
      user.watchlist = updatedWatchlist;
      setIsInWatchlist(false);
    } else {
      // Add to watchlist
      const movieToAdd = {
        id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
        backdrop_path: movie.backdrop_path,
        overview: movie.overview,
        release_date: movie.release_date,
        vote_average: movie.vote_average,
        genre_ids: movie.genre_ids,
        addedAt: new Date().toISOString()
      };
      
      const updatedWatchlist = [movieToAdd, ...watchlist];
      user.watchlist = updatedWatchlist;
      setIsInWatchlist(true);
    }
    
    localStorage.setItem("user", JSON.stringify(user));
  };

  const toggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const favorites = user.favorites || [];
    
    if (isFavorite) {
      // Remove from favorites
      const updatedFavorites = favorites.filter(item => item.id !== movie.id);
      user.favorites = updatedFavorites;
      setIsFavorite(false);
    } else {
      // Add to favorites
      const movieToAdd = {
        id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
        release_date: movie.release_date,
        vote_average: movie.vote_average
      };
      
      const updatedFavorites = [movieToAdd, ...favorites];
      user.favorites = updatedFavorites;
      setIsFavorite(true);
    }
    
    localStorage.setItem("user", JSON.stringify(user));
  };

  const getYear = () => {
    if (!movie.release_date) return '';
    return movie.release_date.split('-')[0];
  };

  const getRatingColor = (rating) => {
    if (rating >= 8) return "bg-green-600";
    if (rating >= 6) return "bg-yellow-600";
    return "bg-red-600";
  };

  return (
    <Link 
      to={`/movie/${movie.id}`}
      className={`relative ${cardSize} rounded-xl overflow-hidden group block`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Movie Poster */}
      <div className="relative w-full h-full">
        <img
          src={
            movie.poster_path
              ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
              : 'https://via.placeholder.com/500x750/1a1a1a/666666?text=No+Image'
          }
          alt={movie.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Rating Badge */}
        {showRating && movie.vote_average > 0 && (
          <div className={`absolute top-3 left-3 ${getRatingColor(movie.vote_average)} text-white px-2 py-1 rounded-full flex items-center gap-1 text-sm font-bold z-10`}>
            <FaStar className="text-xs" />
            <span>{movie.vote_average.toFixed(1)}</span>
          </div>
        )}
        
        {/* Year Badge */}
        {getYear() && (
          <div className="absolute top-3 right-3 bg-black/70 text-white px-2 py-1 rounded-md text-sm">
            {getYear()}
          </div>
        )}
        
        {/* Action Buttons - Show on Hover */}
        <div className={`absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent transition-all duration-300 ${isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <h3 className="text-white font-bold text-lg mb-2 line-clamp-2">
            {movie.title}
          </h3>
          
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <button
                onClick={toggleWatchlist}
                className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors"
                title={isInWatchlist ? "Remove from watchlist" : "Add to watchlist"}
              >
                {isInWatchlist ? (
                  <FaCheck className="text-green-400" />
                ) : (
                  <FaPlus className="text-white" />
                )}
              </button>
              
              <button
                onClick={toggleFavorite}
                className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors"
                title={isFavorite ? "Remove from favorites" : "Add to favorites"}
              >
                {isFavorite ? (
                  <FaHeart className="text-red-500" />
                ) : (
                  <FaRegHeart className="text-white" />
                )}
              </button>
            </div>
            
            <Link
              to={`/movie/${movie.id}`}
              className="p-2 bg-red-600 rounded-full hover:bg-red-700 transition-colors"
              title="View details"
            >
              <FaPlay className="text-white" />
            </Link>
          </div>
        </div>
        
        {/* Quick View Overlay */}
        {isHovered && movie.overview && (
          <div className="absolute inset-0 bg-black/90 p-4 flex flex-col justify-end">
            <p className="text-white text-sm line-clamp-4 mb-4">
              {movie.overview}
            </p>
            <Link
              to={`/movie/${movie.id}`}
              className="w-full bg-red-600 text-white py-2 rounded-lg text-center font-semibold hover:bg-red-700 transition-colors"
            >
              View Details
            </Link>
          </div>
        )}
      </div>
      
      {/* Loading Skeleton (for image loading) */}
      <div className="absolute inset-0 bg-gray-800 animate-pulse hidden" id={`skeleton-${movie.id}`} />
    </Link>
  );
};

// Prop types for better development
MovieCard.defaultProps = {
  showRating: true,
  showWatchlistBtn: true,
  size: "medium"
};

export default MovieCard;