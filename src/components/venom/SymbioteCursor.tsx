'use client';

import React, { useEffect, useRef, useState } from 'react';

export function SymbioteCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [trail, setTrail] = useState<{ x: number; y: number; id: number }[]>([]);
  const [isTouchDevice, setIsTouchDevice] = useState(true);

  useEffect(() => {
    // Disable on touch devices
    if (window.matchMedia('(pointer: coarse)').matches) {
      return;
    }
    setIsTouchDevice(false);

    let counter = 0;
    const handleMouseMove = (e: MouseEvent) => {
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX - 6}px, ${e.clientY - 6}px, 0)`;
      }

      // Add trail point every few moves
      counter++;
      if (counter % 2 === 0) {
        setTrail((prev) => [
          ...prev.slice(-6),
          { x: e.clientX, y: e.clientY, id: Date.now() + Math.random() },
        ]);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  if (isTouchDevice) return null;

  return (
    <>
      {/* Primary Piercing White/Purple Cursor Core */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-3 h-3 rounded-full bg-white border border-[#6D28D9] shadow-[0_0_12px_#6D28D9] pointer-events-none z-[99999] transition-transform duration-75 will-change-transform"
      />

      {/* Symbiote Tendril Tail Drops */}
      {trail.map((point, index) => {
        const opacity = (index + 1) / trail.length * 0.45;
        const size = Math.max(2, (index + 1) * 1.5);
        return (
          <div
            key={point.id}
            aria-hidden="true"
            className="fixed rounded-full pointer-events-none z-[99998] transition-opacity duration-300"
            style={{
              left: point.x - size / 2,
              top: point.y - size / 2,
              width: size,
              height: size,
              backgroundColor: index % 2 === 0 ? '#6D28D9' : '#0B0B10',
              boxShadow: index % 2 === 0 ? '0 0 8px #6D28D9' : 'none',
              opacity,
            }}
          />
        );
      })}
    </>
  );
}
