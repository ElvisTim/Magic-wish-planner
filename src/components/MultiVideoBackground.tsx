import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX, Play, AlertCircle, RotateCcw } from "lucide-react";

interface MultiVideoBackgroundProps {
  className?: string;
  videos?: string[]; // Array of video sources
  autoSwitch?: boolean; // Auto-switch between videos
  switchInterval?: number; // Interval in milliseconds
}

const MultiVideoBackground = ({ 
  className = "", 
  videos = ["/video.mp4", "/video1.mp4"],
  autoSwitch = false,
  switchInterval = 10000 // 10 seconds default
}: MultiVideoBackgroundProps) => {
  const [isMuted, setIsMuted] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  const currentVideo = videos[currentVideoIndex];

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.addEventListener("loadeddata", () => {
        setIsLoaded(true);
        setHasError(false);
      });
      
      video.addEventListener("error", () => {
        setHasError(true);
        setIsLoaded(false);
      });
      
      video.addEventListener("play", () => {
        setIsPlaying(true);
      });
      
      video.addEventListener("pause", () => {
        setIsPlaying(false);
      });
    }
  }, [currentVideoIndex]);

  // Auto-switch videos
  useEffect(() => {
    if (autoSwitch && videos.length > 1 && isPlaying) {
      const interval = setInterval(() => {
        setCurrentVideoIndex((prev) => (prev + 1) % videos.length);
      }, switchInterval);

      return () => clearInterval(interval);
    }
  }, [autoSwitch, videos.length, isPlaying, switchInterval]);

  const toggleMute = () => {
    const video = videoRef.current;
    if (video) {
      video.muted = !video.muted;
      setIsMuted(video.muted);
    }
  };

  const playVideo = () => {
    const video = videoRef.current;
    if (video) {
      video.play().catch(console.error);
    }
  };

  const switchToNextVideo = () => {
    if (videos.length > 1) {
      setCurrentVideoIndex((prev) => (prev + 1) % videos.length);
      setIsLoaded(false); // Reset loading state
    }
  };

  // If there's an error or no video file, show a fallback
  if (hasError) {
    return (
      <div className={`relative overflow-hidden video-container bg-gradient-to-br from-red-100 to-red-200 ${className}`}>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center p-8">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-red-700 mb-2">Video Not Available</h3>
            <p className="text-red-600 mb-4">
              Please add your video files to the public folder
              <br />
              <span className="text-sm">Looking for: {currentVideo}</span>
            </p>
            <div className="space-x-2">
              <Button onClick={playVideo} variant="outline" className="bg-white/80">
                <Play className="w-4 h-4 mr-2" />
                Try Again
              </Button>
              {videos.length > 1 && (
                <Button onClick={switchToNextVideo} variant="outline" className="bg-white/80">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Next Video
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden video-container ${className}`}>
      <video
        ref={videoRef}
        key={currentVideoIndex} // Force re-render when video changes
        className={`w-full h-full object-cover transition-opacity duration-1000 ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        onError={() => setHasError(true)}
      >
        <source src={currentVideo} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      
      {/* Loading state */}
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-gray-600">Loading video...</p>
            {videos.length > 1 && (
              <p className="text-sm text-gray-500 mt-2">
                Video {currentVideoIndex + 1} of {videos.length}
              </p>
            )}
          </div>
        </div>
      )}
      
      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-black/20" />
      
      {/* Control buttons */}
      <div className="absolute top-4 right-4 flex gap-2">
        {/* Mute toggle button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleMute}
          className="bg-black/50 hover:bg-black/70 text-white border-0"
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </Button>
        
        {/* Video switch button (only show if multiple videos) */}
        {videos.length > 1 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={switchToNextVideo}
            className="bg-black/50 hover:bg-black/70 text-white border-0"
            title={`Switch to video ${((currentVideoIndex + 1) % videos.length) + 1}`}
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        )}
      </div>
      
      {/* Play button if video is paused */}
      {isLoaded && !isPlaying && (
        <Button
          variant="ghost"
          size="lg"
          onClick={playVideo}
          className="absolute inset-0 m-auto bg-black/50 hover:bg-black/70 text-white border-0 w-16 h-16 rounded-full"
        >
          <Play className="w-8 h-8" />
        </Button>
      )}
      
      {/* Video indicator (only show if multiple videos) */}
      {videos.length > 1 && isLoaded && (
        <div className="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
          {currentVideoIndex + 1} / {videos.length}
        </div>
      )}
    </div>
  );
};

export default MultiVideoBackground;
