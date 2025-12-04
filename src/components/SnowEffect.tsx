import { useEffect, useState } from "react";

const SnowEffect = () => {
  const [snowflakes, setSnowflakes] = useState<Array<{
    id: number;
    left: number;
    animationDuration: number;
    animationDelay: number;
    size: number;
    opacity: number;
    rotation: number;
  }>>([]);

  useEffect(() => {
    const generateSnowflakes = () => {
      const flakes = Array.from({ length: 80 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        animationDuration: Math.random() * 4 + 3, // 3-7 seconds
        animationDelay: Math.random() * 3,
        size: Math.random() * 15 + 8, // 8-23px
        opacity: Math.random() * 0.8 + 0.2, // 0.2-1.0
        rotation: Math.random() * 360, // Random starting rotation
      }));
      setSnowflakes(flakes);
    };

    generateSnowflakes();
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-10 overflow-hidden">
      {/* Background snow overlay for atmosphere */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/5 via-transparent to-transparent" />
      
      {/* Main snowflakes (white circular flakes) */}
      {snowflakes.map((flake) => (
        <div
          key={flake.id}
          className="absolute select-none"
          style={{
            left: `${flake.left}%`,
            top: '-20px',
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            backgroundColor: '#ffffff',
            borderRadius: '9999px',
            boxShadow: '0 0 8px rgba(255,255,255,0.6)',
            filter: 'blur(0.3px)',
            animation: `snowflake-drift ${flake.animationDuration}s linear infinite`,
            animationDelay: `${flake.animationDelay}s`,
            transform: `rotate(${flake.rotation}deg)`,
          }}
        />
      ))}
      
      {/* Additional floating snow particles */}
      {Array.from({ length: 40 }, (_, i) => (
        <div
          key={`particle-${i}`}
          className="absolute w-1 h-1 bg-white rounded-full snow-particle"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            opacity: Math.random() * 0.7 + 0.3,
            animationDelay: `${Math.random() * 3}s`,
          }}
        />
      ))}
      
      {/* Large flakes for depth (soft white discs) */}
      {Array.from({ length: 15 }, (_, i) => {
        const size = Math.random() * 20 + 20;
        return (
          <div
            key={`large-${i}`}
            className="absolute select-none"
            style={{
              left: `${Math.random() * 100}%`,
              top: '-30px',
              width: `${size}px`,
              height: `${size}px`,
              opacity: Math.random() * 0.4 + 0.2,
              backgroundColor: '#ffffff',
              borderRadius: '9999px',
              boxShadow: '0 0 12px rgba(255,255,255,0.75)',
              filter: 'blur(0.6px)',
              animation: `snowflake ${Math.random() * 3 + 4}s linear infinite`,
              animationDelay: `${Math.random() * 2}s`,
            }}
          />
        );
      })}
      
      {/* Wind effect - subtle movement */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/2 to-transparent animate-pulse" />
      
      {/* Snow accumulation at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white/10 to-transparent" />
      
      {/* Additional atmospheric snow */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/3 via-transparent to-white/5" />
    </div>
  );
};

export default SnowEffect;
