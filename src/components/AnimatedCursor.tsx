import { useEffect, useState } from "react";

interface CursorPosition {
  x: number;
  y: number;
}

interface CursorState {
  isHoveringInteractive: boolean;
  isHoveringVideo: boolean;
  isHoveringNonInteractive: boolean;
}

const AnimatedCursor = () => {
  const [position, setPosition] = useState<CursorPosition>({ x: 0, y: 0 });
  const [cursorState, setCursorState] = useState<CursorState>({
    isHoveringInteractive: false,
    isHoveringVideo: false,
    isHoveringNonInteractive: false,
  });

  useEffect(() => {
    const updateCursorPosition = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };

    const updateCursorState = () => {
      const interactiveElements = document.querySelectorAll(
        'button, a, [role="button"], input, textarea, select, [tabindex]:not([tabindex="-1"])'
      );
      const videoElements = document.querySelectorAll("video");
      
      const mouseX = position.x;
      const mouseY = position.y;

      // Check if hovering over interactive elements
      let isHoveringInteractive = false;
      interactiveElements.forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (
          mouseX >= rect.left &&
          mouseX <= rect.right &&
          mouseY >= rect.top &&
          mouseY <= rect.bottom
        ) {
          isHoveringInteractive = true;
        }
      });

      // Check if hovering over video elements
      let isHoveringVideo = false;
      videoElements.forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (
          mouseX >= rect.left &&
          mouseX <= rect.right &&
          mouseY >= rect.top &&
          mouseY <= rect.bottom
        ) {
          isHoveringVideo = true;
        }
      });

      // Check if hovering over non-interactive areas (body minus interactive elements)
      const isHoveringNonInteractive = !isHoveringInteractive && !isHoveringVideo;

      setCursorState({
        isHoveringInteractive,
        isHoveringVideo,
        isHoveringNonInteractive,
      });
    };

    document.addEventListener("mousemove", updateCursorPosition);
    document.addEventListener("mousemove", updateCursorState);

    return () => {
      document.removeEventListener("mousemove", updateCursorPosition);
      document.removeEventListener("mousemove", updateCursorState);
    };
  }, [position]);

  const getCursorClass = () => {
    if (cursorState.isHoveringInteractive) {
      return "cursor-pointer scale-110";
    } else if (cursorState.isHoveringVideo) {
      return "cursor-pointer scale-125 rotate-12";
    } else if (cursorState.isHoveringNonInteractive) {
      return "animate-pulse";
    }
    return "";
  };

  return (
    <div
      className={`fixed pointer-events-none z-50 cursor-container cursor-transition ${getCursorClass()}`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: "translate(-50%, -50%)",
      }}
    >
      {/* Default cursor arrow */}
      <div className="w-6 h-6 relative">
        <svg
          className="w-full h-full drop-shadow-lg"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M5.65376 12.3673H5.46026L5.31717 12.4976L0.500002 16.8829L0.500002 1.19841L11.7841 12.3673H5.65376Z"
            fill="currentColor"
            stroke="white"
            strokeWidth="1"
          />
        </svg>
        
        {/* Hand cursor for interactive elements */}
        {cursorState.isHoveringInteractive && (
          <div className="absolute inset-0 flex items-center justify-center">
            <svg
              className="w-4 h-4 text-primary"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M18 11V6C18 4.34315 16.6569 3 15 3C13.3431 3 12 4.34315 12 6V11M18 11V16C18 17.6569 16.6569 19 15 19H9C7.34315 19 6 17.6569 6 16V11M18 11H15M12 11V6C12 4.34315 10.6569 3 9 3C7.34315 3 6 4.34315 6 6V11M12 11H9"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}
        
        {/* Special cursor for video */}
        {cursorState.isHoveringVideo && (
          <div className="absolute inset-0 flex items-center justify-center">
            <svg
              className="w-4 h-4 text-blue-500"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M8 5V19L19 12L8 5Z"
                fill="currentColor"
              />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnimatedCursor;
