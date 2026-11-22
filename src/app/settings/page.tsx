'use client';

import React from 'react';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { ShieldCheck, Moon, Sun, Key, Terminal, Sparkles, Cpu } from 'lucide-react';
import { useTheme } from '@/components/venom/ThemeProvider';
import { Card3D } from '@/components/ui/Card3D';

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <Sidebar />

      <main className="flex-1 p-8 space-y-6 overflow-y-auto max-w-4xl mx-auto">
        <div className="border-b border-[var(--border-subtle)] pb-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Command Terminal Settings
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              System configuration, aesthetic parameters, and operational security verification.
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-[var(--border-subtle)]">
            <span className="w-2 h-2 rounded-full bg-[var(--accent-green)] animate-ping" />
            <span className="text-[11px] font-mono text-[var(--text-secondary)]">CYBER-CORE v2.4</span>
          </div>
        </div>

        {/* Visual Identity Section */}
        <Card3D glow="purple" className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
              <Sparkles size={16} className="text-[var(--accent-purple)]" />
              Bio-Symbiote Theme Engine
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--accent-purple)]/10 text-[var(--accent-purple)] border border-[var(--accent-purple)]/30">
              GREEN • GREY • PURPLE
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            The Crisis Management System features a signature <strong>Bio-Symbiote transition</strong> rendered across dual canvas tendril vectors. Fluid organic pulses expand outward in emerald neon and electric violet, locking into dark slate obsidian panels.
          </p>

          <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-[var(--border-subtle)]">
            <div>
              <p className="text-xs font-semibold text-[var(--text-primary)]">Interface Visual State</p>
              <p className="text-[11px] text-[var(--text-muted)] font-mono mt-0.5">
                Current: {theme === 'dark' ? 'Bio-Cyber Obsidian (#0B0F14)' : 'Clean Slate (#F1F5F9)'}
              </p>
            </div>
            <button
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[var(--accent-purple)]/20 to-[var(--accent-green)]/20 hover:from-[var(--accent-purple)]/30 hover:to-[var(--accent-green)]/30 text-white border border-[var(--border-subtle)] transition-all cursor-pointer shadow-[0_0_15px_var(--accent-purple-glow)]"
            >
              {theme === 'dark' ? <Moon size={15} className="text-[var(--accent-purple)]" /> : <Sun size={15} className="text-[var(--accent-green)]" />}
              Trigger Symbiote Warp
            </button>
          </div>
        </Card3D>

        {/* Security & Confidentiality Audit Status */}
        <Card3D glow="green" className="p-6 space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
            <Cpu size={16} className="text-[var(--accent-green)]" />
            Security & Compliance Telemetry
          </h3>

          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-white/[0.02] border border-[var(--border-subtle)] flex items-start gap-3">
              <ShieldCheck size={18} className="text-[var(--accent-green)] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">Strict Zero-PII Ingestion Shield</p>
                <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  Input telemetry filters intercept and block phone numbers, institutional registration codes, and personal identifiers before database commit.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.02] border border-[var(--border-subtle)] flex items-start gap-3">
              <Key size={18} className="text-[var(--accent-purple)] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">Crockford Base32 Opaque Encoders</p>
                <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  Case identifiers (<code className="text-[var(--accent-green)] font-mono">CRS-XXXXXX</code>) generate non-sequential hashes that foil brute-force enumeration.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.02] border border-[var(--border-subtle)] flex items-start gap-3">
              <Terminal size={18} className="text-[var(--accent-green)] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-[var(--text-primary)]">Append-Only Clinical Audit Engine</p>
                <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  All case notes, risk reassessments, and protocol escalations are permanently stamped in chronologically sealed, immutable blocks.
                </p>
              </div>
            </div>
          </div>
        </Card3D>
      </main>
    </div>
  );
}
