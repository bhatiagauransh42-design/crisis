'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export type CaseStatus = 'Active' | 'On Hold' | 'Closed';

interface StatusBadgeProps {
  status: CaseStatus | string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const normalized = status.toLowerCase();

  const isGreen = normalized === 'active';
  const isPurple = normalized === 'on hold' || normalized === 'pending';
  const isGrey = normalized === 'closed' || normalized === 'archived';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide border font-mono backdrop-blur-md',
        isGreen && 'bg-[var(--accent-green)]/15 text-[var(--accent-green)] border-[var(--accent-green)]/35 shadow-[0_0_12px_var(--accent-green-glow)]',
        isPurple && 'bg-[var(--accent-purple)]/15 text-[var(--accent-purple)] border-[var(--accent-purple)]/35 shadow-[0_0_12px_var(--accent-purple-glow)]',
        isGrey && 'bg-slate-700/20 text-slate-400 border-slate-600/30',
        className
      )}
    >
      <span
        className={cn(
          'w-1.5 h-1.5 rounded-full',
          isGreen && 'bg-[var(--accent-green)] shadow-[0_0_6px_var(--accent-green)] animate-pulse',
          isPurple && 'bg-[var(--accent-purple)] shadow-[0_0_6px_var(--accent-purple)]',
          isGrey && 'bg-slate-500'
        )}
      />
      {status}
    </span>
  );
}
