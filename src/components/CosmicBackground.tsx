import React, { useMemo } from "react";

export function CosmicBackground() {
  // Generate static pseudo-random stars so there's zero runtime CPU cost
  const stars = useMemo(() => {
    const starList = [];
    const count = 90;
    for (let i = 0; i < count; i++) {
      const x = (i * 19.3 + 7) % 100;
      const y = (i * 31.7 + 13) % 100;
      const size = (i % 3 === 0) ? 2 : (i % 5 === 0) ? 2.5 : 1.2;
      const opacity = 0.2 + ((i * 7) % 65) / 100;
      const delay = (i % 7) * 0.7;
      const duration = 2.5 + (i % 5) * 0.8;
      starList.push({ id: i, x, y, size, opacity, delay, duration });
    }
    return starList;
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none transition-colors duration-500"
      style={{ backgroundColor: "var(--color-bg)" }}
    >
      {/* 1. Deep Space Base Gradient tied to theme colors */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(ellipse at 80% 20%, color-mix(in srgb, var(--color-primary) 12%, transparent) 0%, color-mix(in srgb, var(--color-bg) 85%, transparent) 65%, var(--color-bg) 100%)",
        }}
      />

      {/* 2. Textured Cratered Dark Moon/Planet (Upper-Right Quadrant) */}
      <div
        className="absolute -top-24 -right-24 sm:-top-32 sm:-right-32 md:-top-44 md:-right-44 lg:-top-56 lg:-right-56 
                   w-[380px] h-[380px] sm:w-[540px] sm:h-[540px] md:w-[720px] md:h-[720px] lg:w-[860px] lg:h-[860px] 
                   rounded-full transition-all duration-700 opacity-90"
        style={{
          background:
            "radial-gradient(circle at 32% 32%, color-mix(in srgb, var(--color-text) 18%, #171821) 0%, #10121a 40%, var(--color-bg) 80%, #000000 100%)",
          boxShadow:
            "inset -40px -40px 90px rgba(0, 0, 0, 0.98), inset 6px 6px 25px rgba(255, 255, 255, 0.15), 0 0 100px color-mix(in srgb, var(--color-primary) 20%, transparent)",
          /* Clamp planet size on tiny mobile to avoid overflow */
          maxWidth: "calc(100vw + 48px)",
          maxHeight: "calc(100vw + 48px)",
        }}
      >
        {/* Subtle Crater Texture Layers */}
        <div
          className="absolute inset-0 rounded-full opacity-30 mix-blend-overlay pointer-events-none"
          style={{
            backgroundImage: `
              radial-gradient(circle at 45% 40%, rgba(0,0,0,0.7) 0%, transparent 12%),
              radial-gradient(circle at 60% 30%, rgba(0,0,0,0.65) 0%, transparent 15%),
              radial-gradient(circle at 35% 60%, rgba(0,0,0,0.6) 0%, transparent 10%),
              radial-gradient(circle at 50% 68%, rgba(0,0,0,0.8) 0%, transparent 18%),
              radial-gradient(circle at 25% 42%, rgba(255,255,255,0.15) 0%, transparent 8%),
              radial-gradient(circle at 68% 55%, rgba(0,0,0,0.75) 0%, transparent 14%),
              radial-gradient(circle at 72% 70%, rgba(0,0,0,0.85) 0%, transparent 22%)
            `,
          }}
        />
        {/* Subtle Planet Atmosphere Rim Glow */}
        <div
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            boxShadow:
              "inset 2px 2px 8px rgba(255, 255, 255, 0.25), inset -2px -2px 12px color-mix(in srgb, var(--color-primary) 35%, transparent)",
          }}
        />
      </div>

      {/* 3. Glowing Celestial Nebula Light (Bottom-Left & Bottom Edge) - dynamically tinted by theme */}
      <div
        className="absolute -bottom-24 -left-20 w-[min(600px,90vw)] h-[550px] sm:w-[min(850px,95vw)] sm:h-[700px] rounded-full blur-[140px] pointer-events-none transition-all duration-700"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--color-primary) 35%, transparent) 0%, color-mix(in srgb, var(--color-accent) 20%, transparent) 45%, transparent 75%)",
        }}
      />
      <div
        className="absolute bottom-0 right-1/4 w-[min(500px,80vw)] h-[300px] blur-[120px] pointer-events-none transition-all duration-700"
        style={{
          background:
            "radial-gradient(ellipse, color-mix(in srgb, var(--color-accent) 22%, transparent) 0%, transparent 70%)",
        }}
      />

      {/* 4. Twinkling Stars Layer */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-80">
        {stars.map((star) => (
          <circle
            key={star.id}
            cx={`${star.x}%`}
            cy={`${star.y}%`}
            r={star.size}
            fill="#FFFFFF"
            opacity={star.opacity}
            style={{
              animation: `cosmicTwinkle ${star.duration}s ease-in-out infinite alternate`,
              animationDelay: `${star.delay}s`,
            }}
          />
        ))}
      </svg>

      {/* Star Twinkle Keyframes */}
      <style>{`
        @keyframes cosmicTwinkle {
          0% { opacity: 0.15; transform: scale(0.85); }
          50% { opacity: 0.85; transform: scale(1.15); }
          100% { opacity: 0.25; transform: scale(0.9); }
        }
      `}</style>

      {/* 5. Vignette mask ensuring ultra-clean text contrast */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, color-mix(in srgb, var(--color-bg) 80%, black) 100%)",
        }}
      />
    </div>
  );
}
