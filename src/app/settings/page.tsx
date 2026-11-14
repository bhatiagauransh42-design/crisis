'use client';

import React from 'react';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { ShieldCheck, Moon, Sun, Lock, Key, Terminal } from 'lucide-react';
import { useTheme } from '@/components/venom/ThemeProvider';

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <Sidebar />

      <main className="flex-1 p-8 space-y-6 overflow-y-auto max-w-4xl mx-auto">
        <div className="border-b border-[var(--border-subtle)] pb-4">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Command Center Settings
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            System configuration, aesthetic parameters, and operational security verification.
          </p>
        </div>

        {/* Visual Identity Section */}
        <div className="card-3d p-6 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Visual Experience & Theme Engine
          </h3>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            The Crisis Management System features a signature <strong>Symbiote-inspired transition</strong> when switching between light and dark modes. The transition renders an organic 1.4s Canvas overlay before resolving into the deep command-centre palette.
          </p>

          <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-[var(--border-subtle)]">
            <div>
              <p className="text-xs font-semibold text-[var(--text-primary)]">Interface Mode</p>
              <p className="text-[11px] text-[var(--text-muted)]">Current: {theme === 'dark' ? 'Symbiote Dark (#080808)' : 'Clean Light'}</p>
            </div>
            <button
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white/[0.06] hover:bg-white/[0.1] text-white border border-[var(--border-subtle)] transition-all cursor-pointer"
            >
              {theme === 'dark' ? <Moon size={15} /> : <Sun size={15} />}
              Trigger Symbiote Transition
            </button>
          </div>
        </div>

        {/* Security & Confidentiality Audit Status */}
        <div className="card-3d p-6 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Security & Compliance Status
          </h3>

          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-white/[0.03] border border-[var(--border-subtle)] flex items-start gap-3">
              <ShieldCheck size={18} className="text-[var(--status-active)] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">Zero-PII Storage Policy</p>
                <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  Input validators automatically scan all notes for phone numbers, roll numbers, and emails.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.03] border border-[var(--border-subtle)] flex items-start gap-3">
              <Key size={18} className="text-[var(--accent-yellow)] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">Opaque ID Generation</p>
                <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  Case IDs are generated via Crockford Base32 nanoid (`CRS-XXXXXX`), preventing sequential enumeration.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.03] border border-[var(--border-subtle)] flex items-start gap-3">
              <Terminal size={18} className="text-[var(--accent-red)] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">Append-Only Audit Engine</p>
                <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  All case status changes and clinical interventions are immutable. Historical updates are strictly preserved.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

