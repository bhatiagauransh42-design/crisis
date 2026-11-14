'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';

type Theme = 'dark' | 'light';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  isTransitioning: boolean;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'dark',
  toggleTheme: () => {},
  isTransitioning: false,
});

export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    // Default to dark mode command center
    document.documentElement.classList.add('dark');
  }, []);

  const runSymbioteTransition = useCallback((targetTheme: Theme) => {
    // Check if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      if (targetTheme === 'dark') {
        document.documentElement.classList.remove('light');
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.classList.add('light');
      }
      setTheme(targetTheme);
      return;
    }

    setIsTransitioning(true);
    const canvas = canvasRef.current;
    if (!canvas) {
      setTheme(targetTheme);
      setIsTransitioning(false);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let startTime: number | null = null;
    const duration = 1400; // 1.4s cinematic transition

    // 12 Tendril Anchor points around viewport edges
    const tendrils = Array.from({ length: 12 }, (_, i) => {
      const angle = (i / 12) * Math.PI * 2;
      return {
        startX: canvas.width / 2 + Math.cos(angle) * (canvas.width * 0.6),
        startY: canvas.height / 2 + Math.sin(angle) * (canvas.height * 0.6),
        ctrlX: canvas.width / 2 + (Math.random() - 0.5) * 300,
        ctrlY: canvas.height / 2 + (Math.random() - 0.5) * 300,
        maxRadius: Math.max(canvas.width, canvas.height) * 0.45,
      };
    });

    const render = (now: number) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (targetTheme === 'dark') {
        // Dark symbiote consumption effect
        ctx.fillStyle = '#080808';

        // Organic spreading blobs
        tendrils.forEach((t) => {
          const currentRadius = t.maxRadius * Math.pow(progress, 1.2);
          ctx.beginPath();
          ctx.arc(t.startX, t.startY, currentRadius, 0, Math.PI * 2);
          ctx.fill();
        });

        // Center merging mass
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) * progress * 0.85, 0, Math.PI * 2);
        ctx.fill();

        // Brief abstract glowing nodes ("white symbiote eyes") flash between 55% - 75%
        if (progress > 0.55 && progress < 0.75) {
          const eyeProgress = (progress - 0.55) / 0.2;
          const eyeAlpha = Math.sin(eyeProgress * Math.PI) * 0.35; // Soft 35% opacity peak
          const centerX = canvas.width / 2;
          const centerY = canvas.height / 2 - 40;

          ctx.save();
          ctx.fillStyle = `rgba(255, 255, 255, ${eyeAlpha})`;
          ctx.shadowColor = '#ffffff';
          ctx.shadowBlur = 20;

          // Left subtle organic oval
          ctx.beginPath();
          ctx.ellipse(centerX - 90, centerY, 42, 16, -0.25, 0, Math.PI * 2);
          ctx.fill();

          // Right subtle organic oval
          ctx.beginPath();
          ctx.ellipse(centerX + 90, centerY, 42, 16, 0.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Apply HTML theme class at 60% transition point
        if (progress >= 0.6 && !document.documentElement.classList.contains('dark')) {
          document.documentElement.classList.remove('light');
          document.documentElement.classList.add('dark');
        }
      } else {
        // Light dissolve
        ctx.fillStyle = `rgba(248, 249, 250, ${progress})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (progress >= 0.5 && !document.documentElement.classList.contains('light')) {
          document.documentElement.classList.remove('dark');
          document.documentElement.classList.add('light');
        }
      }

      if (progress < 1) {
        requestAnimationFrame(render);
      } else {
        setTheme(targetTheme);
        setIsTransitioning(false);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    requestAnimationFrame(render);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    runSymbioteTransition(next);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, isTransitioning }}>
      {children}
      {/* Full-screen Venom transition Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`fixed inset-0 pointer-events-none z-[9999] transition-opacity duration-300 ${
          isTransitioning ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </ThemeContext.Provider>
  );
}

