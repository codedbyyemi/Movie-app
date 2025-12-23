import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  FaStar, 
  FaPlay, 
  FaArrowRight,
  FaFire,
  FaFilm,
  FaTv,
  FaHistory 
} from "react-icons/fa";
import { 
  getTrendingMovies, 
  getPopularMovies, 
  getTopRated,
  getNowPlaying 
} from "../services/tmdb";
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

        setTrending(trendingData);
        setPopular(popularData);
        setTopRated(topRatedData);
        setNowPlaying(nowPlayingData);
        
        // Set hero movie as first trending movie
        if (trendingData.length > 0) {
          setHeroMovie(trendingData[0]);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const categories = [
    { id: 1, title: "Action", icon: "🔥", color: "bg-red-600" },
    { id: 2, title: "Comedy", icon: "😄", color: "bg-yellow-500" },
    { id: 3, title: "Drama", icon: "🎭", color: "bg-blue-600" },
    { id: 4, title: "Sci-Fi", icon: "🚀", color: "bg-purple-600" },
    { id: 5, title: "Horror", icon: "👻", color: "bg-gray-800" },
    { id: 6, title: "Animation", icon: "🎬", color: "bg-green-500" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="bg-black">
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
                <span className="font-semibold">{heroMovie.vote_average.toFixed(1)}</span>
              </div>
              <span>•</span>
              <span>{heroMovie.release_date?.split('-')[0]}</span>
              <span>•</span>
              <span>{Math.floor(heroMovie.runtime / 60)}h {heroMovie.runtime % 60}m</span>
            </div>

            <p className="text-gray-300 text-lg max-w-2xl">{heroMovie.overview}</p>

            <div className="flex flex-wrap gap-4">
              <Link 
                to={`/watch/${heroMovie.id}`}
                className="flex items-center gap-3 bg-red-600 text-white px-8 py-3 rounded-full 
                         hover:bg-red-700 transition-colors font-semibold"
              >
                <FaPlay /> Watch Now
              </Link>
              <Link 
                to={`/movie/${heroMovie.id}`}
                className="flex items-center gap-3 bg-white/20 text-white px-8 py-3 rounded-full 
                         hover:bg-white/30 transition-colors font-semibold backdrop-blur"
              >
                More Info
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CATEGORIES */}
      <section className="px-6 md:px-12 py-12">
        <h2 className="text-white text-2xl font-bold mb-6">Browse by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map(cat => (
            <div 
              key={cat.id}
              className={`${cat.color} p-6 rounded-xl text-center cursor-pointer 
                        hover:scale-105 transition-transform`}
            >
              <div className="text-3xl mb-2">{cat.icon}</div>
              <h3 className="text-white font-semibold">{cat.title}</h3>
            </div>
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
        <MovieRow movies={trending.slice(0, 10)} />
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
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {popular.slice(0, 10).map(movie => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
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
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {topRated.slice(0, 10).map(movie => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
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
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {nowPlaying.slice(0, 10).map(movie => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="px-6 md:px-12 py-20 text-center bg-gradient-to-r from-gray-900 to-black">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-white text-3xl font-bold mb-4">
            Start Your Movie Journey Today
          </h2>
          <p className="text-gray-400 mb-8">
            Join thousands of movie lovers discovering new films every day. 
            Create your watchlist, rate movies, and get personalized recommendations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/search"
              className="bg-red-600 text-white px-8 py-3 rounded-full hover:bg-red-700 
                       transition-colors font-semibold"
            >
              Explore Movies
            </Link>
            <Link 
              to="/watchlist"
              className="border-2 border-red-600 text-red-600 px-8 py-3 rounded-full 
                       hover:bg-red-600 hover:text-white transition-colors font-semibold"
            >
              View Watchlist
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}