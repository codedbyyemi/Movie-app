// src/components/Navigation.jsx - NEW FILE
import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  FaSearch, FaHome, FaFire, FaFilm, FaStar, 
  FaHistory, FaUser, FaBars, FaTimes, FaHeart,
  FaBookmark, FaSignOutAlt
} from "react-icons/fa";

const Navigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    // Load user from localStorage
    const userData = JSON.parse(localStorage.getItem("user") || "null");
    setUser(userData);
  }, [location]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery("");
      setIsMenuOpen(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    navigate("/");
    setIsMenuOpen(false);
  };

  const navItems = [
    { path: "/", label: "Home", icon: <FaHome /> },
    { path: "/search", label: "Explore", icon: <FaSearch /> },
    { path: "/search?filter=trending", label: "Trending", icon: <FaFire /> },
    { path: "/search?filter=popular", label: "Popular", icon: <FaFilm /> },
    { path: "/search?filter=top_rated", label: "Top Rated", icon: <FaStar /> },
  ];

  const userItems = [
    { path: "/watchlist", label: "Watchlist", icon: <FaBookmark /> },
    { path: "/favorites", label: "Favorites", icon: <FaHeart /> },
    { path: "/profile", label: "Profile", icon: <FaUser /> },
  ];

  const isActive = (path) => {
    if (path.includes('?')) {
      return location.pathname + location.search === path;
    }
    return location.pathname === path;
  };

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden md:block bg-black/90 backdrop-blur-sm border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
                <FaFilm className="text-white" />
              </div>
              <span className="text-xl font-bold text-white">MovieHub</span>
            </Link>

            {/* Navigation Links */}
            <div className="flex items-center gap-6">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 transition-colors ${
                    isActive(item.path)
                      ? "text-red-400 font-semibold"
                      : "text-gray-300 hover:text-white"
                  }`}
                >
                  <span className="text-sm">{item.icon}</span>
                  {item.label}
                </Link>
              ))}
            </div>

            {/* Search Bar & User */}
            <div className="flex items-center gap-4">
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  placeholder="Search movies..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-gray-900 text-white px-4 py-2 pl-10 rounded-full 
                           border border-gray-700 focus:outline-none focus:border-red-500 
                           w-64 text-sm"
                />
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              </form>

              {user ? (
                <div className="relative group">
                  <button className="flex items-center gap-2 text-gray-300 hover:text-white">
                    <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
                      <FaUser />
                    </div>
                    <span className="text-sm">{user.name || "User"}</span>
                  </button>
                  
                  {/* Dropdown Menu */}
                  <div className="absolute right-0 top-full mt-2 w-48 bg-gray-900 rounded-lg 
                                shadow-xl border border-gray-800 invisible group-hover:visible 
                                opacity-0 group-hover:opacity-100 transition-all duration-200">
                    <div className="p-2">
                      {userItems.map((item) => (
                        <Link
                          key={item.path}
                          to={item.path}
                          className="flex items-center gap-3 px-3 py-2 rounded-lg 
                                   text-gray-300 hover:text-white hover:bg-gray-800 
                                   transition-colors"
                        >
                          {item.icon}
                          {item.label}
                        </Link>
                      ))}
                      <hr className="my-2 border-gray-800" />
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg 
                                 text-red-400 hover:text-red-300 hover:bg-gray-800 
                                 w-full transition-colors"
                      >
                        <FaSignOutAlt />
                        Logout
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="bg-red-600 text-white px-4 py-2 rounded-full text-sm 
                           hover:bg-red-700 transition-colors"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <nav className="md:hidden bg-black/90 backdrop-blur-sm border-b border-gray-800 
                     sticky top-0 z-50">
        <div className="px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
                <FaFilm className="text-white" />
              </div>
              <span className="text-xl font-bold text-white">MovieHub</span>
            </Link>

            {/* Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-300 hover:text-white p-2"
            >
              {isMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>
          </div>

          {/* Mobile Menu */}
          <div className={`overflow-hidden transition-all duration-300 ${
            isMenuOpen ? "max-h-96" : "max-h-0"
          }`}>
            <div className="pb-4 space-y-4">
              {/* Search Bar */}
              <form onSubmit={handleSearch} className="relative px-2">
                <input
                  type="text"
                  placeholder="Search movies..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-gray-900 text-white px-4 py-3 pl-10 rounded-lg 
                           border border-gray-700 focus:outline-none focus:border-red-500"
                />
                <FaSearch className="absolute left-6 top-1/2 transform -translate-y-1/2 text-gray-400" />
              </form>

              {/* Navigation Links */}
              <div className="space-y-2">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg mx-2 transition-colors ${
                      isActive(item.path)
                        ? "bg-red-600/20 text-red-400"
                        : "text-gray-300 hover:bg-gray-800 hover:text-white"
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                ))}
              </div>

              {/* User Section */}
              <div className="border-t border-gray-800 pt-4 mt-4">
                {user ? (
                  <>
                    <div className="px-4 mb-2">
                      <p className="text-gray-400 text-sm">Welcome back</p>
                      <p className="font-semibold">{user.name || "User"}</p>
                    </div>
                    
                    <div className="space-y-2">
                      {userItems.map((item) => (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-3 rounded-lg mx-2 
                                   text-gray-300 hover:bg-gray-800 hover:text-white 
                                   transition-colors"
                        >
                          {item.icon}
                          {item.label}
                        </Link>
                      ))}
                      
                      <button
                        onClick={() => {
                          handleLogout();
                          setIsMenuOpen(false);
                        }}
                        className="flex items-center gap-3 px-4 py-3 rounded-lg mx-2 
                                 text-red-400 hover:bg-gray-800 hover:text-red-300 
                                 w-full transition-colors text-left"
                      >
                        <FaSignOutAlt />
                        Logout
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="px-4">
                    <Link
                      to="/login"
                      onClick={() => setIsMenuOpen(false)}
                      className="block w-full bg-red-600 text-white py-3 rounded-lg 
                               text-center font-semibold hover:bg-red-700 transition-colors"
                    >
                      Sign In
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsMenuOpen(false)}
        />
      )}
    </>
  );
};

export default Navigation;