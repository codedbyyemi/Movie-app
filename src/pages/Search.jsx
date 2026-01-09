// src/pages/Search.jsx - FIXED FOR LETTER SEARCH
import { useState, useEffect, useRef } from "react";
import { useSearchParams, useLocation, Link } from "react-router-dom";
import { 
  searchMovies, 
  getGenres, 
  getPopularMovies,
  getMoviesByGenre,
  getTrendingMovies,
  getTopRated,
  getNowPlaying
} from "../services/tmdb";
import MovieCard from "../components/MovieCard";
import MovieRow from "../components/MovieRow";
import { 
  FaFire, FaStar, FaFilm, FaHistory,
  FaBomb, FaLaugh, FaTheaterMasks, FaRobot,
  FaGhost, FaVideo, FaHeart, FaMagic,
  FaQuestion, FaGlobe, FaMask, FaCarCrash,
  FaSearch, FaFilter, FaTimes, FaArrowRight
} from "react-icons/fa";

export default function Search() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [selectedGenre, setSelectedGenre] = useState(searchParams.get("genre") || "");
  const [activeFilter, setActiveFilter] = useState(searchParams.get("filter") || "");
  const [isExploreMode, setIsExploreMode] = useState(false);
  
  // State for different sections
  const [genreSections, setGenreSections] = useState({});
  const [popularMovies, setPopularMovies] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [topRatedMovies, setTopRatedMovies] = useState([]);
  const [nowPlayingMovies, setNowPlayingMovies] = useState([]);

  // Cache for A-Z results - key is letter, value is movie array
  const [moviesCache, setMoviesCache] = useState({});
  const searchTimeoutRef = useRef(null);

  // Genre icon and color mappings
  const genreIcons = {
    28: <FaBomb className="text-2xl" />,
    35: <FaLaugh className="text-2xl" />,
    18: <FaTheaterMasks className="text-2xl" />,
    878: <FaRobot className="text-2xl" />,
    27: <FaGhost className="text-2xl" />,
    16: <FaVideo className="text-2xl" />,
    10749: <FaHeart className="text-2xl" />,
    14: <FaMagic className="text-2xl" />,
    9648: <FaQuestion className="text-2xl" />,
    36: <FaGlobe className="text-2xl" />,
    80: <FaMask className="text-2xl" />,
    53: <FaCarCrash className="text-2xl" />,
  };

  const genreColors = {
    28: "bg-gradient-to-br from-red-600 to-red-800",
    35: "bg-gradient-to-br from-yellow-500 to-yellow-700",
    18: "bg-gradient-to-br from-blue-600 to-blue-800",
    878: "bg-gradient-to-br from-purple-600 to-purple-800",
    27: "bg-gradient-to-br from-gray-800 to-black",
    16: "bg-gradient-to-br from-green-500 to-green-700",
    10749: "bg-gradient-to-br from-pink-500 to-pink-700",
    14: "bg-gradient-to-br from-indigo-500 to-indigo-700",
    9648: "bg-gradient-to-br from-gray-600 to-gray-800",
    36: "bg-gradient-to-br from-amber-700 to-amber-900",
    80: "bg-gradient-to-br from-gray-700 to-gray-900",
    53: "bg-gradient-to-br from-red-800 to-red-900",
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        const searchQuery = searchParams.get("q") || "";
        const genreId = searchParams.get("genre") || "";
        const filter = searchParams.get("filter") || "";

        setQuery(searchQuery);
        setSelectedGenre(genreId);
        setActiveFilter(filter);

        // Determine if we're in explore mode
        const isExploring = !searchQuery.trim() && !filter && !genreId;
        setIsExploreMode(isExploring);

        // Load genres
        const genresData = await getGenres();
        setGenres(genresData || []);

        if (searchQuery) {
          // If it's a single letter, show movies starting with that letter
          if (searchQuery.length === 1 && /^[A-Za-z]$/.test(searchQuery)) {
            await handleLetterSearch(searchQuery);
          } else {
            // Regular search for movie names
            const result = await searchMovies(searchQuery);
            setMovies(result?.results || []);
          }
        } 
        else if (genreId) {
          // Show specific genre
          const genreMovies = await getMoviesByGenre(genreId);
          setMovies(genreMovies || []);
        }
        else if (filter) {
          // Show filtered results
          await handleFilterClick(filter);
        }
        else {
          // Explore mode - load everything
          await loadExploreData();
        }
      } catch (error) {
        console.error("Error loading data:", error);
        setMovies([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [searchParams, location]);

  // Handle live search as user types
  const handleQueryChange = async (newQuery) => {
    setQuery(newQuery);
    
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Set new timeout for debouncing
    searchTimeoutRef.current = setTimeout(async () => {
      if (!newQuery.trim()) {
        // Empty search - show popular movies
        setIsExploreMode(true);
        setSelectedGenre("");
        setActiveFilter("");
        setMovies(popularMovies);
        return;
      }
      
      setLoading(true);
      setIsExploreMode(false);
      
      // If it's a single letter (A-Z), show movies starting with that letter
      if (newQuery.length === 1 && /^[A-Za-z]$/.test(newQuery)) {
        await handleLetterSearch(newQuery);
      } 
      // If it's multiple letters, search for movies
      else {
        const result = await searchMovies(newQuery);
        setMovies(result || []);
      }
      
      setLoading(false);
    }, 300); // 300ms debounce
  };

  // FIXED: Handle letter search (when user types a single letter)
  const handleLetterSearch = async (letter) => {
    const uppercaseLetter = letter.toUpperCase();
    
    // Check cache first
    if (moviesCache[uppercaseLetter]) {
      console.log(`Using cached results for letter: ${uppercaseLetter}`);
      setMovies(moviesCache[uppercaseLetter]);
      return;
    }
    
    try {
      // Fetch movies that might start with this letter
      // We'll search for movies with the letter as first character
      const searchResults = [];
      
      // Search with different patterns to get more results
      const patterns = [
        `${letter}`,           // Basic search
        `${letter} `,          // Letter with space (for movies starting with the letter)
        `${letter.toUpperCase()}`  // Uppercase version
      ];
      
      // Try different search patterns
      for (const pattern of patterns) {
        try {
          const result = await searchMovies(pattern);
          if (result?.results) {
            searchResults.push(...result.results);
          }
        } catch (error) {
          console.error(`Error searching with pattern "${pattern}":`, error);
        }
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      // Filter movies that actually start with the letter
      const filteredMovies = searchResults.filter(movie => {
        if (!movie.title) return false;
        const firstLetter = movie.title.charAt(0).toUpperCase();
        return firstLetter === uppercaseLetter;
      });
      
      // Remove duplicates by movie ID
      const uniqueMovies = Array.from(new Map(filteredMovies.map(movie => [movie.id, movie])).values());
      
      console.log(`Found ${uniqueMovies.length} movies starting with ${uppercaseLetter}`);
      
      // Cache the results
      if (uniqueMovies.length > 0) {
        setMoviesCache(prev => ({
          ...prev,
          [uppercaseLetter]: uniqueMovies
        }));
      }
      
      setMovies(uniqueMovies);
      
    } catch (error) {
      console.error("Error in letter search:", error);
      
      // Fallback: show popular movies starting with the letter
      try {
        const popular = await getPopularMovies();
        const filteredPopular = popular.filter(movie => {
          if (!movie.title) return false;
          const firstLetter = movie.title.charAt(0).toUpperCase();
          return firstLetter === uppercaseLetter;
        });
        
        if (filteredPopular.length > 0) {
          setMovies(filteredPopular);
          
          // Cache these results too
          setMoviesCache(prev => ({
            ...prev,
            [uppercaseLetter]: filteredPopular
          }));
        } else {
          setMovies([]);
        }
      } catch (fallbackError) {
        console.error("Fallback search also failed:", fallbackError);
        setMovies([]);
      }
    }
  };

  // Enhanced letter search with pagination support
  const searchMoviesByFirstLetter = async (letter, page = 1) => {
    const uppercaseLetter = letter.toUpperCase();
    
    try {
      // Use discover endpoint with filtering by popularity
      const response = await fetch(
        `https://api.themoviedb.org/3/discover/movie?api_key=${process.env.REACT_APP_TMDB_API_KEY}&page=${page}&sort_by=popularity.desc`
      );
      
      const data = await response.json();
      const allMovies = data.results || [];
      
      // Filter movies starting with the letter
      const filteredMovies = allMovies.filter(movie => {
        if (!movie.title) return false;
        const firstLetter = movie.title.charAt(0).toUpperCase();
        return firstLetter === uppercaseLetter;
      });
      
      return filteredMovies;
      
    } catch (error) {
      console.error("Error in enhanced letter search:", error);
      return [];
    }
  };

  const loadExploreData = async () => {
    try {
      const [
        popularData,
        trendingData,
        topRatedData,
        nowPlayingData
      ] = await Promise.all([
        getPopularMovies(),
        getTrendingMovies(),
        getTopRated(),
        getNowPlaying()
      ]);

      setPopularMovies(popularData || []);
      setTrendingMovies(trendingData || []);
      setTopRatedMovies(topRatedData || []);
      setNowPlayingMovies(nowPlayingData || []);
      setMovies(popularData || []);

      const keyGenres = [28, 35, 18, 878, 27, 16, 10749, 14];
      const genrePromises = keyGenres.map(genreId => 
        getMoviesByGenre(genreId).then(movies => ({ genreId, movies }))
      );

      const genreResults = await Promise.all(genrePromises);
      const sections = {};
      genreResults.forEach(({ genreId, movies }) => {
        sections[genreId] = movies?.slice(0, 8) || [];
      });
      
      setGenreSections(sections);
    } catch (error) {
      console.error("Error loading explore data:", error);
    }
  };

  const handleSearch = async (searchQuery) => {
    if (!searchQuery.trim()) {
      setIsExploreMode(true);
      setSelectedGenre("");
      setActiveFilter("");
      setMovies(popularMovies);
      return;
    }

    try {
      setLoading(true);
      setIsExploreMode(false);
      
      // If it's a single letter, use letter search
      if (searchQuery.length === 1 && /^[A-Za-z]$/.test(searchQuery)) {
        await handleLetterSearch(searchQuery);
      } else {
        // Regular search
        const result = await searchMovies(searchQuery);
        setMovies(result || []);
      }
    } catch (error) {
      console.error("Search error:", error);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  const handleGenreClick = async (genreId) => {
    if (!genreId) {
      setIsExploreMode(true);
      setSelectedGenre("");
      setActiveFilter("");
      setMovies(popularMovies);
      return;
    }

    try {
      setLoading(true);
      setSelectedGenre(genreId);
      setActiveFilter("");
      setIsExploreMode(false);
      setQuery("");
      
      const genreMovies = await getMoviesByGenre(genreId);
      setMovies(genreMovies || []);
    } catch (error) {
      console.error("Genre filter error:", error);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterClick = async (filterType) => {
    try {
      setLoading(true);
      setSelectedGenre("");
      setActiveFilter(filterType);
      setIsExploreMode(false);
      setQuery("");
      
      let filteredMovies = [];
      switch (filterType) {
        case 'trending':
          filteredMovies = trendingMovies.length > 0 
            ? trendingMovies 
            : await getTrendingMovies();
          break;
        case 'popular':
          filteredMovies = popularMovies.length > 0 
            ? popularMovies 
            : await getPopularMovies();
          break;
        case 'top_rated':
          filteredMovies = topRatedMovies.length > 0 
            ? topRatedMovies 
            : await getTopRated();
          break;
        case 'now_playing':
          filteredMovies = nowPlayingMovies.length > 0 
            ? nowPlayingMovies 
            : await getNowPlaying();
          break;
        default:
          filteredMovies = popularMovies;
      }
      
      setMovies(filteredMovies || []);
    } catch (error) {
      console.error("Filter error:", error);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  const getGenreName = (id) => {
    const genre = genres.find(g => g.id === parseInt(id));
    return genre ? genre.name : `Genre ${id}`;
  };

  const getPageTitle = () => {
    if (query) {
      if (query.length === 1 && /^[A-Za-z]$/.test(query)) {
        return `Movies Starting with "${query.toUpperCase()}"`;
      }
      return `Search: "${query}"`;
    }
    if (selectedGenre) return `Explore ${getGenreName(selectedGenre)} Movies`;
    if (activeFilter) {
      switch(activeFilter) {
        case 'trending': return 'Trending Movies';
        case 'popular': return 'Popular Movies';
        case 'top_rated': return 'Top Rated Movies';
        case 'now_playing': return 'Now Playing';
        default: return 'Movies';
      }
    }
    return 'Explore Movies';
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* HEADER */}
      <div className="p-6 md:p-12 bg-gradient-to-b from-gray-900 to-black">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-3">
            {getPageTitle()}
          </h1>
          <p className="text-gray-400 text-lg mb-8">
            {query 
              ? query.length === 1 && /^[A-Za-z]$/.test(query)
                ? `Movies starting with the letter "${query.toUpperCase()}"`
                : `Found ${movies.length} results for "${query}"`
              : isExploreMode 
              ? "Browse through thousands of movies across all genres"
              : `Discover amazing ${selectedGenre ? getGenreName(selectedGenre).toLowerCase() : ''} movies`
            }
          </p>

          {/* SEARCH BAR */}
          <div className="max-w-3xl mb-8">
            <div className="relative">
              <FaSearch className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
              <input
                type="text"
                placeholder="Type any letter (A-Z) or movie name..."
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch(query)}
                className="w-full bg-gray-800 text-white pl-14 pr-12 py-4 rounded-xl 
                         border border-gray-700 focus:outline-none focus:border-red-500 
                         text-lg placeholder-gray-500"
              />
              {query && (
                <button
                  onClick={() => handleQueryChange("")}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  <FaTimes />
                </button>
              )}
            </div>
          </div>

          {/* GENRE FILTER TABS */}
          <div className="mb-2">
            <div className="flex items-center gap-3 mb-4">
              <FaFilter className="text-gray-400" />
              <h3 className="font-semibold text-lg">Quick Filters</h3>
            </div>
            <div className="overflow-x-auto pb-4">
              <div className="flex gap-3 min-w-max">
                {/* All Movies */}
                <button
                  onClick={() => handleGenreClick("")}
                  className={`flex items-center gap-3 px-5 py-3 rounded-xl whitespace-nowrap transition-all ${
                    !selectedGenre && !activeFilter && !query && isExploreMode
                      ? "bg-red-600 text-white" 
                      : "bg-gray-800 text-gray-300 hover:bg-gray-700"
                  }`}
                >
                  <FaFilm /> All Movies
                </button>
                
                {/* Popular Genres */}
                {genres.slice(0, 10).map(genre => (
                  <button
                    key={genre.id}
                    onClick={() => handleGenreClick(genre.id)}
                    className={`flex items-center gap-3 px-5 py-3 rounded-xl whitespace-nowrap transition-all ${
                      selectedGenre === genre.id.toString()
                        ? `${genreColors[genre.id] || 'bg-red-600'} text-white`
                        : "bg-gray-800 text-gray-300 hover:bg-gray-700"
                    }`}
                  >
                    {genreIcons[genre.id] || <FaQuestion />}
                    {genre.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="max-w-7xl mx-auto p-6">
        {isExploreMode && !selectedGenre && !activeFilter && !query ? (
          // EXPLORE MODE - SHOW ALL SECTIONS
          <>
            {/* GENRE SECTIONS */}
            {Object.entries(genreSections).map(([genreId, genreMovies]) => (
              genreMovies?.length > 0 && (
                <section key={genreId} className="mb-12">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className={`${genreColors[genreId] || 'bg-red-600'} p-3 rounded-xl`}>
                        {genreIcons[genreId] || <FaQuestion className="text-2xl" />}
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold">{getGenreName(genreId)} Movies</h2>
                        <p className="text-gray-400 text-sm">Top picks in this genre</p>
                      </div>
                    </div>
                    <Link 
                      to={`/search?genre=${genreId}`}
                      className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                    >
                      View All <FaArrowRight />
                    </Link>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {genreMovies.map(movie => (
                      <MovieCard key={movie.id} movie={movie} />
                    ))}
                  </div>
                </section>
              )
            ))}

            {/* TRENDING SECTION */}
            {trendingMovies.length > 0 && (
              <section className="mb-12">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="bg-gradient-to-br from-red-600 to-orange-600 p-3 rounded-xl">
                      <FaFire className="text-2xl" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold">Trending Now</h2>
                      <p className="text-gray-400 text-sm">What everyone is watching</p>
                    </div>
                  </div>
                  <Link 
                    to="/search?filter=trending"
                    className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                  >
                    View All <FaArrowRight />
                  </Link>
                </div>
                <MovieRow movies={trendingMovies.slice(0, 10)} />
              </section>
            )}

            {/* POPULAR MOVIES SECTION */}
            {popularMovies.length > 0 && (
              <section className="mb-12">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="bg-gradient-to-br from-blue-600 to-cyan-600 p-3 rounded-xl">
                      <FaFilm className="text-2xl" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold">Popular Movies</h2>
                      <p className="text-gray-400 text-sm">Most watched worldwide</p>
                    </div>
                  </div>
                  <Link 
                    to="/search?filter=popular"
                    className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                  >
                    View All <FaArrowRight />
                  </Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {popularMovies.slice(0, 10).map(movie => (
                    <MovieCard key={movie.id} movie={movie} />
                  ))}
                </div>
              </section>
            )}

            {/* TOP RATED SECTION */}
            {topRatedMovies.length > 0 && (
              <section className="mb-12">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="bg-gradient-to-br from-yellow-600 to-amber-600 p-3 rounded-xl">
                      <FaStar className="text-2xl" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold">Top Rated</h2>
                      <p className="text-gray-400 text-sm">Highest rated of all time</p>
                    </div>
                  </div>
                  <Link 
                    to="/search?filter=top_rated"
                    className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                  >
                    View All <FaArrowRight />
                  </Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {topRatedMovies.slice(0, 10).map(movie => (
                    <MovieCard key={movie.id} movie={movie} />
                  ))}
                </div>
              </section>
            )}

            {/* NOW PLAYING SECTION */}
            {nowPlayingMovies.length > 0 && (
              <section className="mb-12">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="bg-gradient-to-br from-green-600 to-emerald-600 p-3 rounded-xl">
                      <FaHistory className="text-2xl" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold">Now in Theaters</h2>
                      <p className="text-gray-400 text-sm">Latest releases</p>
                    </div>
                  </div>
                  <Link 
                    to="/search?filter=now_playing"
                    className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                  >
                    View All <FaArrowRight />
                  </Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {nowPlayingMovies.slice(0, 10).map(movie => (
                    <MovieCard key={movie.id} movie={movie} />
                  ))}
                </div>
              </section>
            )}

            {/* ALL GENRES LIST */}
            <div className="mt-16 p-8 bg-gradient-to-br from-gray-900 to-black rounded-2xl border border-gray-800">
              <h3 className="text-2xl font-bold mb-6">Browse All Genres</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {genres.map(genre => (
                  <Link
                    key={genre.id}
                    to={`/search?genre=${genre.id}`}
                    className={`${genreColors[genre.id] || 'bg-gray-800'} p-5 rounded-xl text-center 
                              transition-all hover:scale-105 hover:shadow-2xl flex flex-col items-center justify-center`}
                  >
                    <div className="mb-3">
                      {genreIcons[genre.id] || <FaQuestion className="text-2xl" />}
                    </div>
                    <span className="font-semibold">{genre.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          </>
        ) : (
          // SEARCH RESULTS OR FILTERED VIEW
          <>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold">
                {query 
                  ? query.length === 1 && /^[A-Za-z]$/.test(query)
                    ? `Movies starting with "${query.toUpperCase()}"`
                    : `Search Results for "${query}"`
                  : selectedGenre 
                    ? `${getGenreName(selectedGenre)} Movies`
                    : activeFilter === 'trending' ? 'Trending Movies'
                    : activeFilter === 'popular' ? 'Popular Movies'
                    : activeFilter === 'top_rated' ? 'Top Rated Movies'
                    : activeFilter === 'now_playing' ? 'Now Playing'
                    : 'Movies'
                }
              </h2>
              <span className="text-gray-400">
                {movies.length} {movies.length === 1 ? 'movie' : 'movies'} found
              </span>
            </div>

            {loading ? (
              <div className="text-center py-20">
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-red-600 mx-auto"></div>
                <p className="text-white text-xl mt-6">Loading movies...</p>
              </div>
            ) : movies.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {movies.map(movie => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-gradient-to-br from-gray-900 to-black rounded-2xl border border-gray-800">
                {query && query.length === 1 && /^[A-Za-z]$/.test(query) ? (
                  <>
                    <div className="text-8xl mb-6">🔤</div>
                    <h3 className="text-3xl font-bold mb-3">
                      No Movies Starting with "{query.toUpperCase()}"
                    </h3>
                    <p className="text-gray-400 mb-8 max-w-md mx-auto">
                      We couldn't find any movies starting with the letter "{query.toUpperCase()}" in our database.
                      Try another letter or search for a movie name directly.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="text-8xl mb-6">🎬</div>
                    <h3 className="text-3xl font-bold mb-3">
                      {query ? "No Movies Found" : "No Movies Available"}
                    </h3>
                    <p className="text-gray-400 mb-8 max-w-md mx-auto">
                      {query 
                        ? `We couldn't find any movies matching "${query}". Try a different search or browse by letter.`
                        : "Unable to load movies. Please check your connection and try again."}
                    </p>
                  </>
                )}
                
                <button
                  onClick={() => handleQueryChange("")}
                  className="mt-6 bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-xl font-semibold transition-colors"
                >
                  Browse Popular Movies
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}