'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export type CaseStatus = 'Active' | 'On Hold' | 'Closed' | 'Critical';

interface StatusBadgeProps {
  status: CaseStatus | string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const normalized = status.toLowerCase();

  const isToxicGreen = normalized === 'active';
  const isSymbiotePurple = normalized === 'on hold' || normalized === 'pending';
  const isCrimson = normalized === 'critical' || normalized === 'escalated';
  const isMutedGrey = normalized === 'closed' || normalized === 'archived';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold tracking-wider uppercase border font-mono backdrop-blur-md clip-angular transition-transform hover:scale-105',
        isToxicGreen && 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/40 shadow-[0_0_12px_rgba(16,185,129,0.3)]',
        isSymbiotePurple && 'bg-[#6D28D9]/20 text-[#A855F7] border-[#6D28D9]/40 shadow-[0_0_14px_rgba(109,40,217,0.35)]',
        isCrimson && 'bg-[#E11D48]/20 text-[#E11D48] border-[#E11D48]/40 shadow-[0_0_14px_rgba(225,29,72,0.4)]',
        isMutedGrey && 'bg-white/[0.03] text-[#5A5A6E] border-white/10',
        className
      )}
    >
      <span
        className={cn(
          'w-1.5 h-1.5 rounded-full',
          isToxicGreen && 'bg-[#10B981] shadow-[0_0_8px_#10B981] animate-pulse',
          isSymbiotePurple && 'bg-[#A855F7] shadow-[0_0_8px_#A855F7]',
          isCrimson && 'bg-[#E11D48] shadow-[0_0_8px_#E11D48] animate-ping',
          isMutedGrey && 'bg-[#5A5A6E]'
        )}
      />
      {status}
    </span>
  );
}
