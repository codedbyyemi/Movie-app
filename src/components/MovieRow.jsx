// src/components/MovieRow.jsx - UPDATED FOR TMDB
import { FaArrowRight } from "react-icons/fa";
import MovieCard from "./MovieCard";

export default function MovieRow({ movies = [] }) {
  const scrollRight = () => {
    const container = document.getElementById("movieRowContainer");
    if (container) {
      container.scrollBy({ left: 300, behavior: "smooth" });
    }
  };

  // If no movies, show placeholder
  if (!movies || movies.length === 0) {
    return (
      <div className="relative mt-8 px-6 md:px-14">
        <div className="flex gap-4 overflow-x-auto">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="w-48 h-64 bg-gray-800 rounded-lg flex-shrink-0 animate-pulse"
            />
          ))}
        </div>
        <div className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-black bg-opacity-70 text-white rounded-full">
          <FaArrowRight size={20} />
        </div>
      </div>
    );
  }

  return (
    <div className="relative mt-8 px-6 md:px-14">
      {/* Scrollable row */}
      <div
        id="movieRowContainer"
        className="flex gap-4 overflow-x-auto scrollbar-hide pb-4"
      >
        {movies.map((movie) => (
          <div key={movie.id} className="w-48 flex-shrink-0">
            <MovieCard movie={movie} />
          </div>
        ))}
      </div>

      {/* Right scroll button */}
      <div
        onClick={scrollRight}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-black bg-opacity-70 text-white rounded-full cursor-pointer shadow-lg hover:bg-opacity-90 hover:scale-110 transition transform z-10"
      >
        <FaArrowRight size={20} />
      </div>
    </div>
  );
}