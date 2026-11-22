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
    // Default to dark slate mode
    document.documentElement.classList.add('dark');
  }, []);

  const runSymbioteTransition = useCallback((targetTheme: Theme) => {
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
    const duration = 1300; // 1.3s cinematic transition

    // 12 Tendril Anchor points around viewport edges
    const tendrils = Array.from({ length: 14 }, (_, i) => {
      const angle = (i / 14) * Math.PI * 2;
      return {
        startX: canvas.width / 2 + Math.cos(angle) * (canvas.width * 0.65),
        startY: canvas.height / 2 + Math.sin(angle) * (canvas.height * 0.65),
        ctrlX: canvas.width / 2 + (Math.random() - 0.5) * 350,
        ctrlY: canvas.height / 2 + (Math.random() - 0.5) * 350,
        maxRadius: Math.max(canvas.width, canvas.height) * 0.48,
        color: i % 2 === 0 ? '#0B0F14' : '#141A23',
        glowColor: i % 2 === 0 ? '#A855F7' : '#10B981',
      };
    });

    const render = (now: number) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (targetTheme === 'dark') {
        // Dark Bio-Symbiote with Purple & Emerald edge sheen
        tendrils.forEach((t) => {
          const currentRadius = t.maxRadius * Math.pow(progress, 1.25);
          ctx.beginPath();
          ctx.arc(t.startX, t.startY, currentRadius, 0, Math.PI * 2);
          ctx.fillStyle = t.color;
          ctx.fill();
        });

        // Center merging cyber mass
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) * progress * 0.9, 0, Math.PI * 2);
        ctx.fillStyle = '#0B0F14';
        ctx.fill();

        // Biometric glowing energy pulses (Neon Purple & Emerald Green) between 50% - 75%
        if (progress > 0.48 && progress < 0.78) {
          const pulseProgress = (progress - 0.48) / 0.3;
          const pulseAlpha = Math.sin(pulseProgress * Math.PI) * 0.45;
          const centerX = canvas.width / 2;
          const centerY = canvas.height / 2 - 30;

          ctx.save();
          // Left Violet Orbital Node
          ctx.fillStyle = `rgba(168, 85, 247, ${pulseAlpha})`;
          ctx.shadowColor = '#A855F7';
          ctx.shadowBlur = 28;
          ctx.beginPath();
          ctx.ellipse(centerX - 100, centerY, 48, 18, -0.2, 0, Math.PI * 2);
          ctx.fill();

          // Right Emerald Orbital Node
          ctx.fillStyle = `rgba(16, 185, 129, ${pulseAlpha})`;
          ctx.shadowColor = '#10B981';
          ctx.shadowBlur = 28;
          ctx.beginPath();
          ctx.ellipse(centerX + 100, centerY, 48, 18, 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Apply HTML theme class at 55% transition point
        if (progress >= 0.55 && !document.documentElement.classList.contains('dark')) {
          document.documentElement.classList.remove('light');
          document.documentElement.classList.add('dark');
        }
      } else {
        // Light Slate dissolve
        ctx.fillStyle = `rgba(241, 245, 249, ${progress})`;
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
