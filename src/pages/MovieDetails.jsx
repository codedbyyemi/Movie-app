import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { 
  FaStar, 
  FaPlay, 
  FaCalendar, 
  FaClock, 
  FaGlobe,
  FaBookmark,
  FaHeart,
  FaShare,
  FaImdb
} from "react-icons/fa";
import { getMovieDetails, getMovieCredits, getSimilarMovies } from "../services/tmdb";
import { useAuth } from "../context/AuthContext";
import { addToWatchlist, removeFromWatchlist } from "../services/movieService";
import MovieCard from "../components/MovieCard";
import Rating from "../components/Rating";

export default function MovieDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [movie, setMovie] = useState(null);
  const [credits, setCredits] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        setLoading(true);
        const [details, movieCredits, similarMovies] = await Promise.all([
          getMovieDetails(id),
          getMovieCredits(id),
          getSimilarMovies(id)
        ]);
        
        setMovie(details);
        setCredits(movieCredits);
        setSimilar(similarMovies);
        
        // Check if movie is in watchlist
        if (user) {
          // Add watchlist check logic here
        }
      } catch (error) {
        console.error("Error fetching movie details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetails();
  }, [id, user]);

  const handleWatchlist = async () => {
    if (!user) {
      alert("Please sign in to add to watchlist");
      return;
    }

    try {
      if (inWatchlist) {
        await removeFromWatchlist(user.uid, id);
        setInWatchlist(false);
      } else {
        await addToWatchlist(user.uid, movie);
        setInWatchlist(true);
      }
    } catch (error) {
      console.error("Error updating watchlist:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Loading movie details...</div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Movie not found</div>
      </div>
    );
  }

  return (
    <div className="bg-black min-h-screen">
      {/* HERO SECTION */}
      <div 
        className="relative h-[70vh] bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.9), transparent), 
                         url(https://image.tmdb.org/t/p/original${movie.backdrop_path})`
        }}
      >
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent h-48" />
      </div>

      {/* MOVIE INFO */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 -mt-32 relative z-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* POSTER */}
          <div className="lg:w-1/3">
            <img 
              src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
              alt={movie.title}
              className="w-full rounded-2xl shadow-2xl"
            />
          </div>

          {/* DETAILS */}
          <div className="lg:w-2/3 text-white">
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <h1 className="text-4xl md:text-5xl font-bold">{movie.title}</h1>
              <span className="text-gray-400">({movie.release_date?.split('-')[0]})</span>
            </div>

            {/* ACTIONS */}
            <div className="flex flex-wrap gap-4 mb-8">
              <Link 
                to={`/watch/${movie.id}`}
                className="flex items-center gap-3 bg-red-600 text-white px-8 py-3 rounded-full 
                         hover:bg-red-700 transition-colors font-semibold"
              >
                <FaPlay /> Watch Trailer
              </Link>
              
              <button
                onClick={handleWatchlist}
                className={`flex items-center gap-3 px-8 py-3 rounded-full font-semibold
                         ${inWatchlist 
                           ? 'bg-yellow-600 text-white' 
                           : 'border-2 border-yellow-600 text-yellow-600 hover:bg-yellow-600 hover:text-white'}`}
              >
                <FaBookmark /> {inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
              </button>

              <button className="flex items-center gap-3 border-2 border-white text-white px-6 py-3 rounded-full 
                               hover:bg-white hover:text-black transition-colors">
                <FaHeart /> Like
              </button>

              <button className="flex items-center gap-3 border-2 border-white text-white px-6 py-3 rounded-full 
                               hover:bg-white hover:text-black transition-colors">
                <FaShare /> Share
              </button>
            </div>

            {/* RATINGS */}
            <div className="flex flex-wrap items-center gap-8 mb-8">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full border-4 border-yellow-500 flex items-center justify-center">
                    <span className="text-2xl font-bold">{movie.vote_average.toFixed(1)}</span>
                  </div>
                  <div className="absolute inset-0 rounded-full border-4 border-transparent 
                                border-t-yellow-500 border-r-yellow-500 animate-spin" 
                       style={{animationDuration: '2s'}} />
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <FaStar className="text-yellow-500" />
                    <span className="text-xl font-bold">TMDB Score</span>
                  </div>
                  <span className="text-gray-400">{movie.vote_count} votes</span>
                </div>
              </div>

              {movie.imdb_id && (
                <a 
                  href={`https://www.imdb.com/title/${movie.imdb_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 bg-yellow-600 text-black px-6 py-3 rounded-lg 
                           hover:bg-yellow-700 transition-colors"
                >
                  <FaImdb size={24} />
                  <span className="font-bold">IMDb</span>
                </a>
              )}
            </div>

            {/* INFO GRID */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
              <div className="flex items-center gap-3">
                <FaCalendar className="text-gray-400" />
                <div>
                  <p className="text-gray-400 text-sm">Release Date</p>
                  <p className="font-semibold">{movie.release_date}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <FaClock className="text-gray-400" />
                <div>
                  <p className="text-gray-400 text-sm">Runtime</p>
                  <p className="font-semibold">{movie.runtime} min</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <FaGlobe className="text-gray-400" />
                <div>
                  <p className="text-gray-400 text-sm">Language</p>
                  <p className="font-semibold">{movie.original_language?.toUpperCase()}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div>
                  <p className="text-gray-400 text-sm">Budget</p>
                  <p className="font-semibold">${(movie.budget / 1000000).toFixed(1)}M</p>
                </div>
              </div>
            </div>

            {/* GENRES */}
            <div className="mb-8">
              <h3 className="text-xl font-bold mb-3">Genres</h3>
              <div className="flex flex-wrap gap-3">
                {movie.genres?.map(genre => (
                  <span 
                    key={genre.id}
                    className="bg-gray-800 text-white px-4 py-2 rounded-full hover:bg-gray-700 transition-colors"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* TABS */}
        <div className="mt-12 border-b border-gray-800">
          <div className="flex space-x-8">
            {['overview', 'cast', 'similar'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-1 font-semibold text-lg border-b-2 transition-colors
                          ${activeTab === tab 
                            ? 'border-red-600 text-white' 
                            : 'border-transparent text-gray-400 hover:text-white'}`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* TAB CONTENT */}
        <div className="py-12">
          {activeTab === 'overview' && (
            <div className="text-white">
              <h3 className="text-2xl font-bold mb-4">Synopsis</h3>
              <p className="text-gray-300 text-lg leading-relaxed">{movie.overview}</p>
              
              {movie.tagline && (
                <blockquote className="mt-8 p-6 border-l-4 border-red-600 bg-gray-900 rounded-r-lg">
                  <p className="text-xl italic text-gray-300">"{movie.tagline}"</p>
                </blockquote>
              )}
            </div>
          )}

          {activeTab === 'cast' && credits && (
            <div>
              <h3 className="text-2xl font-bold mb-6 text-white">Cast</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                {credits.cast?.slice(0, 12).map(person => (
                  <div key={person.id} className="text-center group">
                    <div className="w-32 h-32 mx-auto mb-3 rounded-full overflow-hidden 
                                  border-2 border-transparent group-hover:border-red-600 transition-colors">
                      <img 
                        src={person.profile_path 
                          ? `https://image.tmdb.org/t/p/w200${person.profile_path}`
                          : 'https://via.placeholder.com/200x200?text=No+Image'
                        }
                        alt={person.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h4 className="text-white font-semibold">{person.name}</h4>
                    <p className="text-gray-400 text-sm">{person.character}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'similar' && (
            <div>
              <h3 className="text-2xl font-bold mb-6 text-white">Similar Movies</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {similar.slice(0, 10).map(movie => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* USER RATING */}
        <div className="mt-12 p-8 bg-gray-900 rounded-2xl">
          <h3 className="text-2xl font-bold mb-6 text-white">Rate This Movie</h3>
          <Rating movieId={id} />
        </div>
      </div>
    </div>
  );
}