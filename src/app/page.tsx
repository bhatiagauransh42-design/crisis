'use client';

import React from 'react';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { StatCard } from '@/components/ui/Card3D';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  ShieldAlert,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Activity,
  Plus,
  ArrowUpRight,
  Lock,
} from 'lucide-react';
import Link from 'next/link';

export default function OverviewDashboardPage() {
  // Demonstration telemetry reflecting actual database state schema
  const stats = [
    { label: 'Total Cases', value: '48', icon: <Activity size={18} />, trend: '+3 this week' },
    { label: 'Active Interventions', value: '29', icon: <ShieldAlert size={18} className="text-[#22c55e]" />, trend: '🟢 Triage active' },
    { label: 'Cases On Hold', value: '11', icon: <AlertTriangle size={18} className="text-[#ffd43b]" />, glow: 'yellow' as const, trend: 'Pending resource' },
    { label: 'Pending Follow-ups', value: '07', icon: <Clock size={18} className="text-[#d71920]" />, glow: 'red' as const, trend: 'Action required' },
  ];

  const recentCases = [
    { id: 'CRS-7K3NPR', category: 'Mental Health Support', coordinator: 'COORD-A1', status: 'Active', updated: '24 mins ago' },
    { id: 'CRS-9W2MBL', category: 'Substance Triage', coordinator: 'COORD-B2', status: 'Active', updated: '2 hours ago' },
    { id: 'CRS-4P8LQZ', category: 'Disaster Emergency', coordinator: 'COORD-A1', status: 'On Hold', updated: 'Yesterday' },
    { id: 'CRS-3K1TVX', category: 'Family Intervention', coordinator: 'COORD-C3', status: 'Closed', updated: '3 days ago' },
  ];

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <Sidebar />

      {/* Main Command Center Surface */}
      <main className="flex-1 p-8 space-y-8 overflow-y-auto max-w-7xl mx-auto">
        {/* Top Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                Crisis Command Overview
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/[0.05] text-[var(--accent-yellow)] border border-[var(--accent-yellow)]/30">
                <Lock size={10} /> Isolated
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Anonymous Case Tracking & Intervention History. Zero Personally Identifiable Information Stored.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/cases/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent-red)] text-white hover:bg-[#b9151b] transition-all shadow-[0_0_16px_var(--accent-red-glow)]"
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
            />
          ))}
        </section>

        {/* Dynamic Activity Panels */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Cases Feed (2 Columns) */}
          <div className="lg:col-span-2 card-3d p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Recently Active Cases
                </h3>
                <p className="text-xs text-[var(--text-muted)]">Opaque registry codes only</p>
              </div>
              <Link
                href="/cases"
                className="text-xs font-semibold text-[var(--accent-yellow)] hover:underline inline-flex items-center gap-1"
              >
                View all cases <ArrowUpRight size={14} />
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
                    <th className="pb-3 text-right">Last Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                  {recentCases.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-white/[0.03] transition-colors cursor-pointer group"
                    >
                      <td className="py-3.5 font-mono font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-red)] transition-colors">
                        {c.id}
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

          {/* Rapid Triage Directives / System Health */}
          <div className="card-3d p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)] mb-1">
                Triage Directives
              </h3>
              <p className="text-xs text-[var(--text-muted)] mb-4">Confidentiality Protocol</p>

              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-white/[0.03] border border-[var(--border-subtle)] text-xs space-y-1">
                  <div className="flex items-center gap-2 font-semibold text-[var(--accent-yellow)]">
                    <AlertTriangle size={14} /> Zero PII Storage
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Never input names, telephone numbers, student roll numbers, or addresses into progress notes.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-white/[0.03] border border-[var(--border-subtle)] text-xs space-y-1">
                  <div className="flex items-center gap-2 font-semibold text-[var(--status-active)]">
                    <CheckCircle2 size={14} /> Append-Only Logging
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Every intervention and status change preserves an unalterable chronological audit record.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border-subtle)] mt-6">
              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] font-mono">
                <span>Security Engine</span>
                <span className="text-[var(--status-active)] font-bold">ONLINE</span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
