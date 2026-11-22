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
  Sparkles,
  Layers,
  Moon,
  Sun,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/venom/ThemeProvider';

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
  const { theme, toggleTheme, isTransitioning } = useTheme();

  return (
    <aside className="w-64 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] min-h-screen flex flex-col justify-between p-4 select-none relative z-20 backdrop-blur-2xl">
      <div>
        {/* Pinterest-Inspired Cyber Brand Header */}
        <div className="flex items-center gap-3 px-3 py-4 mb-6 border-b border-[var(--border-subtle)]">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--accent-purple)] to-[var(--accent-green)] p-[1px] shadow-[0_0_16px_var(--accent-purple-glow)]">
            <div className="w-full h-full bg-[#121820] rounded-[11px] flex items-center justify-center text-[var(--accent-green)]">
              <Sparkles size={18} className="text-[var(--accent-green)]" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-bold tracking-wider uppercase text-[var(--text-primary)]">
                Crisis CMS
              </h1>
              <span className="text-[9px] px-1.5 py-0.2 rounded font-mono bg-[var(--accent-purple)]/20 text-[var(--accent-purple)] border border-[var(--accent-purple)]/30">
                PRO
              </span>
            </div>
            <p className="text-[10px] text-[var(--text-muted)] tracking-widest font-mono">
              SLATE MATRIX HUD
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 group relative',
                  isActive
                    ? 'bg-gradient-to-r from-[var(--accent-purple)]/20 to-[var(--accent-green)]/10 text-[var(--text-primary)] border border-[var(--border-strong)] shadow-[0_0_18px_rgba(168,85,247,0.15)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.04]'
                )}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-gradient-to-b from-[var(--accent-purple)] to-[var(--accent-green)] rounded-r-full" />
                )}
                <Icon
                  size={16}
                  className={cn(
                    'transition-colors',
                    isActive ? 'text-[var(--accent-green)]' : 'opacity-70 group-hover:text-[var(--accent-purple)]'
                  )}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Controls: Cyber Theme Toggle & Security Status */}
      <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
        <button
          onClick={toggleTheme}
          disabled={isTransitioning}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.04] transition-all border border-[var(--border-subtle)] cursor-pointer hover:border-[var(--accent-purple)]/40"
        >
          <span className="flex items-center gap-2">
            {theme === 'dark' ? <Moon size={15} className="text-[var(--accent-purple)]" /> : <Sun size={15} className="text-[var(--accent-green)]" />}
            <span>{theme === 'dark' ? 'Bio-Symbiote' : 'Clean Slate'}</span>
          </span>
          <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-[var(--accent-purple)]/15 text-[var(--accent-purple)] border border-[var(--accent-purple)]/30">
            Shift
          </span>
        </button>

        <div className="flex items-center justify-between px-3 text-[11px] text-[var(--text-muted)] font-mono">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--accent-green)] shadow-[0_0_8px_var(--accent-green)] animate-pulse" />
            <span>Zero-PII Guard</span>
          </div>
          <span className="text-[var(--accent-green)] font-semibold text-[10px]">ACTIVE</span>
        </div>
      </div>
    </aside>
  );
}
