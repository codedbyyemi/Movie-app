import { Link } from "react-router-dom";
import { FaStar, FaPlay, FaBookmark } from "react-icons/fa";

export default function MovieCard({ movie }) {
  return (
    <div className="group relative">
      <Link to={`/movie/${movie.id}`}>
        {/* IMAGE */}
        <div className="relative overflow-hidden rounded-xl">
          <img
            src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
            alt={movie.title}
            className="w-full h-80 object-cover group-hover:scale-110 transition-transform duration-300"
          />
          
          {/* OVERLAY */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent 
                        opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <button className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center 
                               mx-auto mb-4 hover:bg-red-700 transition-colors">
                <FaPlay className="text-white ml-1" />
              </button>
            </div>
          </div>

          {/* BADGES */}
          <div className="absolute top-3 left-3">
            <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
              HD
            </span>
          </div>

          {/* BOOKMARK */}
          <button className="absolute top-3 right-3 w-8 h-8 bg-black/50 rounded-full 
                           flex items-center justify-center hover:bg-black/70 transition-colors">
            <FaBookmark className="text-white" />
          </button>
        </div>

        {/* INFO */}
        <div className="mt-4">
          <h3 className="text-white font-semibold truncate">{movie.title}</h3>
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-2">
              <FaStar className="text-yellow-500" />
              <span className="text-gray-300 text-sm">
                {movie.vote_average?.toFixed(1)}
              </span>
            </div>
            <span className="text-gray-400 text-sm">
              {movie.release_date?.split('-')[0]}
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}