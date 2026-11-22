'use client';

import React from 'react';
import Link from 'next/link';
import { VenomLogo } from '@/components/venom/VenomLogo';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#050507] flex flex-col items-center justify-center p-6 relative overflow-hidden text-center select-none">
      {/* Background ambient lighting */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-[#6D28D9]/15 blur-[160px] pointer-events-none -top-20 -left-20" />
      <div className="absolute w-[500px] h-[500px] rounded-full bg-[#10B981]/10 blur-[160px] pointer-events-none -bottom-20 -right-20" />

      <div className="relative z-10 max-w-lg space-y-6">
        <VenomLogo size={90} className="mx-auto" />

        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-extrabold uppercase tracking-widest text-white drop-shadow-[0_0_25px_rgba(245,245,245,0.4)] font-display">
            404
          </h1>
          <p className="text-xl md:text-2xl font-bold uppercase text-[#6D28D9] tracking-wider font-display">
            &ldquo;We are Venom. This page is not.&rdquo;
          </p>
          <p className="text-xs text-[#9E9EAE] max-w-sm mx-auto leading-relaxed font-data">
            The coordinates you queried have been consumed by the symbiote. Return to the Command Center to resume operations.
          </p>
        </div>

        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#6D28D9] hover:bg-[#8B5CF6] text-white text-xs font-bold uppercase tracking-widest clip-angular transition-all shadow-[0_0_20px_rgba(109,40,217,0.5)] cursor-pointer"
          >
            <ArrowLeft size={16} />
            Return to Command Center
          </Link>
        </div>
      </div>
    </div>
  );
}
