// src/components/Navbar.jsx - FIXED MOBILE MENU
import { NavLink, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { 
  FaUser, 
  FaUpload, 
  FaSignOutAlt, 
  FaBars, 
  FaTimes, 
  FaHome, 
  FaFilm, 
  FaHeart,
  FaCaretDown,
  FaMoon,
  FaSun
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      return savedTheme === 'dark';
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const mobileMenuButtonRef = useRef(null);
  const mobileMenuRef = useRef(null);

  // Apply dark mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Close user menu if clicking outside
      if (isUserMenuOpen && !event.target.closest('.user-menu')) {
        setIsUserMenuOpen(false);
      }
      
      // Close mobile menu if clicking outside and not on the hamburger button
      if (isMobileMenuOpen) {
        const clickedOnMenuButton = mobileMenuButtonRef.current?.contains(event.target);
        const clickedInsideMenu = mobileMenuRef.current?.contains(event.target);
        
        if (!clickedOnMenuButton && !clickedInsideMenu) {
          setIsMobileMenuOpen(false);
        }
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isUserMenuOpen, isMobileMenuOpen]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    setIsMobileMenuOpen(false);
    navigate("/signin");
    showToast("Signed out successfully", "success");
  };

  const showToast = (message, type = "info") => {
    const existingToasts = document.querySelectorAll('.custom-toast');
    existingToasts.forEach(toast => toast.remove());
    
    const toast = document.createElement("div");
    toast.className = `custom-toast fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg transform transition-all duration-300 ${
      type === "success" ? "bg-green-600" : 
      type === "error" ? "bg-red-600" : 
      "bg-blue-600"
    } text-white`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(100%)";
      setTimeout(() => {
        if (toast.parentNode) {
          document.body.removeChild(toast);
        }
      }, 300);
    }, 3000);
  };

  return (
    <>
      <nav className="sticky top-0 z-50 bg-white dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Main Navbar */}
          <div className="flex items-center justify-between h-16">
            
            {/* Left: Logo & Mobile Menu Button */}
            <div className="flex items-center">
              {/* Mobile Menu Button - FIXED */}
              <button
                ref={mobileMenuButtonRef}
                onClick={(e) => {
                  e.stopPropagation(); // Prevent event bubbling
                  setIsMobileMenuOpen(!isMobileMenuOpen);
                }}
                className="lg:hidden p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 mr-3 transition-colors relative z-60"
                aria-label="Toggle mobile menu"
              >
                {isMobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
              </button>

              {/* Logo */}
              <NavLink 
                to="/home" 
                className="flex items-center gap-3"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xl">CS</span>
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-red-400 to-purple-400 bg-clip-text text-transparent hidden sm:block">
                  CineScope
                </span>
              </NavLink>
            </div>

            {/* Center: Desktop Navigation Links */}
            <div className="hidden lg:flex items-center gap-8">
              <NavLink 
                to="/home" 
                className={({ isActive }) => 
                  `flex items-center gap-2 transition-colors ${isActive ? 'text-red-500 dark:text-red-400' : 'text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'}`
                }
              >
                <FaHome className="text-lg" /> Home
              </NavLink>
              <NavLink 
                to="/search" 
                className={({ isActive }) => 
                  `flex items-center gap-2 transition-colors ${isActive ? 'text-red-500 dark:text-red-400' : 'text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'}`
                }
              >
                <FaFilm className="text-lg" /> Movies
              </NavLink>
              <NavLink 
                to="/watchlist" 
                className={({ isActive }) => 
                  `flex items-center gap-2 transition-colors ${isActive ? 'text-red-500 dark:text-red-400' : 'text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'}`
                }
              >
                <FaHeart className="text-lg" /> Watchlist
              </NavLink>
              {user?.role === 'admin' && (
                <NavLink 
                  to="/admin" 
                  className={({ isActive }) => 
                    `flex items-center gap-2 transition-colors ${isActive ? 'text-red-500 dark:text-red-400' : 'text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'}`
                  }
                >
                  <FaUpload className="text-lg" /> Upload
                </NavLink>
              )}
            </div>

            {/* Right: Dark Mode Toggle & User Menu */}
            <div className="flex items-center gap-4">
              {/* Dark Mode Toggle */}
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 hidden sm:block transition-colors duration-300"
                title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              >
                {darkMode ? (
                  <FaSun size={20} className="text-yellow-500 dark:text-yellow-400" />
                ) : (
                  <FaMoon size={20} />
                )}
              </button>

              {/* User Menu */}
              <div className="relative user-menu">
                {user && !user.isGuest ? (
                  <>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsUserMenuOpen(!isUserMenuOpen);
                      }}
                      className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-500 to-purple-500 flex items-center justify-center">
                        <FaUser className="text-white text-sm" />
                      </div>
                      <span className="hidden md:inline text-sm font-medium max-w-[120px] truncate text-gray-700 dark:text-gray-300">
                        {user.name || user.email?.split('@')[0] || 'User'}
                      </span>
                      <FaCaretDown className={`text-gray-500 dark:text-gray-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {/* User Dropdown Menu */}
                    {isUserMenuOpen && (
                      <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-2xl py-2 z-50">
                        {/* User Info */}
                        <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-800">
                          <p className="font-semibold text-sm text-gray-900 dark:text-white">{user.name || "User"}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email || "No email"}</p>
                        </div>
                        
                        <NavLink
                          to="/profile"
                          className="flex items-center gap-3 px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-sm text-gray-700 dark:text-gray-300"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <FaUser className="text-gray-500 dark:text-gray-400" />
                          My Profile
                        </NavLink>
                        
                        <NavLink
                          to="/watchlist"
                          className="flex items-center gap-3 px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-sm text-gray-700 dark:text-gray-300"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <FaHeart className="text-red-500 dark:text-red-400" />
                          My Watchlist
                        </NavLink>
                        
                        <div className="border-t border-gray-200 dark:border-gray-800 my-2"></div>
                        
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-50 dark:hover:bg-red-600/20 text-red-600 dark:text-red-400 transition-colors text-sm"
                        >
                          <FaSignOutAlt />
                          Sign Out
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <button
                    onClick={() => navigate('/signin')}
                    className="bg-gradient-to-r from-red-600 to-red-700 text-white px-4 py-2.5 
                             rounded-full hover:from-red-700 hover:to-red-800 transition-all 
                             font-semibold text-sm flex items-center gap-2 shadow-lg hover:shadow-xl"
                  >
                    <FaUser className="text-sm" />
                    <span className="hidden sm:inline">Sign In</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <div 
              className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            
            {/* Mobile Menu Panel */}
            <div 
              ref={mobileMenuRef}
              className="lg:hidden fixed left-0 top-16 w-full bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 shadow-2xl z-50 animate-slideDown"
            >
              <div className="max-w-7xl mx-auto px-4 py-4">
                {/* Mobile Navigation Links */}
                <div className="space-y-2">
                  <NavLink
                    to="/home"
                    className={({ isActive }) => 
                      `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-red-50 dark:bg-red-600/20 text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`
                    }
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <FaHome /> Home
                  </NavLink>
                  
                  <NavLink
                    to="/search"
                    className={({ isActive }) => 
                      `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-red-50 dark:bg-red-600/20 text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`
                    }
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <FaFilm /> Movies
                  </NavLink>
                  
                  <NavLink
                    to="/watchlist"
                    className={({ isActive }) => 
                      `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-red-50 dark:bg-red-600/20 text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`
                    }
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <FaHeart /> Watchlist
                  </NavLink>
                  
                  {user?.role === 'admin' && (
                    <NavLink
                      to="/admin"
                      className={({ isActive }) => 
                        `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-red-50 dark:bg-red-600/20 text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`
                      }
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <FaUpload /> Upload Movies
                    </NavLink>
                  )}
                </div>
                
                {/* User Info in Mobile Menu */}
                {user && !user.isGuest ? (
                  <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-800">
                    <div className="flex items-center gap-3 px-4 py-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-purple-500 flex items-center justify-center">
                        <FaUser className="text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">{user.name || "User"}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{user.email || ""}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2 mt-4">
                      <NavLink
                        to="/profile"
                        className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <FaUser /> My Profile
                      </NavLink>
                      
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-600/20"
                      >
                        <FaSignOutAlt />
                        Sign Out
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-800">
                    <button
                      onClick={() => {
                        navigate('/signin');
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white px-4 py-3 
                               rounded-lg hover:from-red-700 hover:to-red-800 transition-all 
                               font-semibold flex items-center justify-center gap-3"
                    >
                      <FaUser />
                      Sign In / Sign Up
                    </button>
                    
                    <p className="text-center text-gray-500 dark:text-gray-400 text-sm mt-3">
                      Sign in to save your watchlist
                    </p>
                  </div>
                )}
                
                {/* Dark Mode Toggle in Mobile Menu */}
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-800">
                  <button
                    onClick={() => {
                      toggleDarkMode();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-3 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white p-3 transition-colors"
                  >
                    {darkMode ? (
                      <FaSun className="text-yellow-500 dark:text-yellow-400" />
                    ) : (
                      <FaMoon />
                    )}
                    <span>{darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}</span>
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </nav>
      
      {/* Add CSS animation for mobile menu */}
      <style jsx>{`
        @keyframes slideDown {
          from {
            transform: translateY(-20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
      `}</style>
    </>
  );
}