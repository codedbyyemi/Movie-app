// src/pages/MovieDetails.jsx - COMPLETE UPDATED VERSION WITH WATCH BUTTON
import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { 
  getMovieDetails, 
  getMovieVideos, 
  getSimilarMovies,
  getRecommendations 
} from "../services/tmdb";
import MovieCard from "../components/MovieCard";
import MovieRow from "../components/MovieRow";
import { 
  FaStar, FaPlay, FaCalendar, FaClock, FaGlobe, 
  FaMoneyBill, FaTag, FaArrowLeft, FaPlus, FaCheck,
  FaHeart, FaRegHeart, FaShare, FaImdb, FaHome,
  FaUserFriends, FaFilm, FaVideo
} from "react-icons/fa";

export default function MovieDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [videos, setVideos] = useState([]);
  const [similarMovies, setSimilarMovies] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const fetchMovieData = async () => {
      try {
        setLoading(true);
        
        const [details, movieVideos, similar, recommended] = await Promise.all([
          getMovieDetails(id),
          getMovieVideos(id),
          getSimilarMovies(id),
          getRecommendations(id)
        ]);

        setMovie(details);
        setVideos(movieVideos);
        setSimilarMovies(similar);
        setRecommendations(recommended);

        // Check if movie is in watchlist and favorites
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        const watchlist = user.watchlist || [];
        const favorites = user.favorites || [];
        
        setIsInWatchlist(watchlist.some(item => item.id === parseInt(id)));
        setIsFavorite(favorites.some(item => item.id === parseInt(id)));
      } catch (error) {
        console.error("Error fetching movie details:", error);
        navigate('/404');
      } finally {
        setLoading(false);
      }
    };

    fetchMovieData();
  }, [id, navigate]);

  const toggleWatchlist = () => {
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
        addedAt: new Date().toISOString()
      };
      
      const updatedWatchlist = [movieToAdd, ...watchlist];
      user.watchlist = updatedWatchlist;
      setIsInWatchlist(true);
    }
    
    localStorage.setItem("user", JSON.stringify(user));
  };

  const toggleFavorite = () => {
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

  const getTrailer = () => {
    return videos.find(video => 
      video.type === 'Trailer' && video.site === 'YouTube'
    ) || videos[0];
  };

  const formatCurrency = (amount) => {
    if (!amount) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatRuntime = (minutes) => {
    if (!minutes) return 'N/A';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-red-600 mx-auto"></div>
          <p className="text-white text-xl mt-4">Loading movie details...</p>
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🎬</div>
          <h2 className="text-2xl font-bold text-white mb-2">Movie Not Found</h2>
          <p className="text-gray-400 mb-6">The movie you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/')}
            className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const trailer = getTrailer();

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Backdrop Hero Section */}
      <div className="relative h-[70vh]">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.9)),
                            url(https://image.tmdb.org/t/p/original${movie.backdrop_path})`,
          }}
        />
        
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-6 left-6 z-10 bg-black/50 text-white p-3 rounded-full 
                   hover:bg-black/70 transition-colors backdrop-blur-sm"
        >
          <FaArrowLeft />
        </button>

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
        
        {/* Movie Info */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row items-start md:items-end gap-8">
              {/* Poster */}
              <div className="w-48 h-72 rounded-xl overflow-hidden shadow-2xl flex-shrink-0">
                <img
                  src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                  alt={movie.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Details */}
              <div className="flex-1">
                <h1 className="text-4xl md:text-5xl font-bold mb-2">{movie.title}</h1>
                <p className="text-gray-300 text-lg mb-4">{movie.tagline}</p>
                
                <div className="flex flex-wrap items-center gap-4 mb-6">
                  <div className="flex items-center gap-2">
                    <FaStar className="text-yellow-400" />
                    <span className="font-bold">{movie.vote_average.toFixed(1)}</span>
                    <span className="text-gray-400">({movie.vote_count} votes)</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <FaCalendar className="text-gray-400" />
                    <span>{movie.release_date?.split('-')[0]}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <FaClock className="text-gray-400" />
                    <span>{formatRuntime(movie.runtime)}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <FaGlobe className="text-gray-400" />
                    <span>{movie.original_language?.toUpperCase()}</span>
                  </div>
                </div>

                {/* Action Buttons - UPDATED WITH WATCH BUTTON */}
                <div className="flex flex-wrap gap-3 mb-6">
                  {/* WATCH NOW BUTTON - MAIN ACTION */}
                  <button
                    onClick={() => navigate(`/watch/${movie.id}`)}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg 
                             transition-colors font-semibold"
                  >
                    <FaVideo /> Watch Now
                  </button>
                  
                  {/* TRAILER BUTTON */}
                  {trailer && (
                    <a
                      href={`https://www.youtube.com/watch?v=${trailer.key}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 bg-red-600 text-white px-6 py-3 rounded-lg 
                               hover:bg-red-700 transition-colors font-semibold"
                    >
                      <FaPlay /> Watch Trailer
                    </a>
                  )}
                  
                  {/* WATCHLIST BUTTON */}
                  <button
                    onClick={toggleWatchlist}
                    className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-colors ${
                      isInWatchlist
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm'
                    }`}
                  >
                    {isInWatchlist ? <FaCheck /> : <FaPlus />}
                    {isInWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
                  </button>
                  
                  {/* FAVORITE BUTTON */}
                  <button
                    onClick={toggleFavorite}
                    className={`p-3 rounded-lg transition-colors ${
                      isFavorite
                        ? 'bg-red-500 hover:bg-red-600 text-white'
                        : 'bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm'
                    }`}
                    title={isFavorite ? "Remove from favorites" : "Add to favorites"}
                  >
                    {isFavorite ? <FaHeart /> : <FaRegHeart />}
                  </button>
                  
                  {/* SHARE BUTTON */}
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.href);
                      alert('Link copied to clipboard!');
                    }}
                    className="p-3 bg-white/20 rounded-lg hover:bg-white/30 transition-colors backdrop-blur-sm"
                    title="Share movie"
                  >
                    <FaShare />
                  </button>
                </div>

                {/* Genres */}
                <div className="flex flex-wrap gap-2">
                  {movie.genres?.map(genre => (
                    <Link
                      key={genre.id}
                      to={`/search?genre=${genre.id}`}
                      className="px-3 py-1 bg-gray-800 rounded-full text-sm hover:bg-gray-700 transition-colors"
                    >
                      {genre.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Tabs */}
        <div className="border-b border-gray-800 mb-8">
          <div className="flex space-x-8">
            {['overview', 'cast', 'videos', 'details'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-4 px-1 font-medium capitalize transition-colors ${
                  activeTab === tab
                    ? 'text-white border-b-2 border-red-600'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="mb-12">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <h3 className="text-2xl font-bold mb-4">Overview</h3>
                <p className="text-gray-300 leading-relaxed">{movie.overview}</p>
                
                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                  <div className="bg-gray-900/50 p-4 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <FaMoneyBill className="text-green-400" />
                      <h4 className="font-semibold">Budget</h4>
                    </div>
                    <p className="text-xl font-bold">{formatCurrency(movie.budget)}</p>
                  </div>
                  
                  <div className="bg-gray-900/50 p-4 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <FaMoneyBill className="text-green-400" />
                      <h4 className="font-semibold">Revenue</h4>
                    </div>
                    <p className="text-xl font-bold">{formatCurrency(movie.revenue)}</p>
                  </div>
                  
                  <div className="bg-gray-900/50 p-4 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <FaTag className="text-blue-400" />
                      <h4 className="font-semibold">Status</h4>
                    </div>
                    <p className="text-xl font-bold">{movie.status}</p>
                  </div>
                  
                  <div className="bg-gray-900/50 p-4 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <FaHome className="text-purple-400" />
                      <h4 className="font-semibold">Production</h4>
                    </div>
                    <p className="text-lg font-bold line-clamp-1">
                      {movie.production_companies?.[0]?.name || 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-2xl font-bold mb-4">Cast</h3>
                <div className="space-y-4">
                  {movie.credits?.cast?.slice(0, 5).map(person => (
                    <div key={person.id} className="flex items-center gap-3">
                      <img
                        src={
                          person.profile_path
                            ? `https://image.tmdb.org/t/p/w200${person.profile_path}`
                            : 'https://via.placeholder.com/200x300/333/666?text=No+Image'
                        }
                        alt={person.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-semibold">{person.name}</p>
                        <p className="text-gray-400 text-sm">{person.character}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Link
                  to={`/movie/${movie.id}/cast`}
                  className="inline-block mt-4 text-red-400 hover:text-red-300 text-sm"
                >
                  View Full Cast →
                </Link>
              </div>
            </div>
          )}
          
          {activeTab === 'cast' && (
            <div>
              <h3 className="text-2xl font-bold mb-6">Cast & Crew</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                {movie.credits?.cast?.map(person => (
                  <div key={person.id} className="text-center">
                    <img
                      src={
                        person.profile_path
                          ? `https://image.tmdb.org/t/p/w300${person.profile_path}`
                          : 'https://via.placeholder.com/300x450/333/666?text=No+Image'
                      }
                      alt={person.name}
                      className="w-full h-64 object-cover rounded-xl mb-3"
                    />
                    <p className="font-semibold">{person.name}</p>
                    <p className="text-gray-400 text-sm">{person.character}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {activeTab === 'videos' && (
            <div>
              <h3 className="text-2xl font-bold mb-6">Videos & Trailers</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {videos.map(video => (
                  <div key={video.id} className="bg-gray-900/50 rounded-xl overflow-hidden">
                    <div className="aspect-video bg-black">
                      <iframe
                        src={`https://www.youtube.com/embed/${video.key}`}
                        title={video.name}
                        className="w-full h-full"
                        allowFullScreen
                      />
                    </div>
                    <div className="p-4">
                      <h4 className="font-semibold mb-1">{video.name}</h4>
                      <p className="text-gray-400 text-sm">
                        {video.type} • {video.site}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {activeTab === 'details' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="text-xl font-bold mb-4">Production Details</h4>
                <div className="space-y-4">
                  <div>
                    <p className="text-gray-400">Production Companies</p>
                    <p className="font-semibold">
                      {movie.production_companies?.map(company => company.name).join(', ')}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400">Production Countries</p>
                    <p className="font-semibold">
                      {movie.production_countries?.map(country => country.name).join(', ')}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400">Spoken Languages</p>
                    <p className="font-semibold">
                      {movie.spoken_languages?.map(lang => lang.english_name).join(', ')}
                    </p>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="text-xl font-bold mb-4">Technical Details</h4>
                <div className="space-y-4">
                  <div>
                    <p className="text-gray-400">Original Title</p>
                    <p className="font-semibold">{movie.original_title}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Release Date</p>
                    <p className="font-semibold">
                      {new Date(movie.release_date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400">IMDB ID</p>
                    <a
                      href={`https://www.imdb.com/title/${movie.imdb_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-red-400 hover:text-red-300 flex items-center gap-1"
                    >
                      <FaImdb className="text-xl" /> {movie.imdb_id}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Similar Movies */}
        {similarMovies.length > 0 && (
          <MovieRow
            title="Similar Movies"
            subtitle="If you liked this, you might also enjoy"
            movies={similarMovies.slice(0, 10)}
            showViewAll={similarMovies.length > 10}
            viewAllLink={`/movie/${movie.id}/similar`}
            rowId="similar-movies"
          />
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <MovieRow
            title="Recommended For You"
            subtitle="Based on this movie"
            movies={recommendations.slice(0, 10)}
            showViewAll={recommendations.length > 10}
            viewAllLink={`/movie/${movie.id}/recommendations`}
            rowId="recommended-movies"
          />
        )}
      </div>
    </div>
  );
}