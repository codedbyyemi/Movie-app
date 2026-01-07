// src/pages/Admin.jsx - FIXED VERSION
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { uploadMovie, getAdminMovies, deleteMovie } from "../services/movieService";
// REMOVE THESE IMPORTS:
// import { storage } from "../services/firebase";
// import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export default function Admin() {
  const { currentUser } = useAuth();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    genre: "",
    duration: "",
    rating: "",
    year: "",
    videoUrl: ""
  });

  useEffect(() => {
    loadMovies();
  }, []);

  const loadMovies = async () => {
    const movies = await getAdminMovies();
    setMovies(movies);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Upload WITHOUT storage - just pass the movie data
      await uploadMovie({
        ...formData,
        // For now, use a placeholder image or TMDB image
        posterUrl: `https://via.placeholder.com/500x750?text=${encodeURIComponent(formData.title)}`
      });
      
      // Reset form and reload movies
      setFormData({
        title: "",
        description: "",
        genre: "",
        duration: "",
        rating: "",
        year: "",
        videoUrl: ""
      });
      loadMovies();
      alert("Movie added successfully!");
    } catch (error) {
      console.error("Error uploading movie:", error);
      alert("Failed to upload movie");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this movie?")) {
      await deleteMovie(id);
      loadMovies();
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // If not admin, show access denied
  if (!currentUser || !currentUser.email?.includes("admin")) {
    return (
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>
        <p className="text-red-500">Access denied. Admin only.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Add Movie Form */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold mb-4">Add New Movie</h2>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full p-2 border rounded"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full p-2 border rounded"
                  rows="3"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Genre</label>
                <input
                  type="text"
                  name="genre"
                  value={formData.genre}
                  onChange={handleChange}
                  className="w-full p-2 border rounded"
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Year</label>
                  <input
                    type="number"
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                    className="w-full p-2 border rounded"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Rating</label>
                  <input
                    type="number"
                    step="0.1"
                    name="rating"
                    value={formData.rating}
                    onChange={handleChange}
                    className="w-full p-2 border rounded"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Video URL</label>
                <input
                  type="url"
                  name="videoUrl"
                  value={formData.videoUrl}
                  onChange={handleChange}
                  className="w-full p-2 border rounded"
                  placeholder="https://example.com/video.mp4"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">
                  Note: Poster images will use placeholder. For real images, use TMDB.
                </label>
              </div>
              
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? "Adding Movie..." : "Add Movie"}
              </button>
            </div>
          </form>
        </div>
        
        {/* Movie List */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold mb-4">Movies ({movies.length})</h2>
          <div className="space-y-4">
            {movies.map((movie) => (
              <div key={movie.id} className="border p-4 rounded flex justify-between items-center">
                <div>
                  <h3 className="font-bold">{movie.title}</h3>
                  <p className="text-sm text-gray-600">{movie.genre} • {movie.year}</p>
                </div>
                <button
                  onClick={() => handleDelete(movie.id)}
                  className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                >
                  Delete
                </button>
              </div>
            ))}
            
            {movies.length === 0 && (
              <p className="text-gray-500 text-center py-8">No movies added yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}