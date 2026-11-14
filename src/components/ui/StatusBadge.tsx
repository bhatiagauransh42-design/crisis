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
  const isYellow = normalized === 'on hold' || normalized === 'pending';
  const isRed = normalized === 'closed' || normalized === 'critical';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide border',
        isGreen && 'bg-[#22c55e]/10 text-[#22c55e] border-[#22c55e]/25',
        isYellow && 'bg-[#ffd43b]/10 text-[#ffd43b] border-[#ffd43b]/25',
        isRed && 'bg-[#d71920]/10 text-[#d71920] border-[#d71920]/25',
        className
      )}
    >
      <span
        className={cn(
          'w-1.5 h-1.5 rounded-full',
          isGreen && 'bg-[#22c55e] shadow-[0_0_8px_#22c55e]',
          isYellow && 'bg-[#ffd43b] shadow-[0_0_8px_#ffd43b]',
          isRed && 'bg-[#d71920] shadow-[0_0_8px_#d71920]'
        )}
      />
      {status}
    </span>
  );
}

