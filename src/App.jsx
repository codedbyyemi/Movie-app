import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import MovieDetails from "./pages/MovieDetails";
import Search from "./pages/Search";
import Watchlist from "./pages/Watchlist";
import VideoPlayerPage from "./pages/VideoPlayerPage";
import Admin from "./pages/Admin";
import Profile from "./pages/Profile";
import Footer from "./components/Footer";
import { AuthProvider } from "./context/AuthContext";
import { MovieProvider } from "./context/MovieContext";

export default function App() {
  return (
    <AuthProvider>
      <MovieProvider>
        <Router>
          <div className="bg-black min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/movie/:id" element={<MovieDetails />} />
                <Route path="/search" element={<Search />} />
                <Route path="/watchlist" element={<Watchlist />} />
                <Route path="/watch/:videoId" element={<VideoPlayerPage />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/profile" element={<Profile />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </MovieProvider>
    </AuthProvider>
  );
}