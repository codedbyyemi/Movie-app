import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { FaSearch, FaFilter, FaStar, FaCalendar, FaSort } from "react-icons/fa";
import { searchMovies, getGenres } from "../services/tmdb";
import MovieCard from "../components/MovieCard";

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [genres, setGenres] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);

  const [filters, setFilters] = useState({
    query: searchParams.get('q') || '',
    genre: searchParams.get('genre') || '',
    year: searchParams.get('year') || '',
    rating: searchParams.get('rating') || '',
    sortBy: searchParams.get('sort') || 'popularity.desc'
  });

  useEffect(() => {
    loadGenres();
    performSearch();
  }, [filters, currentPage]);

  const loadGenres = async () => {
    try {
      const genreList = await getGenres();
      setGenres(genreList);
    } catch (error) {
      console.error("Error loading genres:", error);
    }
  };

  const performSearch = async () => {
    if (!filters.query && !filters.genre && !filters.year && !filters.rating) {
      // Show popular movies if no filters
      try {
        setLoading(true);
        const response = await searchMovies('', currentPage);
        setMovies(response.results);
        setTotalPages(response.total_pages);
      } catch (error) {
        console.error("Error searching movies:", error);
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      setLoading(true);
      const response = await searchMovies(filters.query, currentPage);
      setMovies(response.results);
      setTotalPages(response.total_pages);
    } catch (error) {
      console.error("Error searching movies:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    setCurrentPage(1);
    
    // Update URL params
    const params = new URLSearchParams();
    Object.keys(newFilters).forEach(k => {
      if (newFilters[k]) params.set(k, newFilters[k]);
    });
    setSearchParams(params);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    performSearch();
  };

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* SEARCH HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Search Movies</h1>
          <p className="text-gray-400">Find your next favorite movie</p>
        </div>

        {/* SEARCH BAR & FILTERS */}
        <div className="bg-gray-900 rounded-2xl p-6 mb-8">
          <form onSubmit={handleSearch} className="mb-6">
            <div className="relative">
              <input
                type="text"
                value={filters.query}
                onChange={(e) => handleFilterChange('query', e.target.value)}
                placeholder="Search for movies, TV shows, or actors..."
                className="w-full px-6 py-4 pr-12 bg-gray-800 rounded-full 
                         focus:outline-none focus:ring-2 focus:ring-red-600"
              />
              <button
                type="submit"
                className="absolute right-4 top-1/2 transform -translate-y-1/2 
                         text-gray-400 hover:text-white"
              >
                <FaSearch size={20} />
              </button>
            </div>
          </form>

          {/* FILTERS */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* GENRE FILTER */}
            <div>
              <label className="flex items-center gap-2 text-gray-400 mb-2">
                <FaFilter /> Genre
              </label>
              <select
                value={filters.genre}
                onChange={(e) => handleFilterChange('genre', e.target.value)}
                className="w-full px-4 py-3 bg-gray-800 rounded-lg focus:outline-none 
                         focus:ring-2 focus:ring-red-600"
              >
                <option value="">All Genres</option>
                {genres.map(genre => (
                  <option key={genre.id} value={genre.id}>
                    {genre.name}
                  </option>
                ))}
              </select>
            </div>

            {/* YEAR FILTER */}
            <div>
              <label className="flex items-center gap-2 text-gray-400 mb-2">
                <FaCalendar /> Year
              </label>
              <select
                value={filters.year}
                onChange={(e) => handleFilterChange('year', e.target.value)}
                className="w-full px-4 py-3 bg-gray-800 rounded-lg focus:outline-none 
                         focus:ring-2 focus:ring-red-600"
              >
                <option value="">All Years</option>
                {Array.from({ length: 30 }, (_, i) => {
                  const year = new Date().getFullYear() - i;
                  return (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* RATING FILTER */}
            <div>
              <label className="flex items-center gap-2 text-gray-400 mb-2">
                <FaStar /> Min Rating
              </label>
              <select
                value={filters.rating}
                onChange={(e) => handleFilterChange('rating', e.target.value)}
                className="w-full px-4 py-3 bg-gray-800 rounded-lg focus:outline-none 
                         focus:ring-2 focus:ring-red-600"
              >
                <option value="">Any Rating</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                  <option key={num} value={num}>
                    {num}+
                  </option>
                ))}
              </select>
            </div>

            {/* SORT BY */}
            <div>
              <label className="flex items-center gap-2 text-gray-400 mb-2">
                <FaSort /> Sort By
              </label>
              <select
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                className="w-full px-4 py-3 bg-gray-800 rounded-lg focus:outline-none 
                         focus:ring-2 focus:ring-red-600"
              >
                <option value="popularity.desc">Most Popular</option>
                <option value="vote_average.desc">Highest Rated</option>
                <option value="release_date.desc">Newest First</option>
                <option value="release_date.asc">Oldest First</option>
                <option value="revenue.desc">Highest Revenue</option>
              </select>
            </div>
          </div>

          {/* ACTIVE FILTERS */}
          <div className="flex flex-wrap gap-2 mt-4">
            {Object.entries(filters).map(([key, value]) => {
              if (!value) return null;
              
              let displayValue = value;
              if (key === 'genre') {
                const genre = genres.find(g => g.id === parseInt(value));
                displayValue = genre?.name || value;
              }
              
              return (
                <div 
                  key={key}
                  className="flex items-center gap-2 bg-gray-800 px-3 py-2 rounded-full"
                >
                  <span className="text-gray-400 text-sm capitalize">{key}:</span>
                  <span className="text-white text-sm">{displayValue}</span>
                  <button
                    onClick={() => handleFilterChange(key, '')}
                    className="text-gray-400 hover:text-white"
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* RESULTS */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="text-xl">Loading...</div>
          </div>
        ) : movies.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">🎬</div>
            <h3 className="text-2xl font-bold mb-2">No movies found</h3>
            <p className="text-gray-400">Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <p className="text-gray-400">
                Found <span className="text-white font-semibold">{movies.length}</span> movies
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {movies.map(movie => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-12">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 bg-gray-800 rounded-lg disabled:opacity-50 
                             hover:bg-gray-700 transition-colors"
                  >
                    Previous
                  </button>
                  
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const pageNum = i + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-4 py-2 rounded-lg transition-colors
                                 ${currentPage === pageNum 
                                   ? 'bg-red-600 text-white' 
                                   : 'bg-gray-800 hover:bg-gray-700'}`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 bg-gray-800 rounded-lg disabled:opacity-50 
                             hover:bg-gray-700 transition-colors"
                  >
                    Next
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