import { useState } from "react";
import { Button } from "@/components/ui/button";
import VideoBackground from "@/components/VideoBackground";
import MultiVideoBackground from "@/components/MultiVideoBackground";
import { Play, Square } from "lucide-react";

const VideoExample = () => {
  const [showMultiVideo, setShowMultiVideo] = useState(false);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold text-center mb-8">Video Examples</h1>
        
        {/* Single Video Example */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Single Video (video1.mp4)</h2>
          <div className="h-64 rounded-lg overflow-hidden">
            <VideoBackground 
              className="h-full" 
              videoSource="/video1.mp4"
            />
          </div>
        </div>

        {/* Multi Video Example */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Multi Video Player</h2>
            <Button 
              onClick={() => setShowMultiVideo(!showMultiVideo)}
              variant="outline"
            >
              {showMultiVideo ? (
                <>
                  <Square className="w-4 h-4 mr-2" />
                  Stop Auto-Switch
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Start Auto-Switch
                </>
              )}
            </Button>
          </div>
          
          <div className="h-64 rounded-lg overflow-hidden">
            <MultiVideoBackground 
              className="h-full"
              videos={["/video.mp4", "/video1.mp4"]}
              autoSwitch={showMultiVideo}
              switchInterval={5000}
            />
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 p-6 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">Setup Instructions:</h3>
          <ul className="text-blue-700 space-y-1 text-sm">
            <li>• Add your video.mp4 file to the public/ folder</li>
            <li>• Add your video1.mp4 file to the public/ folder</li>
            <li>• Videos will auto-play muted and loop seamlessly</li>
            <li>• Use the rotate button to manually switch videos</li>
            <li>• Use the volume button to toggle sound</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default VideoExample;
