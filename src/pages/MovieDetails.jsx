// src/pages/MovieDetails.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { FaStar, FaPlay, FaArrowLeft, FaCalendarAlt, FaClock, FaUsers } from "react-icons/fa";
import { getMovieDetails, getMovieVideos, getMovieCredits } from "../services/tmdb";

export default function MovieDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [videos, setVideos] = useState([]);
  const [credits, setCredits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        setLoading(true);
        const [details, videoData, creditData] = await Promise.all([
          getMovieDetails(id),
          getMovieVideos(id),
          getMovieCredits(id)
        ]);
        
        setMovie(details);
        setVideos(videoData);
        setCredits(creditData.slice(0, 10)); // Top 10 cast members
      } catch (error) {
        console.error("Error fetching movie details:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchMovieDetails();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl mb-4">Movie not found</h2>
          <button onClick={() => navigate(-1)} className="text-red-500 hover:text-red-400">
            Go back
          </button>
        </div>
      </div>
    );
  }

  const trailer = videos.find(v => v.type === "Trailer" && v.site === "YouTube");

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Back Button */}
      <div className="absolute top-4 left-4 z-50">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 bg-black/50 text-white px-4 py-2 rounded-lg hover:bg-black/70"
        >
          <FaArrowLeft /> Back
        </button>
      </div>

      {/* Hero Section */}
      <div 
        className="relative h-[60vh] bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.9)), url(https://image.tmdb.org/t/p/original${movie.backdrop_path})`
        }}
      >
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold mb-4">{movie.title}</h1>
            
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <div className="flex items-center gap-2">
                <FaStar className="text-yellow-400" />
                <span className="font-bold">{movie.vote_average?.toFixed(1)}/10</span>
              </div>
              
              <div className="flex items-center gap-2">
                <FaCalendarAlt />
                <span>{new Date(movie.release_date).getFullYear()}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <FaClock />
                <span>{movie.runtime} min</span>
              </div>
              
              {movie.genres?.map(genre => (
                <span key={genre.id} className="px-3 py-1 bg-red-600 rounded-full text-sm">
                  {genre.name}
                </span>
              ))}
            </div>

            {/* Watch Button */}
            {trailer && (
              <Link
                to={`/watch/${movie.id}`}
                className="inline-flex items-center gap-3 bg-red-600 text-white px-8 py-3 rounded-full hover:bg-red-700 font-bold text-lg"
              >
                <FaPlay /> Watch Trailer
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-3 gap-12">
          {/* Left Column - Details */}
          <div className="md:col-span-2">
            <h2 className="text-2xl font-bold mb-4">Overview</h2>
            <p className="text-gray-300 mb-8">{movie.overview}</p>

            {/* Cast */}
            {credits.length > 0 && (
              <>
                <h3 className="text-xl font-bold mb-4">Cast</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                  {credits.map(person => (
                    <div key={person.id} className="text-center">
                      <img
                        src={person.profile_path 
                          ? `https://image.tmdb.org/t/p/w200${person.profile_path}`
                          : "https://via.placeholder.com/200x300?text=Actor"
                        }
                        alt={person.name}
                        className="w-full h-48 object-cover rounded-lg mb-2"
                      />
                      <p className="font-semibold">{person.name}</p>
                      <p className="text-gray-400 text-sm">{person.character}</p>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Videos */}
            {videos.length > 0 && (
              <>
                <h3 className="text-xl font-bold mb-4">Videos</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {videos.slice(0, 4).map(video => (
                    <div key={video.id} className="relative">
                      <div className="relative pb-[56.25%] bg-gray-900 rounded-lg overflow-hidden">
                        <iframe
                          src={`https://www.youtube.com/embed/${video.key}`}
                          className="absolute top-0 left-0 w-full h-full"
                          title={video.name}
                          allowFullScreen
                        />
                      </div>
                      <p className="mt-2 font-medium">{video.name}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Right Column - Side Info */}
          <div>
            <div className="bg-gray-900 rounded-xl p-6 mb-6">
              <h3 className="text-xl font-bold mb-4">Movie Info</h3>
              
              <div className="space-y-4">
                <div>
                  <p className="text-gray-400 text-sm">Status</p>
                  <p className="font-medium">{movie.status}</p>
                </div>
                
                <div>
                  <p className="text-gray-400 text-sm">Original Language</p>
                  <p className="font-medium">{movie.original_language?.toUpperCase()}</p>
                </div>
                
                <div>
                  <p className="text-gray-400 text-sm">Budget</p>
                  <p className="font-medium">${movie.budget?.toLocaleString() || "N/A"}</p>
                </div>
                
                <div>
                  <p className="text-gray-400 text-sm">Revenue</p>
                  <p className="font-medium">${movie.revenue?.toLocaleString() || "N/A"}</p>
                </div>
              </div>
            </div>

            {/* Production Companies */}
            {movie.production_companies?.length > 0 && (
              <div className="bg-gray-900 rounded-xl p-6">
                <h3 className="text-xl font-bold mb-4">Production Companies</h3>
                <div className="space-y-3">
                  {movie.production_companies.map(company => (
                    <div key={company.id} className="flex items-center gap-3">
                      {company.logo_path && (
                        <img
                          src={`https://image.tmdb.org/t/p/w200${company.logo_path}`}
                          alt={company.name}
                          className="h-8 object-contain"
                        />
                      )}
                      <p>{company.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}