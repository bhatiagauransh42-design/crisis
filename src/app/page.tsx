'use client';

import React from 'react';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { StatCard } from '@/components/ui/Card3D';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  Activity,
  Plus,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  Zap,
  TrendingUp,
  Cpu,
  Lock,
} from 'lucide-react';
import Link from 'next/link';

export default function OverviewDashboardPage() {
  const stats = [
    { label: 'Active Pipeline', value: '48', icon: <Activity size={18} className="text-[var(--accent-purple)]" />, trend: '+4 this cycle', tagColor: 'purple' as const },
    { label: 'Stabilized Cases', value: '29', icon: <ShieldCheck size={18} className="text-[var(--accent-green)]" />, trend: '94% Success', tagColor: 'green' as const },
    { label: 'Pending Assessment', value: '11', icon: <Cpu size={18} className="text-[var(--text-secondary)]" />, glow: 'purple' as const, trend: 'Awaiting intake', tagColor: 'purple' as const },
    { label: 'Scheduled Check-ins', value: '07', icon: <Zap size={18} className="text-[var(--accent-green)]" />, glow: 'green' as const, trend: 'Next 48h', tagColor: 'green' as const },
  ];

  const recentCases = [
    { id: 'CRS-7K3NPR', category: 'Mental Health Support', coordinator: 'COORD-A1', status: 'Active', updated: '24 mins ago', severity: 'High' },
    { id: 'CRS-9W2MBL', category: 'Substance Triage', coordinator: 'COORD-B2', status: 'On Hold', updated: '2 hours ago', severity: 'Critical' },
    { id: 'CRS-4P8LQZ', category: 'Disaster Emergency', coordinator: 'COORD-A1', status: 'Active', updated: 'Yesterday', severity: 'Medium' },
    { id: 'CRS-3K1TVX', category: 'Family Intervention', coordinator: 'COORD-C3', status: 'Closed', updated: '3 days ago', severity: 'Low' },
  ];

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <Sidebar />

      {/* Main Pinterest Cyber-Command Surface */}
      <main className="flex-1 p-8 space-y-8 overflow-y-auto max-w-7xl mx-auto">
        {/* Top Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                Crisis Intelligence Matrix
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-[var(--accent-purple)]/15 text-[var(--accent-purple)] border border-[var(--accent-purple)]/35 shadow-[0_0_12px_rgba(168,85,247,0.2)]">
                <Lock size={10} /> ZERO-PII SECURE
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Real-time pseudonymised case telemetry, intervention velocity, and continuous follow-up tracking.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/cases/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-green)] text-white hover:brightness-110 transition-all shadow-[0_0_20px_var(--accent-purple-glow)] cursor-pointer"
            >
              <Plus size={16} />
              Register New Case
            </Link>
          </div>
        </div>

        {/* 3D Stat Cards Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {stats.map((s, idx) => (
            <StatCard
              key={idx}
              label={s.label}
              value={s.value}
              icon={s.icon}
              trend={s.trend}
              glow={s.glow}
              tagColor={s.tagColor}
            />
          ))}
        </section>

        {/* Dynamic Activity Panels */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Cases Feed (2 Columns) */}
          <div className="lg:col-span-2 card-3d p-6 relative">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
                  <Sparkles size={16} className="text-[var(--accent-purple)]" />
                  Live Operational Feed
                </h3>
                <p className="text-xs text-[var(--text-muted)]">Opaque identifier tracking</p>
              </div>
              <Link
                href="/cases"
                className="text-xs font-semibold text-[var(--accent-green)] hover:underline inline-flex items-center gap-1 font-mono"
              >
                All registry records <ArrowUpRight size={14} />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-mono">
                    <th className="pb-3">Case ID</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Coordinator</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                  {recentCases.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-white/[0.03] transition-colors cursor-pointer group"
                    >
                      <td className="py-3.5 font-mono font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-purple)] transition-colors">
                        <Link href={`/cases/${c.id}`} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-purple)]" />
                          {c.id}
                        </Link>
                      </td>
                      <td className="py-3.5 text-[var(--text-secondary)]">{c.category}</td>
                      <td className="py-3.5 font-mono text-[11px] text-[var(--text-muted)]">{c.coordinator}</td>
                      <td className="py-3.5">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="py-3.5 text-right font-mono text-[11px] text-[var(--text-muted)]">
                        {c.updated}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Triage Directives / System Health */}
          <div className="card-3d p-6 flex flex-col justify-between relative overflow-hidden">
            {/* Ambient accent blob */}
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-[var(--accent-purple)]/10 rounded-full blur-2xl pointer-events-none" />

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)] mb-1 flex items-center gap-2">
                <TrendingUp size={16} className="text-[var(--accent-green)]" />
                Operational Directives
              </h3>
              <p className="text-xs text-[var(--text-muted)] mb-4">Confidentiality Protocol</p>

              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-[var(--border-subtle)] text-xs space-y-1 hover:border-[var(--accent-purple)]/30 transition-colors">
                  <div className="flex items-center gap-2 font-semibold text-[var(--accent-purple)]">
                    <ShieldCheck size={14} /> Zero PII Storage
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    Student roll numbers, contact numbers, and emails are scanned and rejected automatically.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-[var(--border-subtle)] text-xs space-y-1 hover:border-[var(--accent-green)]/30 transition-colors">
                  <div className="flex items-center gap-2 font-semibold text-[var(--accent-green)]">
                    <Sparkles size={14} /> Append-Only Integrity
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    Every intervention and milestone log is permanently preserved with complete history retention.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border-subtle)] mt-6">
              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] font-mono">
                <span>Security Engine</span>
                <span className="text-[var(--accent-green)] font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[var(--accent-green)] animate-ping inline-block" />
                  SYNCHRONIZED
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
