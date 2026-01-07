// src/components/MovieCard.jsx - UPDATED
import { Link } from "react-router-dom";
import { FaStar, FaPlay } from "react-icons/fa";
import { useState } from "react";

export default function MovieCard({ movie }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      className="group relative bg-gray-900 rounded-lg overflow-hidden hover:scale-105 transition-transform duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Movie Image */}
      <div className="relative h-64">
        <img 
          src={`https://image.tmdb.org/t/p/w500${movie.poster_path || movie.backdrop_path}`}
          alt={movie.title}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = "https://via.placeholder.com/500x750?text=Movie";
          }}
        />
        
        {/* Rating badge */}
        <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm px-3 py-1 rounded-full">
          <div className="flex items-center gap-1">
            <FaStar className="text-yellow-400 text-sm" />
            <span className="text-white font-semibold text-sm">
              {movie.vote_average?.toFixed(1) || "N/A"}
            </span>
          </div>
        </div>

        {/* Play button overlay */}
        <div className={`absolute inset-0 bg-black/60 flex items-center justify-center transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
          <Link 
            to={`/watch/${movie.id}`}
            className="bg-red-600 text-white p-4 rounded-full hover:bg-red-700 transition-colors transform hover:scale-110"
          >
            <FaPlay size={24} />
          </Link>
        </div>
      </div>
      
      {/* Movie Info */}
      <div className="p-4">
        <Link to={`/movie/${movie.id}`} className="block">
          <h3 className="text-white font-bold text-lg truncate hover:text-red-500 transition-colors">
            {movie.title}
          </h3>
        </Link>
        <p className="text-gray-400 text-sm mt-1">
          {movie.release_date ? new Date(movie.release_date).getFullYear() : "N/A"}
        </p>
        
        {/* Quick actions */}
        <div className="flex justify-between items-center mt-3">
          <Link 
            to={`/watch/${movie.id}`}
            className="text-red-500 hover:text-red-400 text-sm font-medium flex items-center gap-1"
          >
            <FaPlay size={12} /> Watch Now
          </Link>
          <button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              // Add to watchlist logic
              const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
              const watchlist = currentUser.watchlist || [];
              
              if (!watchlist.some(item => item.id === movie.id)) {
                const updatedWatchlist = [...watchlist, {
                  id: movie.id,
                  title: movie.title,
                  poster_path: movie.poster_path,
                  overview: movie.overview,
                  release_date: movie.release_date,
                  vote_average: movie.vote_average
                }];
                
                currentUser.watchlist = updatedWatchlist;
                localStorage.setItem("user", JSON.stringify(currentUser));
                alert(`"${movie.title}" added to watchlist!`);
              }
            }}
            className="text-gray-400 hover:text-white text-sm"
          >
            + Watchlist
          </button>
        </div>
      </div>
    </div>
  );
}