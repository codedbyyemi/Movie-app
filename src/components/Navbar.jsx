import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { FaSearch, FaUser, FaUpload, FaSignOutAlt } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import AuthModal from "./AuthModal";

export default function Navbar() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <>
      <nav className="bg-gray-900 px-6 py-4 sticky top-0 z-50">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          
          {/* LOGO */}
          <NavLink to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">CS</span>
            </div>
            <span className="text-2xl font-bold text-white hidden md:block">
              CineScope
            </span>
          </NavLink>

          {/* NAV LINKS */}
          <div className="hidden md:flex items-center gap-8">
            <NavLink 
              to="/" 
              className={({ isActive }) => 
                `text-white hover:text-red-500 transition-colors ${isActive ? 'text-red-500' : ''}`
              }
            >
              Home
            </NavLink>
            <NavLink 
              to="/search" 
              className={({ isActive }) => 
                `text-white hover:text-red-500 transition-colors ${isActive ? 'text-red-500' : ''}`
              }
            >
              Movies
            </NavLink>
            <NavLink 
              to="/watchlist" 
              className={({ isActive }) => 
                `text-white hover:text-red-500 transition-colors ${isActive ? 'text-red-500' : ''}`
              }
            >
              Watchlist
            </NavLink>
            {user?.role === 'admin' && (
              <NavLink 
                to="/admin" 
                className={({ isActive }) => 
                  `text-white hover:text-red-500 transition-colors ${isActive ? 'text-red-500' : ''}`
                }
              >
                <FaUpload className="inline mr-1" /> Upload
              </NavLink>
            )}
          </div>

          {/* SEARCH BAR */}
          <div className="flex-1 max-w-2xl mx-4">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search movies, series, actors..."
                className="w-full px-6 py-3 rounded-full bg-gray-800 text-white placeholder-gray-400 
                         focus:outline-none focus:ring-2 focus:ring-red-600 focus:bg-gray-700"
              />
              <button 
                type="submit"
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
              >
                <FaSearch />
              </button>
            </form>
          </div>

          {/* USER MENU */}
          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <NavLink 
                  to="/profile"
                  className="flex items-center gap-2 text-white hover:text-red-500"
                >
                  <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center">
                    <FaUser />
                  </div>
                  <span className="hidden md:inline">{user.displayName || user.email}</span>
                </NavLink>
                <button
                  onClick={logout}
                  className="text-white hover:text-red-500 transition-colors"
                  title="Logout"
                >
                  <FaSignOutAlt size={20} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="bg-red-600 text-white px-6 py-2 rounded-full hover:bg-red-700 
                         transition-colors font-semibold"
              >
                Sign In
              </button>
            )}
          </div>
        </div>

        {/* MOBILE MENU */}
        <div className="md:hidden flex items-center justify-center gap-6 mt-4">
          <NavLink to="/" className="text-white hover:text-red-500">Home</NavLink>
          <NavLink to="/search" className="text-white hover:text-red-500">Movies</NavLink>
          <NavLink to="/watchlist" className="text-white hover:text-red-500">Watchlist</NavLink>
        </div>
      </nav>

      {/* AUTH MODAL */}
      {showAuthModal && (
        <AuthModal onClose={() => setShowAuthModal(false)} />
      )}
    </>
  );
}