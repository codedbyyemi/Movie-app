// src/App.jsx - UPDATED
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import './index.css';

// Import your components
import Home from './pages/Home';
import Watchlist from './pages/Watchlist';
import VideoPlayer from './pages/VideoPlayer';
import Search from './pages/Search';  // Import your Search component
import MovieDetails from './pages/MovieDetails';
import Favorites from "./pages/Favorites";
import NotFound from "./pages/NotFound";


// Navbar component
function Navbar() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const authStatus = localStorage.getItem('isAuthenticated');
    setIsAuthenticated(authStatus === 'true');
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('isAuthenticated');
    setIsAuthenticated(false);
    window.location.href = '/';
  };

  return (
    <nav className="bg-gray-900 text-white p-4 border-b border-gray-800">
      <div className="container mx-auto flex justify-between items-center">
        <a href="/" className="text-2xl font-bold text-red-600">
          CineScope
        </a>

        <div className="flex gap-6 items-center">
          <a href="/" className="hover:text-red-500">
            Home
          </a>

          <a href="/search" className="hover:text-red-500"> {/* Updated to /search */}
            Explore Movies
          </a>

          <a href="/watchlist" className="hover:text-red-500">
            Watchlist
          </a>

          {isAuthenticated ? (
            <button
              onClick={handleSignOut}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg"
            >
              Sign Out
            </button>
          ) : (
            <a
              href="/watchlist"
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg"
            >
              Sign In
            </a>
          )}
        </div>
      </div>
    </nav>
  );
}

// Main App component
export default function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<Search />} /> {/* Add this route */}
        <Route path="/watchlist" element={<Watchlist />} />
        <Route path="/watch/:videoId" element={<VideoPlayer />} />
        import MovieDetails from './pages/MovieDetails';
        <Route path="/movie/:id" element={<MovieDetails />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}