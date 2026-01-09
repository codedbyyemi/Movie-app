// src/pages/SignIn.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaGoogle, FaGithub, FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

export default function SignIn({ onClose }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Simple validation
      if (!email || !email.includes('@')) {
        throw new Error('Please enter a valid email');
      }
      
      if (!password || password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }
      
      // Create user object
      const userData = {
        id: `user-${Date.now()}`,
        email,
        name: email.split('@')[0],
        isGuest: false,
        watchlist: [],
        favorites: [],
        watchHistory: [],
        preferences: {
          genres: [],
          language: "en",
          adultContent: false
        },
        createdAt: new Date().toISOString()
      };
      
      // Login using AuthContext
      login(userData);
      
      // Close modal if it's a modal
      if (onClose) onClose();
      
      // Navigate to watchlist
      navigate('/watchlist');
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    setLoading(true);
    
    setTimeout(() => {
      const userData = {
        id: `google-${Date.now()}`,
        email: 'user@gmail.com',
        name: 'Google User',
        isGuest: false,
        watchlist: [],
        favorites: [],
        watchHistory: [],
        photoURL: 'https://lh3.googleusercontent.com/a/default-user',
        provider: 'google',
        preferences: {
          genres: [],
          language: "en",
          adultContent: false
        },
        createdAt: new Date().toISOString()
      };
      
      login(userData);
      
      if (onClose) onClose();
      navigate('/watchlist');
      setLoading(false);
    }, 1500);
  };

  const handleGuestSignIn = () => {
    // AuthContext already creates guest user automatically
    if (onClose) onClose();
    navigate('/watchlist');
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-gray-900/80 backdrop-blur-xl rounded-2xl p-6 md:p-8 border border-gray-800 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-block mb-4">
              <div className="text-4xl font-bold bg-gradient-to-r from-red-600 to-purple-600 bg-clip-text text-transparent">
                CineScope
              </div>
            </Link>
            <h1 className="text-2xl font-bold mb-2">Welcome Back</h1>
            <p className="text-gray-400">Sign in to access your watchlist</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-600/20 border border-red-600/50 rounded-xl">
              <p className="text-red-400">{error}</p>
            </div>
          )}

          {/* Social Login */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="flex items-center justify-center gap-3 bg-white/10 hover:bg-white/20 
                       text-white py-3 px-4 rounded-xl font-medium transition-all
                       border border-gray-700 hover:border-gray-600"
            >
              <FaGoogle className="text-red-400" />
              Google
            </button>
            <button
              onClick={handleGuestSignIn}
              disabled={loading}
              className="flex items-center justify-center gap-3 bg-white/10 hover:bg-white/20 
                       text-white py-3 px-4 rounded-xl font-medium transition-all
                       border border-gray-700 hover:border-gray-600"
            >
              <FaGithub />
              Guest
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center my-6">
            <div className="flex-1 border-t border-gray-700"></div>
            <span className="px-4 text-gray-500 text-sm">Or continue with email</span>
            <div className="flex-1 border-t border-gray-700"></div>
          </div>

          {/* Email/Password Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <div className="relative">
                <FaEnvelope className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-gray-800 text-white pl-12 pr-4 py-3 rounded-lg 
                           border border-gray-700 focus:outline-none focus:border-red-500
                           placeholder-gray-500"
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium">Password</label>
              </div>
              <div className="relative">
                <FaLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-gray-800 text-white pl-12 pr-12 py-3 rounded-lg 
                           border border-gray-700 focus:outline-none focus:border-red-500
                           placeholder-gray-500"
                  disabled={loading}
                  required
                  minLength="6"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={loading || !email || !password}
              className={`w-full py-3 px-4 rounded-lg font-semibold transition-colors
                        ${loading || !email || !password
                          ? "bg-gray-700 cursor-not-allowed text-gray-400"
                          : "bg-red-600 hover:bg-red-700 text-white"
                        }`}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Demo Info */}
          <div className="mt-6 p-3 bg-blue-600/10 border border-blue-600/30 rounded-lg">
            <p className="text-sm text-blue-400 font-medium mb-1">For testing:</p>
            <p className="text-xs text-blue-300">Email: <span className="text-green-300">any@email.com</span></p>
            <p className="text-xs text-blue-300">Password: <span className="text-green-300">any 6+ characters</span></p>
          </div>

          {/* Sign Up Link */}
          <div className="text-center mt-8 pt-6 border-t border-gray-800">
            <p className="text-gray-500">
              Don't have an account?{" "}
              <button
                onClick={handleGuestSignIn}
                className="text-red-400 hover:text-red-300 font-semibold"
              >
                Continue as Guest
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}