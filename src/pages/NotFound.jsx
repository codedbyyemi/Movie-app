// src/pages/NotFound.jsx - NEW FILE
import { Link } from "react-router-dom";
import { FaHome, FaSearch, FaFilm } from "react-icons/fa";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
      <div className="text-center max-w-2xl">
        <div className="text-9xl font-bold text-red-600 mb-4">404</div>
        <h1 className="text-4xl font-bold mb-4">Page Not Found</h1>
        <p className="text-gray-400 text-lg mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-gray-900/50 p-6 rounded-xl">
            <FaHome className="text-3xl text-red-400 mx-auto mb-3" />
            <h3 className="font-bold mb-2">Go Home</h3>
            <p className="text-gray-400 text-sm">Return to the homepage</p>
          </div>
          
          <div className="bg-gray-900/50 p-6 rounded-xl">
            <FaSearch className="text-3xl text-blue-400 mx-auto mb-3" />
            <h3 className="font-bold mb-2">Explore Movies</h3>
            <p className="text-gray-400 text-sm">Browse our movie collection</p>
          </div>
          
          <div className="bg-gray-900/50 p-6 rounded-xl">
            <FaFilm className="text-3xl text-purple-400 mx-auto mb-3" />
            <h3 className="font-bold mb-2">Popular Movies</h3>
            <p className="text-gray-400 text-sm">Check out trending movies</p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            to="/"
            className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
          >
            Go Home
          </Link>
          <Link
            to="/search"
            className="border border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white px-8 py-3 rounded-lg font-semibold transition-colors"
          >
            Explore Movies
          </Link>
        </div>
      </div>
    </div>
  );
}