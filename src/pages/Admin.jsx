import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaUpload, FaVideo, FaImage, FaSave, FaTrash } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { uploadMovie, getAdminMovies, deleteMovie } from "../services/movieService";
import { storage} from "../services/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
// import { collection, query, where, getDocs } from "firebase/firestore";

export default function Admin() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    genre: "",
    year: "",
    duration: "",
    director: "",
    cast: "",
    rating: "",
    trailerUrl: "",
  });
  
  const [videoFile, setVideoFile] = useState(null);
  const [posterFile, setPosterFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/');
      return;
    }
    loadMovies();
  }, [user, navigate]);

  const loadMovies = async () => {
    try {
      setLoading(true);
      const adminMovies = await getAdminMovies(user.uid);
      setMovies(adminMovies);
    } catch (error) {
      console.error("Error loading movies:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileUpload = async (file, path) => {
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    return await getDownloadURL(storageRef);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!videoFile) {
      alert("Please select a video file");
      return;
    }

    try {
      setUploading(true);
      
      // Upload files
      const videoUrl = await handleFileUpload(videoFile, `movies/${Date.now()}_${videoFile.name}`);
      const posterUrl = posterFile 
        ? await handleFileUpload(posterFile, `posters/${Date.now()}_${posterFile.name}`)
        : null;
      const bannerUrl = bannerFile 
        ? await handleFileUpload(bannerFile, `banners/${Date.now()}_${bannerFile.name}`)
        : null;

      const movieData = {
        ...formData,
        videoUrl,
        posterUrl,
        bannerUrl,
        uploadedBy: user.uid,
        uploadedAt: new Date().toISOString(),
        views: 0,
        likes: 0,
      };

      await uploadMovie(movieData);
      
      alert("Movie uploaded successfully!");
      setFormData({
        title: "",
        description: "",
        genre: "",
        year: "",
        duration: "",
        director: "",
        cast: "",
        rating: "",
        trailerUrl: "",
      });
      setVideoFile(null);
      setPosterFile(null);
      setBannerFile(null);
      
      loadMovies();
    } catch (error) {
      console.error("Error uploading movie:", error);
      alert("Error uploading movie");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (movieId) => {
    if (window.confirm("Are you sure you want to delete this movie?")) {
      try {
        await deleteMovie(movieId);
        loadMovies();
        alert("Movie deleted successfully");
      } catch (error) {
        console.error("Error deleting movie:", error);
        alert("Error deleting movie");
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* UPLOAD FORM */}
          <div className="lg:col-span-2">
            <div className="bg-gray-900 rounded-2xl p-8">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <FaUpload /> Upload New Movie
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-gray-400 mb-2">Movie Title *</label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-gray-800 rounded-lg focus:outline-none 
                               focus:ring-2 focus:ring-red-600"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-2">Year *</label>
                    <input
                      type="number"
                      name="year"
                      value={formData.year}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-gray-800 rounded-lg focus:outline-none 
                               focus:ring-2 focus:ring-red-600"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-2">Genre *</label>
                    <input
                      type="text"
                      name="genre"
                      value={formData.genre}
                      onChange={handleInputChange}
                      required
                      placeholder="Action, Comedy, Drama"
                      className="w-full px-4 py-3 bg-gray-800 rounded-lg focus:outline-none 
                               focus:ring-2 focus:ring-red-600"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-2">Duration (minutes) *</label>
                    <input
                      type="number"
                      name="duration"
                      value={formData.duration}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-gray-800 rounded-lg focus:outline-none 
                               focus:ring-2 focus:ring-red-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-400 mb-2">Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    required
                    rows={4}
                    className="w-full px-4 py-3 bg-gray-800 rounded-lg focus:outline-none 
                             focus:ring-2 focus:ring-red-600 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-gray-400 mb-2">Director</label>
                    <input
                      type="text"
                      name="director"
                      value={formData.director}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-800 rounded-lg focus:outline-none 
                               focus:ring-2 focus:ring-red-600"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-2">Cast</label>
                    <input
                      type="text"
                      name="cast"
                      value={formData.cast}
                      onChange={handleInputChange}
                      placeholder="Actor 1, Actor 2, Actor 3"
                      className="w-full px-4 py-3 bg-gray-800 rounded-lg focus:outline-none 
                               focus:ring-2 focus:ring-red-600"
                    />
                  </div>
                </div>

                {/* FILE UPLOADS */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-gray-400 mb-2">
                      <FaVideo className="inline mr-2" /> Video File *
                    </label>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => setVideoFile(e.target.files[0])}
                      required
                      className="w-full text-gray-400"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-2">
                      <FaImage className="inline mr-2" /> Poster Image
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setPosterFile(e.target.files[0])}
                      className="w-full text-gray-400"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 mb-2">
                      <FaImage className="inline mr-2" /> Banner Image
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setBannerFile(e.target.files[0])}
                      className="w-full text-gray-400"
                    />
                  </div>
                </div>

                {uploading && (
                  <div className="mt-4">
                    <div className="w-full bg-gray-700 rounded-full h-2.5">
                      <div 
                        className="bg-red-600 h-2.5 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                    <p className="text-center text-gray-400 mt-2">Uploading... {progress}%</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={uploading}
                  className="w-full bg-red-600 text-white py-4 rounded-lg font-semibold
                           hover:bg-red-700 transition-colors disabled:opacity-50 
                           disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  <FaSave /> {uploading ? 'Uploading...' : 'Upload Movie'}
                </button>
              </form>
            </div>
          </div>

          {/* UPLOADED MOVIES */}
          <div>
            <div className="bg-gray-900 rounded-2xl p-8">
              <h2 className="text-2xl font-bold mb-6">Your Movies</h2>
              
              <div className="space-y-4 max-h-[600px] overflow-y-auto">
                {movies.length === 0 ? (
                  <p className="text-gray-400 text-center py-8">No movies uploaded yet</p>
                ) : (
                  movies.map(movie => (
                    <div key={movie.id} className="bg-gray-800 p-4 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold">{movie.title}</h3>
                          <p className="text-gray-400 text-sm">{movie.year}</p>
                          <p className="text-gray-400 text-sm">
                            {movie.views} views • {movie.likes} likes
                          </p>
                        </div>
                        <button
                          onClick={() => handleDelete(movie.id)}
                          className="text-red-500 hover:text-red-600"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* STATS */}
            <div className="bg-gray-900 rounded-2xl p-8 mt-8">
              <h2 className="text-2xl font-bold mb-6">Statistics</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-gray-400">Total Movies</p>
                  <p className="text-3xl font-bold">{movies.length}</p>
                </div>
                <div>
                  <p className="text-gray-400">Total Views</p>
                  <p className="text-3xl font-bold">
                    {movies.reduce((sum, movie) => sum + (movie.views || 0), 0)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}