// src/pages/Home.jsx - COMPLETE WORKING VERSION
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  FaStar, 
  FaPlay, 
  FaArrowRight,
  FaFire,
  FaFilm,
  FaHistory,
  FaBomb,        // Action
  FaLaugh,       // Comedy
  FaTheaterMasks, // Drama
  FaRobot,       // Sci-Fi
  FaGhost,       // Horror
  FaVideo        // Animation
} from "react-icons/fa";

// Import TMDB service
import { 
  getTrendingMovies, 
  getPopularMovies, 
  getTopRated,
  getNowPlaying 
} from "../services/tmdb";

// Import components
import MovieCard from "../components/MovieCard";
import MovieRow from "../components/MovieRow";

export default function Home() {
  const [trending, setTrending] = useState([]);
  const [popular, setPopular] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [nowPlaying, setNowPlaying] = useState([]);
  const [loading, setLoading] = useState(true);
  const [heroMovie, setHeroMovie] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch all movie data in parallel
        const [
          trendingData,
          popularData,
          topRatedData,
          nowPlayingData
        ] = await Promise.all([
          getTrendingMovies(),
          getPopularMovies(),
          getTopRated(),
          getNowPlaying()
        ]);

        // Set state with the data
        setTrending(trendingData || []);
        setPopular(popularData || []);
        setTopRated(topRatedData || []);
        setNowPlaying(nowPlayingData || []);
        
        // Set hero movie as first trending movie (with backdrop)
        if (trendingData && trendingData.length > 0) {
          const hero = trendingData.find(movie => movie.backdrop_path) || trendingData[0];
          setHeroMovie(hero);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        // Set fallback data
        const fallbackMovies = [
          {
            id: 1,
            title: "The Matrix",
            backdrop_path: "/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
            poster_path: "/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
            vote_average: 8.7,
            release_date: "1999-03-31",
            overview: "A computer hacker learns about the true nature of reality."
          },
          {
            id: 2,
            title: "Inception",
            backdrop_path: "/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
            poster_path: "/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
            vote_average: 8.8,
            release_date: "2010-07-16",
            overview: "A thief who steals corporate secrets through dream-sharing."
          }
        ];
        setTrending(fallbackMovies);
        setPopular(fallbackMovies);
        setTopRated(fallbackMovies);
        setNowPlaying(fallbackMovies);
        setHeroMovie(fallbackMovies[0]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Categories with REAL FontAwesome icons
  const categories = [
    { id: 1, title: "Action", icon: <FaBomb className="text-3xl" />, color: "bg-red-600", genreId: 28 },
    { id: 2, title: "Comedy", icon: <FaLaugh className="text-3xl" />, color: "bg-yellow-500", genreId: 35 },
    { id: 3, title: "Drama", icon: <FaTheaterMasks className="text-3xl" />, color: "bg-blue-600", genreId: 18 },
    { id: 4, title: "Sci-Fi", icon: <FaRobot className="text-3xl" />, color: "bg-purple-600", genreId: 878 },
    { id: 5, title: "Horror", icon: <FaGhost className="text-3xl" />, color: "bg-gray-800", genreId: 27 },
    { id: 6, title: "Animation", icon: <FaVideo className="text-3xl" />, color: "bg-green-500", genreId: 16 },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600 mx-auto"></div>
          <p className="text-white text-xl mt-4">Loading movies...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-black min-h-screen">
      {/* HERO SECTION */}
      {heroMovie && (
        <section 
          className="relative h-[85vh] flex items-end p-6 md:p-12 lg:p-24"
          style={{
            backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.9), rgba(0,0,0,0.4), rgba(0,0,0,0.3)), 
                           url(https://image.tmdb.org/t/p/original${heroMovie.backdrop_path})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="max-w-4xl text-white space-y-6">
            <h1 className="text-4xl md:text-6xl font-bold">{heroMovie.title}</h1>
            
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <FaStar className="text-yellow-400" />
                <span className="font-semibold">{heroMovie.vote_average?.toFixed(1) || "N/A"}/10</span>
              </div>
              <span>•</span>
              <span>{heroMovie.release_date?.split('-')[0] || "N/A"}</span>
              <span>•</span>
              <span>Movie</span>
            </div>

            <p className="text-gray-300 text-lg max-w-2xl">
              {heroMovie.overview?.length > 200 
                ? `${heroMovie.overview.substring(0, 200)}...` 
                : heroMovie.overview || "No description available."}
            </p>

            <div className="flex flex-wrap gap-4">
              <Link 
                to={`/watch/${heroMovie.id}`}
                className="flex items-center gap-3 bg-red-600 text-white px-8 py-3 rounded-full 
                         hover:bg-red-700 transition-colors font-semibold"
              >
                <FaPlay /> Watch Trailer
              </Link>
              <button 
                onClick={() => {
                  // Add to watchlist
                  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
                  const watchlist = currentUser.watchlist || [];
                  
                  if (!watchlist.some(item => item.id === heroMovie.id)) {
                    const updatedWatchlist = [...watchlist, {
                      id: heroMovie.id,
                      title: heroMovie.title,
                      poster_path: heroMovie.poster_path,
                      overview: heroMovie.overview,
                      release_date: heroMovie.release_date,
                      vote_average: heroMovie.vote_average
                    }];
                    
                    currentUser.watchlist = updatedWatchlist;
                    localStorage.setItem("user", JSON.stringify(currentUser));
                    alert("Added to watchlist!");
                  }
                }}
                className="flex items-center gap-3 bg-white/20 text-white px-8 py-3 rounded-full 
                         hover:bg-white/30 transition-colors font-semibold backdrop-blur"
              >
                + Add to Watchlist
              </button>
            </div>
          </div>
        </section>
      )}

      {/* CATEGORIES */}
      <section className="px-6 md:px-12 py-12">
        <h2 className="text-white text-2xl font-bold mb-6">Browse by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map(cat => (
            <Link 
              key={cat.id}
              to={`/search?genre=${cat.genreId}`}
              className={`${cat.color} p-6 rounded-xl text-center cursor-pointer 
                        hover:scale-105 transition-transform duration-300`}
            >
              <div className="flex justify-center mb-3 text-white">
                {cat.icon}
              </div>
              <h3 className="text-white font-semibold">{cat.title}</h3>
            </Link>
          ))}
        </div>
      </section>

      {/* TRENDING MOVIES */}
      <section className="px-6 md:px-12 py-12">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <FaFire className="text-red-500 text-2xl" />
            <h2 className="text-white text-2xl font-bold">Trending Now</h2>
          </div>
          <Link 
            to="/search?filter=trending"
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            View All <FaArrowRight />
          </Link>
        </div>
        {trending.length > 0 ? (
          <MovieRow movies={trending.slice(0, 10)} />
        ) : (
          <p className="text-gray-500 text-center py-8">No trending movies available.</p>
        )}
      </section>

      {/* POPULAR MOVIES */}
      <section className="px-6 md:px-12 py-12">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <FaFilm className="text-blue-500 text-2xl" />
            <h2 className="text-white text-2xl font-bold">Popular Movies</h2>
          </div>
          <Link 
            to="/search?filter=popular"
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            View All <FaArrowRight />
          </Link>
        </div>
        {popular.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {popular.slice(0, 10).map(movie => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No popular movies available.</p>
        )}
      </section>

      {/* TOP RATED */}
      <section className="px-6 md:px-12 py-12">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <FaStar className="text-yellow-500 text-2xl" />
            <h2 className="text-white text-2xl font-bold">Top Rated</h2>
          </div>
          <Link 
            to="/search?filter=top_rated"
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            View All <FaArrowRight />
          </Link>
        </div>
        {topRated.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {topRated.slice(0, 10).map(movie => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No top rated movies available.</p>
        )}
      </section>

      {/* NOW PLAYING */}
      <section className="px-6 md:px-12 py-12">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <FaHistory className="text-green-500 text-2xl" />
            <h2 className="text-white text-2xl font-bold">Now in Theaters</h2>
          </div>
          <Link 
            to="/search?filter=now_playing"
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            View All <FaArrowRight />
          </Link>
        </div>
        {nowPlaying.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {nowPlaying.slice(0, 10).map(movie => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No movies currently in theaters.</p>
        )}
      </section>

      {/* CTA SECTION */}
      <section className="px-6 md:px-12 py-20 text-center bg-gradient-to-r from-gray-900 to-black">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-white text-3xl font-bold mb-4">
            Start Your Movie Journey Today
          </h2>
          <p className="text-gray-400 mb-8">
            Discover thousands of movies, create your watchlist, and get personalized recommendations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/search"
              className="bg-red-600 text-white px-8 py-3 rounded-full hover:bg-red-700 
                       transition-colors font-semibold"
            >
              Explore All Movies
            </Link>
            <Link 
              to="/watchlist"
              className="border-2 border-red-600 text-red-600 px-8 py-3 rounded-full 
                       hover:bg-red-600 hover:text-white transition-colors font-semibold"
            >
              Go to Watchlist
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}