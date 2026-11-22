'use client';

import React, { useState } from 'react';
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
  Menu,
  X,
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
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <>
      {/* =====================================================================
          ANDROID / MOBILE TOP HEADER BAR (Hidden on Desktop md:)
          ===================================================================== */}
      <header className="md:hidden sticky top-0 z-40 w-full bg-[#0B0B10]/95 border-b border-[#6D28D9]/30 backdrop-blur-xl px-4 py-3 flex items-center justify-between select-none pt-safe">
        <Link href="/" className="flex items-center gap-2.5">
          <VenomLogo size={32} />
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black tracking-wider uppercase text-white font-display">
                VENOM // CMS
              </span>
              <span className="text-[8px] px-1 py-0.2 font-mono bg-[#6D28D9]/25 text-[#A855F7] border border-[#6D28D9]/40 clip-angular">
                SYMBIOTE
              </span>
            </div>
            <span className="text-[9px] text-[#5A5A6E] tracking-widest font-mono uppercase">
              Tactical Command
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          {/* Compact Audio Resonator for Mobile */}
          <AudioController />

          {/* Hamburger Menu Trigger Button with 44px Touch Target */}
          <button
            type="button"
            onClick={() => setIsMobileOpen((prev) => !prev)}
            aria-label="Toggle Navigation Drawer"
            className="w-10 h-10 flex items-center justify-center rounded bg-white/[0.04] border border-white/10 text-white active:bg-[#6D28D9]/30 transition-colors"
          >
            {isMobileOpen ? <X size={20} className="text-[#A855F7]" /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* =====================================================================
          ANDROID / MOBILE DRAWER OVERLAY & PANEL
          ===================================================================== */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop blur */}
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
            onClick={() => setIsMobileOpen(false)}
            aria-hidden="true"
          />

          {/* Slide-in Drawer */}
          <div className="relative w-72 max-w-[85vw] h-full bg-[#0B0B10] border-r border-[#6D28D9]/40 p-5 flex flex-col justify-between overflow-y-auto pt-safe pb-safe shadow-[0_0_50px_rgba(109,40,217,0.4)]">
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <VenomLogo size={32} />
                  <span className="text-xs font-extrabold uppercase tracking-wider text-white font-display">
                    VENOM // CMS
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileOpen(false)}
                  className="w-8 h-8 flex items-center justify-center rounded text-white/60 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Mobile Nav Items with Ergonomic Finger Targets (min-h-[48px]) */}
              <nav className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsMobileOpen(false)}
                      className={cn(
                        'flex items-center gap-3.5 px-4 py-3 min-h-[48px] text-xs font-bold tracking-wider uppercase transition-all duration-200 group relative clip-corner-tr',
                        isActive
                          ? 'bg-gradient-to-r from-[#6D28D9]/30 via-[#3B1D6E]/20 to-transparent text-white border-l-2 border-[#6D28D9] shadow-[0_0_20px_rgba(109,40,217,0.3)]'
                          : 'text-[#9E9EAE] hover:text-white hover:bg-white/[0.04] border-l-2 border-transparent'
                      )}
                    >
                      {isActive && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_#FFFFFF]" />
                      )}
                      <Icon
                        size={18}
                        className={cn(
                          'transition-colors',
                          isActive ? 'text-white drop-shadow-[0_0_6px_rgba(245,245,245,0.8)]' : 'opacity-70 group-hover:text-[#A855F7]'
                        )}
                      />
                      <span className="font-display text-xs">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Mobile Drawer Footer */}
            <div className="pt-4 border-t border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase text-[#9E9EAE]">Audio Resonator</span>
                <AudioController />
              </div>

              <div className="flex items-center justify-between px-3 py-2.5 rounded bg-black/60 border border-white/5 text-[11px] text-[#5A5A6E] font-mono clip-corner-tr">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-[#10B981]" />
                  <span className="text-white/80">Zero-PII Guard</span>
                </div>
                <span className="text-[#10B981] font-bold text-[10px] tracking-widest animate-pulse">ACTIVE</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          DESKTOP SIDEBAR (Visible on md: and above)
          ===================================================================== */}
      <aside className="hidden md:flex w-64 border-r border-[#6D28D9]/25 bg-[#0B0B10]/95 min-h-screen flex-col justify-between p-4 select-none relative z-30 backdrop-blur-2xl">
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
    </>
  );
}
