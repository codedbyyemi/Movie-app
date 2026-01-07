// src/pages/VideoPlayer.jsx - COMPLETE FIXED VERSION
import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  FaPlay, 
  FaPause, 
  FaVolumeUp, 
  FaVolumeMute, 
  FaExpand,
  FaStepBackward,
  FaStepForward,
  FaArrowLeft,
  FaFilm
} from "react-icons/fa";
import { getMovieDetails, getMovieVideos } from "../services/tmdb";

// Different sample videos for different movies
const SAMPLE_MOVIE_VIDEOS = {
  // Action movies
  28: [
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4"
  ],
  // Comedy movies
  35: [
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4"
  ],
  // Drama movies
  18: [
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4"
  ],
  // Sci-Fi movies
  878: [
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4"
  ],
  // Horror movies
  27: [
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4"
  ],
  // Animation movies
  16: [
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
  ],
  // Default/Other
  default: [
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4"
  ]
};

export default function VideoPlayer() {
  const { videoId } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  
  const [playing, setPlaying] = useState(true);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [movie, setMovie] = useState(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [videoSource, setVideoSource] = useState("sample"); // "trailer" or "sample"
  const [movieGenre, setMovieGenre] = useState("default");

  useEffect(() => {
    const fetchMovieData = async () => {
      try {
        setLoading(true);
        console.log("Fetching movie data for ID:", videoId);
        
        // Get movie details
        const movieDetails = await getMovieDetails(videoId);
        setMovie(movieDetails);
        console.log("Movie loaded:", movieDetails?.title);
        
        // Determine movie genre for video selection
        if (movieDetails?.genres && movieDetails.genres.length > 0) {
          const primaryGenre = movieDetails.genres[0].id;
          setMovieGenre(primaryGenre.toString());
          console.log("Movie genre ID:", primaryGenre);
        }
        
        // Try to get YouTube trailer first
        const videos = await getMovieVideos(videoId);
        const youtubeTrailer = videos.find(v => 
          v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser")
        );
        
        if (youtubeTrailer) {
          // Use YouTube trailer
          const trailerUrl = `https://www.youtube.com/embed/${youtubeTrailer.key}?autoplay=1&controls=0&rel=0&modestbranding=1`;
          setVideoUrl(trailerUrl);
          setVideoSource("trailer");
          console.log("Using YouTube trailer:", youtubeTrailer.name);
        } else {
          // Use sample video based on movie genre
          const genreKey = movieGenre in SAMPLE_MOVIE_VIDEOS ? movieGenre : "default";
          const genreVideos = SAMPLE_MOVIE_VIDEOS[genreKey];
          
          // Use movie ID to pick consistent video from this genre
          const videoIndex = parseInt(videoId) % genreVideos.length;
          const sampleVideo = genreVideos[videoIndex];
          
          setVideoUrl(sampleVideo);
          setVideoSource("sample");
          console.log("Using sample video for genre", genreKey, ":", sampleVideo);
        }
        
      } catch (error) {
        console.error("Error fetching movie data:", error);
        // Fallback to default sample video
        const defaultVideos = SAMPLE_MOVIE_VIDEOS.default;
        const videoIndex = parseInt(videoId || "1") % defaultVideos.length;
        setVideoUrl(defaultVideos[videoIndex]);
        setVideoSource("sample");
      } finally {
        setLoading(false);
      }
    };

    if (videoId) {
      fetchMovieData();
    }
  }, [videoId, movieGenre]);

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (playing) {
        videoRef.current.pause();
        setPlaying(false);
      } else {
        videoRef.current.play();
        setPlaying(true);
      }
    }
  };

  const handleVolumeChange = (e) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    if (videoRef.current) {
      videoRef.current.volume = vol;
      setMuted(vol === 0);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !muted;
      setMuted(!muted);
    }
  };

  const toggleFullscreen = () => {
    const elem = videoRef.current?.parentElement || document.documentElement;
    if (!document.fullscreenElement) {
      if (elem.requestFullscreen) {
        elem.requestFullscreen();
      } else if (elem.webkitRequestFullscreen) {
        elem.webkitRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    }
  };

  const skipBackward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 10);
    }
  };

  const skipForward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.min(duration, videoRef.current.currentTime + 10);
    }
  };

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const switchToSampleVideo = () => {
    if (movie) {
      const genreKey = movieGenre in SAMPLE_MOVIE_VIDEOS ? movieGenre : "default";
      const genreVideos = SAMPLE_MOVIE_VIDEOS[genreKey];
      const videoIndex = parseInt(videoId) % genreVideos.length;
      const newVideoUrl = genreVideos[videoIndex];
      
      setVideoUrl(newVideoUrl);
      setVideoSource("sample");
      
      if (videoRef.current) {
        videoRef.current.src = newVideoUrl;
        videoRef.current.load();
        videoRef.current.play().catch(e => console.log("Play failed:", e));
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600 mx-auto"></div>
          <p className="text-white text-xl mt-4">Loading {movie?.title || "movie"}...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Back Button */}
      <div className="absolute top-4 left-4 z-50">
        <button
          onClick={() => {
            if (videoRef.current) videoRef.current.pause();
            navigate(-1);
          }}
          className="flex items-center gap-2 bg-black/70 text-white px-4 py-2 rounded-lg hover:bg-black/90 transition-colors"
        >
          <FaArrowLeft /> Back to Browse
        </button>
      </div>

      {/* Video Source Info */}
      <div className="absolute top-4 right-4 z-50 flex items-center gap-4">
        <div className="bg-black/70 text-white px-3 py-1 rounded-full text-sm">
          {videoSource === "trailer" ? "🎬 Official Trailer" : "🎥 Sample Movie"}
        </div>
        
        {videoSource === "trailer" && (
          <button
            onClick={switchToSampleVideo}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-full text-sm transition-colors"
          >
            <FaFilm /> Watch Full Sample
          </button>
        )}
      </div>

      {/* Movie Title */}
      <div className="absolute top-16 left-4 right-4 z-50">
        <h1 className="text-white text-2xl md:text-3xl font-bold truncate">
          {movie?.title || "Movie Player"}
        </h1>
        {movie?.genres && (
          <div className="flex flex-wrap gap-2 mt-2">
            {movie.genres.slice(0, 3).map(genre => (
              <span key={genre.id} className="px-2 py-1 bg-red-600/80 text-white text-xs rounded">
                {genre.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Video Player */}
      <div className="max-w-7xl mx-auto pt-24">
        <div className="relative">
          {/* YouTube Embed */}
          {videoSource === "trailer" && videoUrl.includes("youtube.com") ? (
            <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
              <iframe
                src={videoUrl}
                className="absolute top-0 left-0 w-full h-full rounded-lg"
                title={`${movie?.title} Trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                frameBorder="0"
              />
            </div>
          ) : (
            /* HTML5 Video Player */
            <div className="relative">
              <video
                ref={videoRef}
                src={videoUrl}
                className="w-full h-auto max-h-[75vh] rounded-lg"
                onTimeUpdate={(e) => setCurrentTime(e.target.currentTime)}
                onLoadedMetadata={(e) => {
                  setDuration(e.target.duration);
                  console.log("Video duration:", e.target.duration, "seconds");
                }}
                onEnded={() => setPlaying(false)}
                onClick={handlePlayPause}
                autoPlay
                controls={false}
                playsInline
                onError={(e) => {
                  console.error("Video error:", e);
                  // Fallback to different video
                  const defaultVideos = SAMPLE_MOVIE_VIDEOS.default;
                  const newIndex = (parseInt(videoId || "1") + 1) % defaultVideos.length;
                  const fallbackUrl = defaultVideos[newIndex];
                  
                  if (videoRef.current) {
                    videoRef.current.src = fallbackUrl;
                    videoRef.current.load();
                    setVideoUrl(fallbackUrl);
                  }
                }}
              />
              
              {/* Custom Video Controls for HTML5 video */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 rounded-b-lg">
                {/* Progress Bar */}
                <div className="mb-3">
                  <input
                    type="range"
                    min="0"
                    max={duration || 0}
                    value={currentTime}
                    onChange={(e) => {
                      const time = parseFloat(e.target.value);
                      setCurrentTime(time);
                      if (videoRef.current) {
                        videoRef.current.currentTime = time;
                      }
                    }}
                    className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-red-600"
                  />
                  <div className="flex justify-between text-white text-xs mt-1">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>

                {/* Control Buttons */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handlePlayPause}
                      className="text-white hover:text-red-400 transition-colors"
                    >
                      {playing ? <FaPause size={20} /> : <FaPlay size={20} />}
                    </button>

                    <button
                      onClick={skipBackward}
                      className="text-white hover:text-red-400 transition-colors"
                    >
                      <FaStepBackward size={16} />
                    </button>

                    <button
                      onClick={skipForward}
                      className="text-white hover:text-red-400 transition-colors"
                    >
                      <FaStepForward size={16} />
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={toggleMute}
                        className="text-white hover:text-red-400 transition-colors"
                      >
                        {muted || volume === 0 ? <FaVolumeMute size={16} /> : <FaVolumeUp size={16} />}
                      </button>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={volume}
                        onChange={handleVolumeChange}
                        className="w-20 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
                      />
                    </div>
                  </div>

                  <button
                    onClick={toggleFullscreen}
                    className="text-white hover:text-red-400 transition-colors"
                  >
                    <FaExpand size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Movie Info */}
        {movie && (
          <div className="mt-8 px-4 text-white">
            <h2 className="text-2xl font-bold mb-2">{movie.title}</h2>
            <p className="text-gray-300 mb-4">{movie.overview}</p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-900/50 p-3 rounded-lg">
                <p className="text-gray-400 text-sm">Release Date</p>
                <p className="font-semibold">{movie.release_date}</p>
              </div>
              
              <div className="bg-gray-900/50 p-3 rounded-lg">
                <p className="text-gray-400 text-sm">Rating</p>
                <p className="font-semibold">{movie.vote_average?.toFixed(1)}/10</p>
              </div>
              
              <div className="bg-gray-900/50 p-3 rounded-lg">
                <p className="text-gray-400 text-sm">Runtime</p>
                <p className="font-semibold">{movie.runtime} minutes</p>
              </div>
              
              <div className="bg-gray-900/50 p-3 rounded-lg">
                <p className="text-gray-400 text-sm">Status</p>
                <p className="font-semibold">{videoSource === "trailer" ? "Trailer" : "Full Sample"}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}