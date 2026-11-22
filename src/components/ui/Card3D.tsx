'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface Card3DProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  glow?: 'none' | 'purple' | 'green';
  depth?: 'sm' | 'md' | 'lg';
}

export function Card3D({ children, className, glow = 'none', ...props }: Card3DProps) {
  return (
    <div className="card-scene">
      <div
        className={cn(
          'card-3d p-6 relative overflow-hidden backdrop-blur-xl',
          glow === 'purple' && 'glow-purple border-[var(--accent-purple)]/50',
          glow === 'green' && 'glow-green border-[var(--accent-green)]/50',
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
  glow?: 'none' | 'purple' | 'green';
  trend?: string;
  tagColor?: 'purple' | 'green' | 'grey';
}

export function StatCard({ label, value, subtext, icon, glow = 'none', trend, tagColor = 'green' }: StatCardProps) {
  return (
    <Card3D glow={glow}>
      <div className="flex items-center justify-between mb-3 card-layer-base">
        <span className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)] font-semibold flex items-center gap-2">
          <span className={cn(
            "w-1.5 h-1.5 rounded-full",
            tagColor === 'green' ? "bg-[var(--accent-green)] shadow-[0_0_8px_var(--accent-green)]" :
            tagColor === 'purple' ? "bg-[var(--accent-purple)] shadow-[0_0_8px_var(--accent-purple)]" :
            "bg-[var(--text-muted)]"
          )} />
          {label}
        </span>
        {icon && (
          <div className="p-2.5 rounded-xl bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)]">
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-2.5 card-layer-mid my-1">
        <span className="text-3xl font-bold font-mono tracking-tight text-[var(--text-primary)]">
          {value}
        </span>
        {trend && (
          <span className={cn(
            "text-xs font-mono font-medium px-2 py-0.5 rounded-md border",
            tagColor === 'green' ? "bg-[var(--accent-green)]/10 text-[var(--accent-green)] border-[var(--accent-green)]/20" :
            tagColor === 'purple' ? "bg-[var(--accent-purple)]/10 text-[var(--accent-purple)] border-[var(--accent-purple)]/20" :
            "bg-white/[0.05] text-[var(--text-secondary)] border-white/10"
          )}>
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
