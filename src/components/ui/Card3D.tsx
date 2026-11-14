'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface Card3DProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  glow?: 'none' | 'red' | 'yellow';
  depth?: 'sm' | 'md' | 'lg';
}

export function Card3D({ children, className, glow = 'none', ...props }: Card3DProps) {
  return (
    <div className="card-scene">
      <div
        className={cn(
          'card-3d p-6 relative overflow-hidden',
          glow === 'red' && 'glow-red border-[#D71920]/40',
          glow === 'yellow' && 'glow-yellow border-[#FFD43B]/40',
          className
        )}
        {...props}
      >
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
  glow?: 'none' | 'red' | 'yellow';
  trend?: string;
}

export function StatCard({ label, value, subtext, icon, glow = 'none', trend }: StatCardProps) {
  return (
    <Card3D glow={glow}>
      <div className="flex items-center justify-between mb-3 card-layer-base">
        <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)] font-semibold">
          {label}
        </span>
        {icon && <div className="p-2 rounded-lg bg-white/[0.05] text-[var(--text-primary)]">{icon}</div>}
      </div>

      <div className="flex items-baseline gap-2 card-layer-mid">
        <span className="text-3xl font-bold font-mono tracking-tight text-[var(--text-primary)]">
          {value}
        </span>
        {trend && (
          <span className="text-xs font-medium text-[var(--accent-yellow)]">
            {trend}
          </span>
        )}
      </div>

      {subtext && (
        <p className="mt-2 text-xs text-[var(--text-muted)] card-layer-front">
          {subtext}
        </p>
      )}
    </Card3D>
  );
}

