// src/components/MovieRow.jsx - ENHANCED VERSION
import { useState, useRef } from "react";
import MovieCard from "./MovieCard";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

const MovieRow = ({ title, movies = [], subtitle = "", showViewAll = false, viewAllLink = "#", rowId = "" }) => {
  const [scrollPosition, setScrollPosition] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const rowRef = useRef(null);
  const containerRef = useRef(null);

  const SCROLL_AMOUNT = 400;

  const scrollLeft = () => {
    if (!rowRef.current || isScrolling) return;
    
    setIsScrolling(true);
    const newPosition = Math.max(0, scrollPosition - SCROLL_AMOUNT);
    rowRef.current.scrollTo({
      left: newPosition,
      behavior: 'smooth'
    });
    setScrollPosition(newPosition);
    
    setTimeout(() => setIsScrolling(false), 300);
  };

  const scrollRight = () => {
    if (!rowRef.current || isScrolling) return;
    
    setIsScrolling(true);
    const maxScroll = rowRef.current.scrollWidth - rowRef.current.clientWidth;
    const newPosition = Math.min(maxScroll, scrollPosition + SCROLL_AMOUNT);
    rowRef.current.scrollTo({
      left: newPosition,
      behavior: 'smooth'
    });
    setScrollPosition(newPosition);
    
    setTimeout(() => setIsScrolling(false), 300);
  };

  const canScrollLeft = scrollPosition > 0;
  const canScrollRight = rowRef.current && 
    scrollPosition < (rowRef.current.scrollWidth - rowRef.current.clientWidth - 10);

  if (!movies || movies.length === 0) {
    return (
      <div className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">{title}</h2>
            {subtitle && <p className="text-gray-400 text-sm">{subtitle}</p>}
          </div>
        </div>
        <div className="text-center py-12 bg-gray-900/50 rounded-xl">
          <p className="text-gray-400">No movies available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-12" id={rowId}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          {subtitle && <p className="text-gray-400 text-sm">{subtitle}</p>}
        </div>
        
        {showViewAll && (
          <a
            href={viewAllLink}
            className="text-red-400 hover:text-red-300 text-sm font-semibold flex items-center gap-1 transition-colors"
          >
            View All <FaChevronRight className="text-xs" />
          </a>
        )}
      </div>

      {/* Scroll Container */}
      <div className="relative group" ref={containerRef}>
        {/* Left Scroll Button */}
        {canScrollLeft && (
          <button
            onClick={scrollLeft}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-20 
                     bg-black/80 text-white p-3 rounded-full opacity-0 group-hover:opacity-100 
                     hover:bg-black transition-all duration-300 shadow-xl"
            aria-label="Scroll left"
          >
            <FaChevronLeft />
          </button>
        )}

        {/* Movies Row */}
        <div
          ref={rowRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
          onScroll={(e) => setScrollPosition(e.target.scrollLeft)}
        >
          {movies.map((movie, index) => (
            <div
              key={`${movie.id}-${index}`}
              className="flex-none w-44 first:ml-0 last:mr-0"
            >
              <MovieCard 
                movie={movie} 
                size="medium"
              />
            </div>
          ))}
        </div>

        {/* Right Scroll Button */}
        {canScrollRight && (
          <button
            onClick={scrollRight}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-20 
                     bg-black/80 text-white p-3 rounded-full opacity-0 group-hover:opacity-100 
                     hover:bg-black transition-all duration-300 shadow-xl"
            aria-label="Scroll right"
          >
            <FaChevronRight />
          </button>
        )}

        {/* Scroll Indicators */}
        <div className="flex justify-center gap-1 mt-4">
          {Array.from({ length: Math.ceil(movies.length / 5) }).map((_, index) => {
            const isActive = Math.floor(scrollPosition / SCROLL_AMOUNT) === index;
            return (
              <button
                key={index}
                onClick={() => {
                  const targetPosition = index * SCROLL_AMOUNT;
                  rowRef.current?.scrollTo({
                    left: targetPosition,
                    behavior: 'smooth'
                  });
                  setScrollPosition(targetPosition);
                }}
                className={`w-2 h-2 rounded-full transition-all ${
                  isActive ? 'bg-red-600 w-6' : 'bg-gray-700 hover:bg-gray-600'
                }`}
                aria-label={`Go to page ${index + 1}`}
              />
            );
          })}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1 bg-gray-800 rounded-full mt-4 overflow-hidden">
        <div 
          className="h-full bg-red-600 transition-all duration-300"
          style={{
            width: rowRef.current 
              ? `${(scrollPosition / (rowRef.current.scrollWidth - rowRef.current.clientWidth)) * 100}%` 
              : '0%'
          }}
        />
      </div>
    </div>
  );
};

// Default props
MovieRow.defaultProps = {
  movies: [],
  showViewAll: false,
  viewAllLink: "#",
  rowId: ""
};

export default MovieRow;