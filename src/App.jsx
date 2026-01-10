// src/App.jsx - CORRECTED VERSION
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from "./context/AuthContext";
import DarkModeWrapper from "./components/DarkModeWrapper";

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
import Navbar from "./components/Navbar";
import Profile from "./pages/Profile";

// Main App component
export default function App() {
  return (
    <AuthProvider>
      <Router>
        <DarkModeWrapper> {/* Wrap ALL routes with DarkModeWrapper */}
          <Routes>
            {/* Sign-in pages (without navbar) */}
            <Route path="/" element={<SignIn />} />
            <Route path="/signin" element={<SignIn />} />
            
            {/* All app pages with navbar */}
            <Route path="/home" element={
              <>
                <Navbar />
                <Home />
              </>
            } />
            
            <Route path="/search" element={
              <>
                <Navbar />
                <Search />
              </>
            } />
            
            <Route path="/watch/:videoId" element={
              <>
                <Navbar />
                <VideoPlayer />
              </>
            } />
            
            <Route path="/movie/:id" element={
              <>
                <Navbar />
                <MovieDetails />
              </>
            } />
            
            <Route path="/profile" element={
              <>
                <Navbar />
                <Profile />
              </>
            } />
            
            <Route path="/watchlist" element={
              <>
                <Navbar />
                <Watchlist />
              </>
            } />
            
            <Route path="/favorites" element={
              <>
                <Navbar />
                <Favorites />
              </>
            } />
            
            {/* 404 page */}
            <Route path="*" element={
              <>
                <Navbar />
                <NotFound />
              </>
            } />
          </Routes>
        </DarkModeWrapper>
      </Router>
    </AuthProvider>
  );
}