// src/App.jsx - FIXED VERSION
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from "./context/AuthContext";

import './index.css';

// Import components
import Home from './pages/Home';
import Watchlist from './pages/Watchlist';
import VideoPlayer from './pages/VideoPlayer';
import Search from './pages/Search';
import MovieDetails from './pages/MovieDetails';
import Favorites from "./pages/Favorites";
import NotFound from "./pages/NotFound";
import SignIn from "./pages/SignIn";
import Navbar from "./components/Navbar"; // Use your proper Navbar component
import Profile from "./pages/Profile";

// Main App component
export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Routes without Navbar (full screen pages) */}
          <Route path="/signin" element={<SignIn />} />
          
          {/* Routes with Navbar */}
          <Route path="/*" element={
            <>
              <Navbar />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/search" element={<Search />} />
                <Route path="/watchlist" element={<Watchlist />} />
                <Route path="/watch/:videoId" element={<VideoPlayer />} />
                <Route path="/movie/:id" element={<MovieDetails />} />
                <Route path="/favorites" element={<Favorites />} />
                <Route path="*" element={<NotFound />} />
                <Route path="/profile" element={<Profile />} />

              </Routes>
            </>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}