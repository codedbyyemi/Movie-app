// src/pages/SignIn.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../services/firebase';

export default function SignIn({ onClose, onSignIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Try Firebase first
      if (auth && typeof auth.signInWithEmailAndPassword === 'function') {
        try {
          const result = await auth.signInWithEmailAndPassword(email, password);
          const userData = {
            id: result.user.uid,
            email: result.user.email,
            name: result.user.displayName || email.split('@')[0],
            watchlist: []
          };
          
          localStorage.setItem('user', JSON.stringify(userData));
          localStorage.setItem('isAuthenticated', 'true');
          
          if (onSignIn) onSignIn(userData);
          if (onClose) onClose();
          navigate('/watchlist');
          return;
        } catch (firebaseError) {
          console.warn('Firebase auth failed, using fallback:', firebaseError);
          // Fall through to mock auth
        }
      }
      
      // Fallback to localStorage auth (works offline)
      if (!email || !email.includes('@')) {
        throw new Error('Please enter a valid email');
      }
      
      if (!password || password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }
      
      // Create mock user
      const userData = {
        id: `local-${Date.now()}`,
        email,
        name: email.split('@')[0],
        watchlist: []
      };
      
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('isAuthenticated', 'true');
      
      if (onSignIn) onSignIn(userData);
      if (onClose) onClose();
      navigate('/watchlist');
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-2xl w-full max-w-md relative">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-white text-2xl"
        >
          ×
        </button>
        
        <div className="p-8">
          <h2 className="text-3xl font-bold text-white mb-2">Sign In</h2>
          <p className="text-gray-400 mb-6">Access your watchlist</p>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white"
              placeholder="Email"
              required
            />
            
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white"
              placeholder="Password"
              minLength="6"
              required
            />
            
            {error && <div className="text-red-400 text-sm">{error}</div>}
            
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
            
            <p className="text-gray-500 text-sm text-center">
              Demo: Any email + password (6+ chars) works
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}