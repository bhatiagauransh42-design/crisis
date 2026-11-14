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
  ShieldAlert,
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
    <aside className="w-64 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] min-h-screen flex flex-col justify-between p-4 select-none">
      <div>
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-3 py-4 mb-6 border-b border-[var(--border-subtle)]">
          <div className="w-8 h-8 rounded-lg bg-[var(--accent-red)]/15 border border-[var(--accent-red)] flex items-center justify-center text-[var(--accent-red)] shadow-[0_0_12px_var(--accent-red-glow)]">
            <ShieldAlert size={18} />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-wider uppercase text-[var(--text-primary)]">
              Crisis CMS
            </h1>
            <p className="text-[10px] text-[var(--text-muted)] tracking-widest font-mono">
              CONFIDENTIAL
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200',
                  isActive
                    ? 'bg-white/[0.08] text-[var(--text-primary)] border-l-2 border-[var(--accent-red)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.04]'
                )}
              >
                <Icon size={16} className={isActive ? 'text-[var(--accent-red)]' : 'opacity-70'} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Controls: Venom Theme Toggle & Security Status */}
      <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
        <button
          onClick={toggleTheme}
          disabled={isTransitioning}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.04] transition-all border border-[var(--border-subtle)] cursor-pointer"
        >
          <span className="flex items-center gap-2">
            {theme === 'dark' ? <Moon size={15} /> : <Sun size={15} />}
            {theme === 'dark' ? 'Symbiote Mode' : 'Light Mode'}
          </span>
          <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-white/[0.05]">
            Toggle
          </span>
        </button>

        <div className="flex items-center gap-2 px-3 text-[11px] text-[var(--text-muted)] font-mono">
          <span className="w-2 h-2 rounded-full bg-[var(--status-active)] animate-pulse" />
          <span>Zero-PII Guard Active</span>
        </div>
      </div>
    </aside>
  );
}

