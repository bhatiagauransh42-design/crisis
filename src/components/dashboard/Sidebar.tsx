'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderOpen,
  PlusCircle,
  Clock,
  Archive,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { VenomLogo } from '@/components/venom/VenomLogo';
import { AudioController } from '@/components/venom/AudioController';

const navItems = [
  { label: 'Overview', href: '/', icon: LayoutDashboard },
  { label: 'All Cases', href: '/cases', icon: FolderOpen },
  { label: 'Register Case', href: '/cases/new', icon: PlusCircle },
  { label: 'Follow-ups', href: '/follow-ups', icon: Clock },
  { label: 'Closures', href: '/closures', icon: Archive },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r border-[#6D28D9]/25 bg-[#0B0B10]/95 min-h-screen flex flex-col justify-between p-4 select-none relative z-30 backdrop-blur-2xl">
      <div>
        {/* Venom Symbiote Brand Header */}
        <div className="flex items-center gap-3 px-3 py-4 mb-6 border-b border-white/10 relative">
          <VenomLogo size={38} />
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-extrabold tracking-wider uppercase text-white font-display">
                VENOM // CMS
              </h1>
              <span className="text-[9px] px-1.5 py-0.2 font-mono bg-[#6D28D9]/25 text-[#A855F7] border border-[#6D28D9]/40 clip-angular">
                SYMBIOTE
              </span>
            </div>
            <p className="text-[10px] text-[#5A5A6E] tracking-widest font-mono uppercase">
              Tactical Command
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3.5 py-2.5 text-xs font-bold tracking-wider uppercase transition-all duration-200 group relative clip-corner-tr',
                  isActive
                    ? 'bg-gradient-to-r from-[#6D28D9]/30 via-[#3B1D6E]/20 to-transparent text-white border-l-2 border-[#6D28D9] shadow-[0_0_20px_rgba(109,40,217,0.3)]'
                    : 'text-[#9E9EAE] hover:text-white hover:bg-white/[0.04] border-l-2 border-transparent'
                )}
              >
                {isActive && (
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_#FFFFFF]" />
                )}
                <Icon
                  size={16}
                  className={cn(
                    'transition-colors',
                    isActive ? 'text-white drop-shadow-[0_0_6px_rgba(245,245,245,0.8)]' : 'opacity-70 group-hover:text-[#A855F7]'
                  )}
                />
                <span className="font-display text-[11px]">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Controls: Audio Ambient Synthesizer & Zero-PII Status */}
      <div className="pt-4 border-t border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono uppercase text-[#9E9EAE]">Audio Resonator</span>
          <AudioController />
        </div>

        <div className="flex items-center justify-between px-2 py-2 rounded bg-black/40 border border-white/5 text-[11px] text-[#5A5A6E] font-mono clip-corner-tr">
          <div className="flex items-center gap-2">
            <ShieldCheck size={14} className="text-[#10B981]" />
            <span className="text-white/80">Zero-PII Guard</span>
          </div>
          <span className="text-[#10B981] font-bold text-[10px] tracking-widest animate-pulse">ACTIVE</span>
        </div>
      </div>
    </aside>
  );
}
