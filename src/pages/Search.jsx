// src/pages/Search.jsx - FIXED TO SHOW DIFFERENT MOVIES FOR EACH LETTER
import { useState, useEffect, useRef } from "react";
import { useSearchParams, useLocation, Link } from "react-router-dom";
import { 
  searchMovies, 
  getGenres, 
  getPopularMovies,
  getMoviesByGenre,
  getTrendingMovies,
  getTopRated,
  getNowPlaying,
  discoverMovies
} from "../services/tmdb";
import MovieCard from "../components/MovieCard";
import MovieRow from "../components/MovieRow";
import { 
  FaFire, FaStar, FaFilm, FaHistory,
  FaBomb, FaLaugh, FaTheaterMasks, FaRobot,
  FaGhost, FaVideo, FaHeart, FaMagic,
  FaQuestion, FaGlobe, FaMask, FaCarCrash,
  FaSearch, FaFilter, FaTimes, FaArrowRight,
  FaSpinner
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

  // Cache for different letters
  const [letterCache, setLetterCache] = useState({});
  const [movieDatabase, setMovieDatabase] = useState([]);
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

  // Load a database of movies on mount for letter filtering
  useEffect(() => {
    const loadMovieDatabase = async () => {
      try {
        console.log("Loading movie database for letter search...");
        
        // Load multiple pages to get a good database
        const allMovies = [];
        
        // Load popular movies (first 3 pages = 60 movies)
        for (let page = 1; page <= 3; page++) {
          const popular = await getPopularMovies(page);
          if (popular) {
            allMovies.push(...popular);
          }
          await new Promise(resolve => setTimeout(resolve, 100)); // Rate limiting
        }
        
        // Load movies by different genres to get variety
        const genreIds = [28, 35, 18, 10749, 878, 14]; // Action, Comedy, Drama, Romance, Sci-Fi, Fantasy
        for (const genreId of genreIds) {
          const genreMovies = await getMoviesByGenre(genreId, 1);
          if (genreMovies) {
            allMovies.push(...genreMovies.slice(0, 10));
          }
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        // Remove duplicates
        const uniqueMovies = Array.from(
          new Map(allMovies.map(movie => [movie.id, movie])).values()
        );
        
        setMovieDatabase(uniqueMovies);
        console.log(`✅ Loaded ${uniqueMovies.length} movies to database for letter search`);
        
      } catch (error) {
        console.error("Error loading movie database:", error);
      }
    };
    
    loadMovieDatabase();
  }, []);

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
    }, 300);
  };

  // FIXED: Show different movies for each letter
  const handleLetterSearch = async (letter) => {
    const uppercaseLetter = letter.toUpperCase();
    console.log(`🔍 Searching for movies starting with: ${uppercaseLetter}`);
    
    // Check cache first
    if (letterCache[uppercaseLetter]) {
      console.log(`✅ Using cached results for letter: ${uppercaseLetter}`);
      setMovies(letterCache[uppercaseLetter]);
      return;
    }
    
    try {
      setLoading(true);
      
      // STRATEGY 1: Filter from our movie database
      let filteredMovies = [];
      
      if (movieDatabase.length > 0) {
        filteredMovies = movieDatabase.filter(movie => {
          if (!movie.title) return false;
          const firstLetter = movie.title.charAt(0).toUpperCase();
          return firstLetter === uppercaseLetter;
        });
        
        console.log(`📊 Found ${filteredMovies.length} movies starting with ${uppercaseLetter} in database`);
      }
      
      // STRATEGY 2: If database doesn't have enough, search TMDB
      if (filteredMovies.length < 8) {
        console.log(`🔄 Database has only ${filteredMovies.length} movies, searching TMDB...`);
        
        // Try different approaches to get movies starting with this letter
        const searchPromises = [];
        
        // Approach A: Search with the letter
        searchPromises.push(searchMovies(letter).then(res => res?.results || []));
        
        // Approach B: Search with letter + space
        searchPromises.push(searchMovies(`${letter} `).then(res => res?.results || []));
        
        // Approach C: Search with uppercase letter
        searchPromises.push(searchMovies(letter.toUpperCase()).then(res => res?.results || []));
        
        // Approach D: Discover movies sorted by popularity
        searchPromises.push(discoverMovies(1).then(res => res?.results || []));
        
        const results = await Promise.allSettled(searchPromises);
        
        // Combine all results
        const allResults = [];
        results.forEach(result => {
          if (result.status === 'fulfilled' && result.value) {
            allResults.push(...result.value);
          }
        });
        
        // Filter to movies starting with the letter
        const tmdbFiltered = allResults.filter(movie => {
          if (!movie.title) return false;
          const firstLetter = movie.title.charAt(0).toUpperCase();
          return firstLetter === uppercaseLetter;
        });
        
        // Remove duplicates
        const tmdbUnique = Array.from(
          new Map(tmdbFiltered.map(movie => [movie.id, movie])).values()
        );
        
        console.log(`📊 TMDB search found ${tmdbUnique.length} unique movies starting with ${uppercaseLetter}`);
        
        // Combine with database results
        const existingIds = new Set(filteredMovies.map(m => m.id));
        tmdbUnique.forEach(movie => {
          if (!existingIds.has(movie.id)) {
            filteredMovies.push(movie);
          }
        });
      }
      
      // STRATEGY 3: If still not enough, use popular movies filtered by letter
      if (filteredMovies.length < 5) {
        console.log(`🔄 Still only ${filteredMovies.length} movies, checking popular...`);
        
        try {
          const popular = await getPopularMovies();
          const popularFiltered = popular.filter(movie => {
            if (!movie.title) return false;
            const firstLetter = movie.title.charAt(0).toUpperCase();
            return firstLetter === uppercaseLetter;
          });
          
          const existingIds = new Set(filteredMovies.map(m => m.id));
          popularFiltered.forEach(movie => {
            if (!existingIds.has(movie.id)) {
              filteredMovies.push(movie);
            }
          });
          
          console.log(`➕ Added ${popularFiltered.length} movies from popular list`);
        } catch (error) {
          console.log("Could not load popular movies");
        }
      }
      
      // Remove duplicates
      const uniqueMovies = Array.from(
        new Map(filteredMovies.map(movie => [movie.id, movie])).values()
      );
      
      // Sort by popularity (vote_average)
      const sortedMovies = uniqueMovies.sort((a, b) => 
        (b.vote_average || 0) - (a.vote_average || 0)
      );
      
      console.log(`✅ Total unique movies starting with ${uppercaseLetter}: ${sortedMovies.length}`);
      
      // Cache the results
      if (sortedMovies.length > 0) {
        setLetterCache(prev => ({
          ...prev,
          [uppercaseLetter]: sortedMovies
        }));
      }
      
      setMovies(sortedMovies);
      
    } catch (error) {
      console.error("❌ Error in letter search:", error);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  // Add this function to your services/tmdb.js if not exists
  const discoverMovies = async (page = 1) => {
    try {
      const response = await fetch(
        `https://api.themoviedb.org/3/discover/movie?api_key=${process.env.REACT_APP_TMDB_API_KEY}&page=${page}&sort_by=popularity.desc`
      );
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error discovering movies:", error);
      return { results: [] };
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

  // Test function to show sample letters
  const testLetters = async () => {
    console.log("Testing letters A, B, C, D...");
    
    const testLetters = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
    
    for (const letter of testLetters) {
      await handleLetterSearch(letter);
      await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second between tests
    }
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
                placeholder="Type any letter (A-Z) to see different movies..."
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
            
            {/* Letter Quick Select */}
            <div className="mt-4">
              <p className="text-gray-400 text-sm mb-2">Quick test letters:</p>
              <div className="flex flex-wrap gap-2">
                {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 
                  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'].map(letter => (
                  <button
                    key={letter}
                    onClick={() => handleQueryChange(letter.toLowerCase())}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      query.toLowerCase() === letter.toLowerCase()
                        ? 'bg-red-600 text-white'
                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    {letter}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Debug Info */}
            <div className="mt-4 p-3 bg-gray-800/50 rounded-lg">
              <p className="text-sm text-gray-400">
                Movie database loaded: {movieDatabase.length} movies | 
                Letters cached: {Object.keys(letterCache).length} | 
                Current letter: {query && query.length === 1 ? query.toUpperCase() : 'None'}
              </p>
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
                    ? `Movies Starting with "${query.toUpperCase()}"`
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
                <p className="text-white text-xl mt-6">
                  {query && query.length === 1 ? `Loading movies starting with "${query.toUpperCase()}"...` : 'Loading movies...'}
                </p>
              </div>
            ) : movies.length > 0 ? (
              <>
                {/* Letter Results Info */}
                {query && query.length === 1 && (
                  <div className="mb-6 p-4 bg-gray-900/50 rounded-xl border border-gray-800">
                    <p className="text-gray-300">
                      Showing movies that start with <span className="text-red-400 font-bold">{query.toUpperCase()}</span>. 
                      Each letter shows different movies from our database.
                    </p>
                  </div>
                )}
                
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                  {movies.map(movie => (
                    <MovieCard key={movie.id} movie={movie} />
                  ))}
                </div>
              </>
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
                      Try another letter like A, B, C, D, or search for a movie name directly.
                    </p>
                    
                    {/* Suggest other letters */}
                    <div className="mb-8">
                      <p className="text-gray-400 mb-3">Try these letters instead:</p>
                      <div className="flex flex-wrap justify-center gap-2">
                        {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'].map(letter => (
                          <button
                            key={letter}
                            onClick={() => handleQueryChange(letter.toLowerCase())}
                            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg"
                          >
                            {letter}
                          </button>
                        ))}
                      </div>
                    </div>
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
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={() => handleQueryChange("")}
                    className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-xl font-semibold transition-colors"
                  >
                    Browse Popular Movies
                  </button>
                  <button
                    onClick={() => handleQueryChange("a")}
                    className="border border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white 
                             px-8 py-3 rounded-xl font-semibold transition-colors"
                  >
                    Try Letter "A"
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}