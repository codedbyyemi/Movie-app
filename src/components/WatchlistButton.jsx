// File: src/pages/WatchlistPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SignIn from './SignIn';  // Correct import path

export default function WatchlistPage() {
  const [showSignIn, setShowSignIn] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in
    const storedUser = localStorage.getItem('user');
    const authStatus = localStorage.getItem('isAuthenticated');
    
    if (storedUser && authStatus === 'true') {
      setIsAuthenticated(true);
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleSignIn = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
    setShowSignIn(false);
  };

  // If not authenticated, show sign-in prompt
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-900 text-white">
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-5xl font-bold mb-6">Your Watchlist</h1>
          <p className="text-xl text-gray-300 mb-10">
            Sign in to save movies and shows to watch later
          </p>
          
          <button
            onClick={() => setShowSignIn(true)}
            className="px-10 py-4 bg-red-600 hover:bg-red-700 text-white text-xl font-semibold rounded-lg transition-colors duration-200"
          >
            Sign In to View Watchlist
          </button>
          
          {showSignIn && (
            <SignIn 
              onClose={() => setShowSignIn(false)}
              onSignIn={handleSignIn}
            />
          )}
        </div>
      </div>
    );
  }

  // If authenticated, show watchlist
  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">
          Welcome back, {user?.name || 'User'}!
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Your watchlist items will go here */}
          <div className="bg-gray-800 rounded-lg p-4">
            <p className="text-gray-400">Your watchlist is empty</p>
            <p className="text-sm text-gray-500 mt-2">
              Add movies from the home page
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}