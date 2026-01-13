// src/pages/VideoPlayer.jsx - COMPLETE ENHANCED VERSION
import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  FaPlay, 
  FaPause, 
  FaVolumeUp, 
  FaVolumeMute, 
  FaExpand,
  FaCompress,
  FaStepBackward,
  FaStepForward,
  FaArrowLeft,
  FaFilm,
  FaClosedCaptioning,
  FaDownload,
  FaCog,
  FaUndo,
  FaRedo,
  FaForward,
  FaBackward
} from "react-icons/fa";
import { getMovieDetails, getMovieStream } from "../services/tmdb";

// Define qualities for the movie
const QUALITY_OPTIONS = [
  { label: "Auto", value: "auto" },
  { label: "1080p HD", value: "1080" },
  { label: "720p HD", value: "720" },
  { label: "480p SD", value: "480" },
  { label: "360p", value: "360" }
];

// Playback speed options
const PLAYBACK_RATES = [
  { label: "0.5x", value: 0.5 },
  { label: "0.75x", value: 0.75 },
  { label: "Normal", value: 1.0 },
  { label: "1.25x", value: 1.25 },
  { label: "1.5x", value: 1.5 },
  { label: "2x", value: 2.0 }
];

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
  const [loading, setLoading] = useState(true);
  const [movieData, setMovieData] = useState(null);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedQuality, setSelectedQuality] = useState("auto");
  const [selectedSubtitle, setSelectedSubtitle] = useState(null);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [buffering, setBuffering] = useState(false);
  const [error, setError] = useState(null);
  const [touchStart, setTouchStart] = useState(null);
  const [showSkipAnimation, setShowSkipAnimation] = useState(false);
  const [skipDirection, setSkipDirection] = useState(null);
  const [videoLoaded, setVideoLoaded] = useState(false);
  
  // Hide controls after 3 seconds of inactivity
  useEffect(() => {
    let timeoutId;
    if (playing && showControls && !showSettings) {
      timeoutId = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
    return () => clearTimeout(timeoutId);
  }, [playing, showControls, showSettings]);

  // Handle fullscreen change
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (!videoRef.current) return;
      
      switch(e.key.toLowerCase()) {
        case ' ':
        case 'k':
          e.preventDefault();
          handlePlayPause();
          break;
        case 'f':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'm':
          e.preventDefault();
          toggleMute();
          break;
        case 'arrowleft':
          e.preventDefault();
          skipBackward();
          break;
        case 'arrowright':
          e.preventDefault();
          skipForward();
          break;
        case 'escape':
          if (showSettings) {
            setShowSettings(false);
          } else if (isFullscreen) {
            toggleFullscreen();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [playing, muted, isFullscreen, showSettings]);

  // Load movie data
  useEffect(() => {
    const fetchMovieData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Get movie details
        const movieDetails = await getMovieDetails(videoId);
        setMovie(movieDetails);
        
        // Get movie stream using the new TMDB function
        const streamData = await getMovieStream(videoId, movieDetails);
        setMovieData(streamData);
        
        // Auto-select first subtitle if available
        if (streamData.subtitles && streamData.subtitles.length > 0) {
          setSelectedSubtitle(streamData.subtitles[0]);
        }
        
      } catch (error) {
        console.error("Error fetching movie data:", error);
        setError("Failed to load movie. Please try again.");
        
        // Fallback to default stream
        const fallbackStream = await getMovieStream(videoId);
        setMovieData(fallbackStream);
      } finally {
        setLoading(false);
      }
    };

    if (videoId) {
      fetchMovieData();
    }
  }, [videoId]);

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (playing) {
        videoRef.current.pause();
        setPlaying(false);
      } else {
        videoRef.current.play();
        setPlaying(true);
      }
      setShowControls(true);
    }
  };

  const handleVolumeChange = (e) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
    if (videoRef.current) {
      videoRef.current.volume = vol;
      setMuted(vol === 0);
    }
    setShowControls(true);
  };

  const toggleMute = () => {
    if (videoRef.current) {
      const newMuted = !muted;
      videoRef.current.muted = newMuted;
      setMuted(newMuted);
      if (!newMuted && volume === 0) {
        setVolume(0.5);
        videoRef.current.volume = 0.5;
      }
      setShowControls(true);
    }
  };

  const toggleFullscreen = () => {
    const videoContainer = document.querySelector('.video-container');
    if (!document.fullscreenElement) {
      if (videoContainer.requestFullscreen) {
        videoContainer.requestFullscreen();
      } else if (videoContainer.webkitRequestFullscreen) {
        videoContainer.webkitRequestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
      setIsFullscreen(false);
    }
    setShowControls(true);
  };

  const skipBackward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 10);
      setSkipDirection('backward');
      setShowSkipAnimation(true);
      setTimeout(() => setShowSkipAnimation(false), 500);
      setShowControls(true);
    }
  };

  const skipForward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.min(duration, videoRef.current.currentTime + 10);
      setSkipDirection('forward');
      setShowSkipAnimation(true);
      setTimeout(() => setShowSkipAnimation(false), 500);
      setShowControls(true);
    }
  };

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return "0:00";
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleProgressClick = (e) => {
    if (!videoRef.current || !duration) return;
    
    const progressBar = e.currentTarget;
    const rect = progressBar.getBoundingClientRect();
    const clickPosition = (e.clientX - rect.left) / progressBar.offsetWidth;
    const newTime = Math.max(0, Math.min(duration, clickPosition * duration));
    
    videoRef.current.currentTime = newTime;
    setCurrentTime(newTime);
    setShowControls(true);
  };

  const changePlaybackRate = (rate) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
      setPlaybackRate(rate);
      setShowSettings(false);
    }
  };

  const changeQuality = (quality) => {
    setSelectedQuality(quality);
    setShowSettings(false);
    // In a real app, you would change the video source here
  };

  const downloadMovie = () => {
    if (movieData?.url) {
      const link = document.createElement('a');
      link.href = movieData.url;
      link.download = `${movie?.title || 'movie'}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleVideoError = (e) => {
    console.error("Video error:", e);
    setError("Failed to play video. Please try another movie.");
    setPlaying(false);
  };

  const handleTouchStart = (e) => {
    setTouchStart({
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      time: Date.now()
    });
    setShowControls(true);
  };

  const handleTouchEnd = (e) => {
    if (!touchStart || !videoRef.current) return;
    
    const touchEnd = {
      x: e.changedTouches[0].clientX,
      y: e.changedTouches[0].clientY,
      time: Date.now()
    };
    
    const deltaX = touchEnd.x - touchStart.x;
    const deltaTime = touchEnd.time - touchStart.time;
    
    // Double tap detection (for play/pause)
    if (deltaTime < 300 && Math.abs(deltaX) < 10) {
      handlePlayPause();
    }
    
    // Swipe detection (for skipping)
    if (deltaTime < 500 && Math.abs(deltaX) > 50) {
      if (deltaX > 0) {
        skipForward();
      } else {
        skipBackward();
      }
    }
    
    setTouchStart(null);
  };

  const handleMouseWheel = (e) => {
    e.preventDefault();
    if (videoRef.current) {
      const delta = e.deltaY > 0 ? -0.05 : 0.05;
      const newVolume = Math.min(1, Math.max(0, videoRef.current.volume + delta));
      videoRef.current.volume = newVolume;
      setVolume(newVolume);
      setMuted(false);
      setShowControls(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-green-500 mx-auto mb-6"></div>
          <h2 className="text-white text-2xl font-bold mb-2 animate-pulse">
            Loading Movie...
          </h2>
          <p className="text-gray-400">Preparing your viewing experience</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Skip Animation */}
      {showSkipAnimation && (
        <div className={`absolute inset-0 z-60 flex items-center justify-center pointer-events-none animate-fade-in-out`}>
          <div className={`text-6xl ${skipDirection === 'forward' ? 'text-green-500' : 'text-yellow-500'}`}>
            {skipDirection === 'forward' ? <FaForward /> : <FaBackward />}
          </div>
          <span className="text-white text-2xl font-bold ml-4">
            {skipDirection === 'forward' ? '+10s' : '-10s'}
          </span>
        </div>
      )}

      {/* Top Bar - Responsive Design */}
      <div className={`absolute top-0 left-0 right-0 z-50 flex items-center justify-between p-3 md:p-4 
        bg-gradient-to-b from-black via-black/90 to-transparent transition-all duration-300
        ${showControls ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
        <button
          onClick={() => navigate(`/movie/${videoId}`)}
          className="flex items-center gap-2 bg-black/70 hover:bg-black/90 text-white px-3 md:px-4 py-2 
                   rounded-lg transition-all duration-200 hover:scale-105 active:scale-95"
        >
          <FaArrowLeft className="text-lg md:text-xl" />
          <span className="hidden sm:inline">Back to Movie</span>
        </button>
        
        <h1 className="text-white text-base md:text-xl lg:text-2xl font-bold truncate max-w-[40%] md:max-w-[50%] 
                      text-center animate-slide-in">
          {movie?.title || "Movie Player"}
        </h1>
        
        <div className="flex items-center gap-1 md:gap-2">
          {movieData?.subtitles?.length > 0 && (
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 rounded-full hover:bg-white/20 transition-all duration-200 hover:scale-110"
              title="Subtitle Settings"
            >
              <FaClosedCaptioning size={18} className="md:size-5" />
            </button>
          )}
          <button
            onClick={downloadMovie}
            className="p-2 rounded-full hover:bg-white/20 transition-all duration-200 hover:scale-110"
            title="Download"
          >
            <FaDownload size={18} className="md:size-5" />
          </button>
          <div className="hidden md:flex items-center gap-2 text-sm text-gray-300">
            <span>HD</span>
            <div className="w-1 h-1 bg-green-500 rounded-full"></div>
            <span>{movieData?.quality || "HD"}</span>
          </div>
        </div>
      </div>

      {/* Video Container */}
      <div 
        className="video-container relative bg-black min-h-screen"
        onMouseMove={() => setShowControls(true)}
        onClick={handlePlayPause}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onWheel={handleMouseWheel}
        onDoubleClick={toggleFullscreen}
      >
        {/* Error Display */}
        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-50 animate-fade-in">
            <div className="text-6xl mb-4 text-red-500">⚠️</div>
            <h3 className="text-2xl font-bold text-white mb-2">Playback Error</h3>
            <p className="text-gray-300 text-center mb-6 max-w-md">{error}</p>
            <button
              onClick={() => {
                if (videoRef.current) {
                  videoRef.current.load();
                  setError(null);
                }
              }}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition-all duration-200 hover:scale-105"
            >
              Retry Playback
            </button>
          </div>
        )}

        {/* Video Element */}
        <video
          ref={videoRef}
          src={movieData?.url}
          className={`w-full h-screen object-contain bg-black transition-opacity duration-500 ${
            videoLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onTimeUpdate={(e) => setCurrentTime(e.target.currentTime)}
          onLoadedMetadata={(e) => {
            setDuration(e.target.duration);
            setPlaying(true);
            setVideoLoaded(true);
            setError(null);
          }}
          onWaiting={() => setBuffering(true)}
          onPlaying={() => setBuffering(false)}
          onEnded={() => {
            setPlaying(false);
            setShowControls(true);
          }}
          onError={handleVideoError}
          onCanPlay={() => setVideoLoaded(true)}
          autoPlay
          playsInline
        >
          {selectedSubtitle && (
            <track
              kind="subtitles"
              src={selectedSubtitle.src}
              srcLang={selectedSubtitle.lang}
              label={selectedSubtitle.label}
              default
            />
          )}
          Your browser does not support the video tag.
        </video>

        {/* Loading Overlay */}
        {!videoLoaded && !error && (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black flex items-center justify-center">
            <div className="text-center">
              <div className="relative">
                <div className="absolute inset-0 animate-ping rounded-full bg-green-500/20"></div>
                <div className="animate-spin rounded-full h-24 w-24 border-t-4 border-b-4 border-green-500 mx-auto mb-6"></div>
              </div>
              <h2 className="text-white text-2xl font-bold mb-2 animate-pulse">
                {movie?.title || "Loading Movie"}
              </h2>
              <p className="text-gray-400">Streaming in {movieData?.quality || "HD"}...</p>
            </div>
          </div>
        )}

        {/* Buffering Indicator */}
        {buffering && !error && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-green-500 mx-auto mb-4"></div>
              <p className="text-white animate-pulse">Buffering...</p>
              <p className="text-gray-400 text-sm mt-2">Your movie will play shortly</p>
            </div>
          </div>
        )}

        {/* Custom Controls */}
        <div 
          className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/90 to-transparent 
            p-3 md:p-4 transition-all duration-300 ${
            showControls ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Progress Bar */}
          <div className="mb-3 md:mb-4 px-1 md:px-2">
            <div 
              className="relative h-1.5 md:h-2 bg-gray-700/70 rounded-full cursor-pointer group"
              onClick={handleProgressClick}
            >
              <div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-200"
                style={{ width: `${(currentTime / duration) * 100}%` }}
              />
              <div 
                className="absolute top-1/2 w-4 h-4 md:w-5 md:h-5 bg-white rounded-full transform -translate-y-1/2 
                         opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg"
                style={{ left: `${(currentTime / duration) * 100}%` }}
              />
              <div className="absolute inset-0 rounded-full hover:bg-gray-600/20 transition-colors"></div>
            </div>
            <div className="flex justify-between text-white text-xs md:text-sm mt-2">
              <span className="font-medium">{formatTime(currentTime)}</span>
              <span className="text-gray-300">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Control Buttons */}
          <div className="flex items-center justify-between px-1 md:px-2">
            {/* Left Controls */}
            <div className="flex items-center gap-2 md:gap-4">
              <button
                onClick={handlePlayPause}
                className="text-white hover:text-green-400 transition-all duration-200 p-2 
                         hover:scale-110 active:scale-95"
              >
                {playing ? (
                  <FaPause size={20} className="md:size-6" />
                ) : (
                  <FaPlay size={20} className="md:size-6" />
                )}
              </button>

              <button
                onClick={skipBackward}
                className="text-white hover:text-yellow-400 transition-all duration-200 p-2 
                         hover:scale-110 active:scale-95 hidden sm:block"
                title="Rewind 10s"
              >
                <FaStepBackward size={16} className="md:size-5" />
              </button>

              <button
                onClick={skipForward}
                className="text-white hover:text-green-400 transition-all duration-200 p-2 
                         hover:scale-110 active:scale-95 hidden sm:block"
                title="Forward 10s"
              >
                <FaStepForward size={16} className="md:size-5" />
              </button>

              {/* Volume Control */}
              <div className="flex items-center gap-2 group">
                <button
                  onClick={toggleMute}
                  className="text-white hover:text-green-400 transition-all duration-200 p-2 
                           hover:scale-110 active:scale-95"
                  title={muted ? "Unmute" : "Mute"}
                >
                  {muted || volume === 0 ? (
                    <FaVolumeMute size={16} className="md:size-5" />
                  ) : volume < 0.5 ? (
                    <FaVolumeUp size={16} className="md:size-5" />
                  ) : (
                    <FaVolumeUp size={16} className="md:size-5" />
                  )}
                </button>
                <div className="w-0 overflow-hidden group-hover:w-20 md:group-hover:w-24 transition-all duration-300">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="w-full h-1 md:h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer 
                             [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-3 
                             [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:rounded-full 
                             [&::-webkit-slider-thumb]:bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2 md:gap-4">
              {/* Mobile Skip Buttons */}
              <div className="flex sm:hidden gap-1">
                <button
                  onClick={skipBackward}
                  className="text-white hover:text-yellow-400 transition-all duration-200 p-2 
                           hover:scale-110 active:scale-95"
                  title="Rewind 10s"
                >
                  <FaStepBackward size={14} />
                </button>
                <button
                  onClick={skipForward}
                  className="text-white hover:text-green-400 transition-all duration-200 p-2 
                           hover:scale-110 active:scale-95"
                  title="Forward 10s"
                >
                  <FaStepForward size={14} />
                </button>
              </div>

              {/* Playback Rate */}
              <div className="relative group">
                <button 
                  className="text-white text-xs md:text-sm px-2 md:px-3 py-1 bg-white/10 hover:bg-white/20 
                           rounded transition-all duration-200 hover:scale-105"
                >
                  {playbackRate}x
                </button>
                <div className="absolute bottom-full right-0 mb-2 opacity-0 invisible group-hover:opacity-100 
                              group-hover:visible transition-all duration-200 bg-gray-900/95 backdrop-blur-sm 
                              rounded-lg shadow-xl p-2 min-w-[120px] z-50">
                  {PLAYBACK_RATES.map(rate => (
                    <button
                      key={rate.value}
                      onClick={() => changePlaybackRate(rate.value)}
                      className={`block w-full text-left px-3 py-2 rounded transition-colors duration-150 
                                hover:bg-gray-800 ${
                        playbackRate === rate.value ? 'bg-green-600 text-white' : 'text-gray-300'
                      }`}
                    >
                      {rate.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quality */}
              <div className="relative group">
                <button 
                  className="text-white text-xs md:text-sm px-2 md:px-3 py-1 bg-white/10 hover:bg-white/20 
                           rounded transition-all duration-200 hover:scale-105"
                >
                  {selectedQuality === "auto" ? "Auto" : selectedQuality}
                </button>
                <div className="absolute bottom-full right-0 mb-2 opacity-0 invisible group-hover:opacity-100 
                              group-hover:visible transition-all duration-200 bg-gray-900/95 backdrop-blur-sm 
                              rounded-lg shadow-xl p-2 min-w-[100px] z-50">
                  {QUALITY_OPTIONS.map(quality => (
                    <button
                      key={quality.value}
                      onClick={() => changeQuality(quality.value)}
                      className={`block w-full text-left px-3 py-2 rounded transition-colors duration-150 
                                hover:bg-gray-800 ${
                        selectedQuality === quality.value ? 'bg-green-600 text-white' : 'text-gray-300'
                      }`}
                    >
                      {quality.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Fullscreen */}
              <button
                onClick={toggleFullscreen}
                className="text-white hover:text-green-400 transition-all duration-200 p-2 
                         hover:scale-110 active:scale-95"
                title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
              >
                {isFullscreen ? (
                  <FaCompress size={16} className="md:size-5" />
                ) : (
                  <FaExpand size={16} className="md:size-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="absolute right-2 md:right-4 top-16 md:top-20 bg-gray-900/95 backdrop-blur-sm 
                        rounded-lg shadow-2xl p-3 md:p-4 min-w-[180px] md:min-w-[200px] z-50 
                        animate-fade-in-up">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-semibold">Settings</h3>
              <button
                onClick={() => setShowSettings(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                ×
              </button>
            </div>
            
            {/* Subtitles */}
            {movieData?.subtitles?.length > 0 && (
              <div className="mb-3">
                <h4 className="text-gray-300 text-sm mb-2 font-medium">Subtitles</h4>
                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setSelectedSubtitle(null);
                      setShowSettings(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded transition-colors duration-150 ${
                      !selectedSubtitle 
                        ? 'bg-green-600 text-white' 
                        : 'text-gray-300 hover:bg-gray-800'
                    }`}
                  >
                    Off
                  </button>
                  {movieData.subtitles.map((sub) => (
                    <button
                      key={sub.lang}
                      onClick={() => {
                        setSelectedSubtitle(sub);
                        setShowSettings(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded transition-colors duration-150 ${
                        selectedSubtitle?.lang === sub.lang 
                          ? 'bg-green-600 text-white' 
                          : 'text-gray-300 hover:bg-gray-800'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {/* Audio Track (Placeholder) */}
            <div className="mb-3">
              <h4 className="text-gray-300 text-sm mb-2 font-medium">Audio</h4>
              <button className="w-full text-left px-3 py-2 rounded bg-green-600 text-white">
                English (Original)
              </button>
            </div>
          </div>
        )}

        {/* Play/Pause Center Button */}
        {!playing && showControls && (
          <button
            onClick={handlePlayPause}
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 
                     bg-black/50 backdrop-blur-sm text-white p-4 md:p-6 rounded-full 
                     transition-all duration-300 hover:scale-110 hover:bg-black/70 
                     animate-pulse-slow z-40"
          >
            <FaPlay size={32} className="md:size-40" />
          </button>
        )}
      </div>

      {/* Mobile Bottom Safe Area */}
      <div className="h-8 bg-black md:hidden"></div>
    </div>
  );
}
