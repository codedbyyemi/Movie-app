import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaPlay, FaPause, FaVolumeUp, FaVolumeMute, FaExpand, 
         FaStepBackward, FaStepForward, FaClosedCaptioning } from "react-icons/fa";
import { getMovieDetails } from "../services/tmdb";
import { getVideoUrl } from "../services/movieService";

export default function VideoPlayerPage() {
  const { videoId } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const videoRef = useState(null);

  useEffect(() => {
    const fetchVideo = async () => {
      try {
        setLoading(true);
        const [movieDetails, url] = await Promise.all([
          getMovieDetails(videoId),
          getVideoUrl(videoId)
        ]);
        
        setMovie(movieDetails);
        setVideoUrl(url || `https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4`);
      } catch (error) {
        console.error("Error fetching video:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchVideo();
  }, [videoId]);

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (playing) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setPlaying(!playing);
    }
  };

  const handleSeek = (e) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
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
    const elem = document.documentElement;
    if (!fullscreen) {
      if (elem.requestFullscreen) {
        elem.requestFullscreen();
      }
      setFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setFullscreen(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Loading video...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* BACK BUTTON */}
      <div className="absolute top-4 left-4 z-50">
        <button
          onClick={() => navigate(-1)}
          className="bg-black/50 text-white px-4 py-2 rounded-lg hover:bg-black/70 transition-colors"
        >
          ← Back
        </button>
      </div>

      {/* VIDEO PLAYER */}
      <div className={`relative ${fullscreen ? 'fixed inset-0 z-50 bg-black' : 'max-w-7xl mx-auto'}`}>
        <div className="relative">
          <video
            ref={videoRef}
            src={videoUrl}
            className="w-full h-screen object-contain bg-black"
            onTimeUpdate={(e) => setCurrentTime(e.target.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.target.duration)}
            onEnded={() => setPlaying(false)}
            autoPlay
            controls={false}
          />

          {/* VIDEO CONTROLS */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-6">
            {/* PROGRESS BAR */}
            <div className="mb-4">
              <input
                type="range"
                min="0"
                max={duration}
                value={currentTime}
                onChange={handleSeek}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer 
                         [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 
                         [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full 
                         [&::-webkit-slider-thumb]:bg-red-600"
              />
              <div className="flex justify-between text-white text-sm mt-1">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* CONTROL BUTTONS */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={handlePlayPause}
                  className="text-white hover:text-red-500 transition-colors"
                >
                  {playing ? <FaPause size={24} /> : <FaPlay size={24} />}
                </button>

                <button className="text-white hover:text-red-500 transition-colors">
                  <FaStepBackward size={20} />
                </button>

                <button className="text-white hover:text-red-500 transition-colors">
                  <FaStepForward size={20} />
                </button>

                {/* VOLUME */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={toggleMute}
                    className="text-white hover:text-red-500 transition-colors"
                  >
                    {muted || volume === 0 ? <FaVolumeMute size={20} /> : <FaVolumeUp size={20} />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="w-24 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                </div>

                <button className="text-white hover:text-red-500 transition-colors">
                  <FaClosedCaptioning size={20} />
                </button>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-white">
                  {movie?.title}
                </span>
                <button
                  onClick={toggleFullscreen}
                  className="text-white hover:text-red-500 transition-colors"
                >
                  <FaExpand size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOVIE INFO (Only show when not fullscreen) */}
      {!fullscreen && movie && (
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="text-white">
            <h1 className="text-3xl font-bold mb-4">{movie.title}</h1>
            <p className="text-gray-300 text-lg mb-6">{movie.overview}</p>
            
            <div className="flex flex-wrap gap-4">
              <div className="bg-gray-900 p-4 rounded-lg">
                <h3 className="text-gray-400 text-sm">Release Date</h3>
                <p className="font-semibold">{movie.release_date}</p>
              </div>
              
              <div className="bg-gray-900 p-4 rounded-lg">
                <h3 className="text-gray-400 text-sm">Rating</h3>
                <p className="font-semibold">{movie.vote_average.toFixed(1)}/10</p>
              </div>
              
              <div className="bg-gray-900 p-4 rounded-lg">
                <h3 className="text-gray-400 text-sm">Runtime</h3>
                <p className="font-semibold">{movie.runtime} min</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}