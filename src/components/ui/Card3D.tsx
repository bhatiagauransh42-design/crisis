'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface Card3DProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  glow?: 'none' | 'purple' | 'green' | 'white' | 'crimson';
  depth?: 'sm' | 'md' | 'lg';
  angular?: boolean;
}

export function Card3D({ children, className, glow = 'none', angular = true, ...props }: Card3DProps) {
  return (
    <div className="card-scene">
      <div
        className={cn(
          'card-3d p-6 relative overflow-hidden backdrop-blur-2xl transition-all duration-300',
          angular ? 'clip-corner-tr' : 'rounded-xl',
          glow === 'purple' && 'glow-purple border-[#6D28D9]/50 shadow-[0_0_30px_rgba(109,40,217,0.35)]',
          glow === 'green' && 'glow-toxic border-[#10B981]/50 shadow-[0_0_30px_rgba(16,185,129,0.35)]',
          glow === 'white' && 'glow-white border-white/40 shadow-[0_0_25px_rgba(245,245,245,0.4)]',
          glow === 'crimson' && 'glow-crimson border-[#E11D48]/50 shadow-[0_0_30px_rgba(225,29,72,0.4)]',
          className
        )}
        {...props}
      >
        {/* Subtle angular specular sheen */}
        <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-bl from-white/10 to-transparent pointer-events-none" />
        {children}
      </div>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  glow?: 'none' | 'purple' | 'green' | 'white' | 'crimson';
  trend?: string;
  tagColor?: 'purple' | 'green' | 'white' | 'crimson' | 'grey';
}

export function StatCard({ label, value, subtext, icon, glow = 'none', trend, tagColor = 'green' }: StatCardProps) {
  return (
    <Card3D glow={glow} className="border border-white/10">
      <div className="flex items-center justify-between mb-3 card-layer-base">
        <span className="text-[11px] uppercase tracking-wider text-[#9E9EAE] font-semibold flex items-center gap-2 font-display">
          <span className={cn(
            "w-1.5 h-1.5 rounded-full",
            tagColor === 'green' ? "bg-[#10B981] shadow-[0_0_8px_#10B981]" :
            tagColor === 'purple' ? "bg-[#6D28D9] shadow-[0_0_8px_#6D28D9]" :
            tagColor === 'white' ? "bg-white shadow-[0_0_8px_#FFFFFF]" :
            tagColor === 'crimson' ? "bg-[#E11D48] shadow-[0_0_8px_#E11D48]" :
            "bg-[#5A5A6E]"
          )} />
          {label}
        </span>
        {icon && (
          <div className="p-2.5 bg-white/[0.04] border border-white/10 text-white clip-chamfer">
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-2.5 card-layer-mid my-1">
        <span className="text-3xl font-extrabold font-mono tracking-tight text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.25)]">
          {value}
        </span>
        {trend && (
          <span className={cn(
            "text-xs font-mono font-medium px-2 py-0.5 border clip-angular",
            tagColor === 'green' ? "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30" :
            tagColor === 'purple' ? "bg-[#6D28D9]/20 text-[#A855F7] border-[#6D28D9]/40" :
            tagColor === 'white' ? "bg-white/10 text-white border-white/30" :
            tagColor === 'crimson' ? "bg-[#E11D48]/15 text-[#E11D48] border-[#E11D48]/30" :
            "bg-white/[0.05] text-[#9E9EAE] border-white/10"
          )}>
            {trend}
          </span>
        )}
      </div>

      {subtext && (
        <p className="mt-2 text-xs text-[#5A5A6E] card-layer-front font-data">
          {subtext}
        </p>
      )}
    </Card3D>
  );
}
