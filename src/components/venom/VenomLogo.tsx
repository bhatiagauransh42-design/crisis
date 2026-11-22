'use client';

import React from 'react';

interface VenomLogoProps {
  className?: string;
  size?: number;
  glow?: boolean;
}

export function VenomLogo({ className = '', size = 36, glow = true }: VenomLogoProps) {
  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {glow && (
        <div 
          className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#6D28D9]/40 via-white/20 to-[#10B981]/20 blur-md pointer-events-none"
        />
      )}
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10 transition-transform duration-300 hover:scale-105"
      >
        {/* Symbiote Head Silhouette */}
        <path
          d="M 50 8 C 22 8 8 28 8 52 C 8 74 24 92 48 95 C 49 95 51 95 52 95 C 76 92 92 74 92 52 C 92 28 78 8 50 8 Z"
          fill="#0B0B10"
          stroke="#6D28D9"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Glossy Symbiote Vein Highlights */}
        <path
          d="M 50 12 C 40 20 28 35 24 50 C 22 58 24 70 30 80"
          stroke="rgba(109, 40, 217, 0.4)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M 50 12 C 60 20 72 35 76 50 C 78 58 76 70 70 80"
          stroke="rgba(245, 245, 245, 0.25)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Left Piercing Angular Venom Eye */}
        <path
          d="M 22 42 C 28 38 42 39 46 54 C 44 60 38 66 32 67 C 24 68 20 56 22 42 Z"
          fill="#F5F5F5"
          className="drop-shadow-[0_0_10px_rgba(245,245,245,0.85)]"
        />
        {/* Left Eye Jagged Iris Cut */}
        <path
          d="M 30 46 C 36 44 42 47 43 53 C 40 57 35 62 29 61 C 24 60 24 54 30 46 Z"
          fill="#FFFFFF"
        />

        {/* Right Piercing Angular Venom Eye */}
        <path
          d="M 78 42 C 72 38 58 39 54 54 C 56 60 62 66 68 67 C 76 68 80 56 78 42 Z"
          fill="#F5F5F5"
          className="drop-shadow-[0_0_10px_rgba(245,245,245,0.85)]"
        />
        {/* Right Eye Jagged Iris Cut */}
        <path
          d="M 70 46 C 64 44 58 47 57 53 C 60 57 65 62 71 61 C 76 60 76 54 70 46 Z"
          fill="#FFFFFF"
        />

        {/* Predatory Jagged Symbiote Mouth / Teeth Contour */}
        <path
          d="M 36 76 C 44 82 56 82 64 76 C 61 79 57 81 50 81 C 43 81 39 79 36 76 Z"
          fill="#F5F5F5"
          opacity="0.8"
        />
      </svg>
    </div>
  );
}
