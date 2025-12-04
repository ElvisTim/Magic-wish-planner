import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX, Play, AlertCircle } from "lucide-react";

interface VideoBackgroundProps {
  className?: string;
  videoSource?: string; // Allow custom video source
}

const VideoBackground = ({ className = "", videoSource = "/video.mp4" }: VideoBackgroundProps) => {
  const [isMuted, setIsMuted] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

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
  }, []);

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

  // If there's an error or no video file, show a fallback
  if (hasError) {
    return (
      <div className={`relative overflow-hidden video-container bg-gradient-to-br from-red-100 to-red-200 ${className}`}>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center p-8">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-red-700 mb-2">Video Not Available</h3>
            <p className="text-red-600 mb-4">Please add your video.mp4 file to the public folder</p>
            <Button onClick={playVideo} variant="outline" className="bg-white/80">
              <Play className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden video-container ${className}`}>
      <video
        ref={videoRef}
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
        <source src={videoSource} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      
      {/* Loading state */}
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-gray-600">Loading video...</p>
          </div>
        </div>
      )}
      
      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-black/20" />
      
      {/* Mute toggle button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleMute}
        className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white border-0"
      >
        {isMuted ? (
          <VolumeX className="w-4 h-4" />
        ) : (
          <Volume2 className="w-4 h-4" />
        )}
      </Button>
      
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
    </div>
  );
};

export default VideoBackground;
