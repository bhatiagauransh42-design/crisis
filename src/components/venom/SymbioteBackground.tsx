'use client';

import React, { useEffect, useRef } from 'react';

export function SymbioteBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize, { passive: true });

    // Organic Floating Symbiote Tendril Blobs
    const tendrilCount = 7;
    const blobs = Array.from({ length: tendrilCount }, (_, i) => ({
      x: (width / (tendrilCount + 1)) * (i + 1),
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: 140 + Math.random() * 120,
      phase: Math.random() * Math.PI * 2,
      color: i % 2 === 0 ? 'rgba(59, 29, 110, 0.08)' : 'rgba(109, 40, 217, 0.06)',
    }));

    let time = 0;

    const render = () => {
      time += 0.008;
      ctx.clearRect(0, 0, width, height);

      if (!prefersReducedMotion) {
        // Draw oozing organic gradients
        blobs.forEach((b) => {
          b.x += b.vx + Math.sin(time + b.phase) * 0.3;
          b.y += b.vy + Math.cos(time + b.phase) * 0.3;

          if (b.x < -100) b.x = width + 100;
          if (b.x > width + 100) b.x = -100;
          if (b.y < -100) b.y = height + 100;
          if (b.y > height + 100) b.y = -100;

          const grad = ctx.createRadialGradient(b.x, b.y, 10, b.x, b.y, b.radius);
          grad.addColorStop(0, b.color);
          grad.addColorStop(1, 'transparent');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <>
      {/* Dynamic Symbiote Tendril Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[-2] opacity-75"
      />
      {/* Subtle Scanline Overlay */}
      <div className="fixed inset-0 pointer-events-none z-[-1] scanlines opacity-40" />
    </>
  );
}
