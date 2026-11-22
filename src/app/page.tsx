'use client';

import React, { useEffect, useState } from 'react';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { StatCard } from '@/components/ui/Card3D';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { VenomHero3D } from '@/components/venom/VenomHero3D';
import {
  Activity,
  Plus,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  TrendingUp,
  Cpu,
  Lock,
  Skull,
  FolderPlus,
} from 'lucide-react';
import Link from 'next/link';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface CaseRecord {
  id: string;
  caseId: string;
  category: string;
  status: string;
  severity: string;
  createdAt: string;
  updatedAt: string;
  coordinator?: {
    code: string;
    displayLabel: string;
  };
  _count?: {
    interventions: number;
    progressUpdates: number;
    followUps: number;
  };
}

export default function OverviewDashboardPage() {
  const [cases, setCases] = useState<CaseRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCases() {
      try {
        const res = await fetch('/api/cases');
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setCases(json.data);
        }
      } catch (err) {
        console.error('Failed to load live database cases:', err);
      } finally {
        setLoading(false);
      }
    }
    loadCases();
  }, []);

  // Compute live metrics strictly from database records (Zero Generic Data)
  const activeCount = cases.filter((c) => c.status === 'Active').length;
  const stabilizedCount = cases.filter((c) => c.status === 'Closed').length;
  const onHoldCount = cases.filter((c) => c.status === 'On Hold').length;
  const criticalCount = cases.filter((c) => c.severity === 'Critical' && c.status !== 'Closed').length;

  const stats = [
    {
      label: 'Active Pipeline',
      value: activeCount,
      icon: <Activity size={18} className="text-[#A855F7]" />,
      trend: `${activeCount} live cases`,
      tagColor: 'purple' as const,
      glow: activeCount > 0 ? ('purple' as const) : ('none' as const),
    },
    {
      label: 'Stabilized Cases',
      value: stabilizedCount,
      icon: <ShieldCheck size={18} className="text-[#10B981]" />,
      trend: `${stabilizedCount} closed`,
      tagColor: 'green' as const,
      glow: stabilizedCount > 0 ? ('green' as const) : ('none' as const),
    },
    {
      label: 'Pending Assessment',
      value: onHoldCount,
      icon: <Cpu size={18} className="text-white" />,
      trend: `${onHoldCount} on hold`,
      tagColor: 'white' as const,
      glow: onHoldCount > 0 ? ('white' as const) : ('none' as const),
    },
    {
      label: 'Critical Escalate',
      value: criticalCount,
      icon: <Zap size={18} className="text-[#E11D48]" />,
      trend: criticalCount > 0 ? 'Immediate Action' : 'Clear',
      tagColor: 'crimson' as const,
      glow: criticalCount > 0 ? ('crimson' as const) : ('none' as const),
    },
  ];

  // Dynamic Chart Data derived from actual database records
  const chartData = cases.length > 0
    ? [
        { cycle: 'Intake', cases: cases.length, resolved: stabilizedCount },
        { cycle: 'Active', cases: activeCount, resolved: stabilizedCount },
      ]
    : [
        { cycle: 'W1', cases: 0, resolved: 0 },
        { cycle: 'W2', cases: 0, resolved: 0 },
        { cycle: 'W3', cases: 0, resolved: 0 },
        { cycle: 'Live', cases: 0, resolved: 0 },
      ];

  const recentCases = cases.slice(0, 5);

  return (
    <div className="flex min-h-screen bg-[#050507]">
      <Sidebar />

      {/* Main Venom Command Center Surface */}
      <main className="flex-1 p-6 md:p-8 space-y-8 overflow-y-auto max-w-7xl mx-auto">
        {/* Top Header Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-wider uppercase text-white font-display flex items-center gap-2">
                <Skull size={24} className="text-[#6D28D9] drop-shadow-[0_0_12px_#6D28D9]" />
                Symbiote Intelligence Matrix
              </h2>
              <span className="inline-flex items-center gap-1 px-3 py-1 text-[10px] font-mono uppercase bg-[#6D28D9]/20 text-[#A855F7] border border-[#6D28D9]/40 clip-angular shadow-[0_0_12px_rgba(109,40,217,0.3)]">
                <Lock size={10} /> ZERO-PII SHIELD
              </span>
            </div>
            <p className="text-xs text-[#9E9EAE] font-data">
              Real-time pseudonymised case telemetry, SQLite persistent free database, and append-only audits.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/cases/new"
              className="inline-flex items-center gap-2 px-6 py-3 text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-[#6D28D9] via-[#3B1D6E] to-[#10B981] text-white hover:brightness-125 transition-all shadow-[0_0_25px_rgba(109,40,217,0.45)] clip-angular cursor-pointer font-display"
            >
              <Plus size={16} />
              Register New Case
            </Link>
          </div>
        </div>

        {/* 3D Venom Hero Showcase Banner */}
        <section className="card-3d p-6 relative overflow-hidden border border-[#6D28D9]/40 bg-gradient-to-r from-[#0B0B10] via-[#0D0B14] to-[#08080C] clip-angular shadow-[0_0_35px_rgba(109,40,217,0.25)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left Narrative / HUD Controls */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/[0.04] border border-white/10 text-xs font-mono text-white/80 clip-angular">
                <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse shadow-[0_0_8px_#10B981]" />
                PERSISTENT SQLITE DATABASE // FREE LOCAL STORAGE ACTIVE
              </div>

              <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-white font-display">
                &ldquo;WE ARE MONITORING EVERY CRISIS VECTOR.&rdquo;
              </h1>

              <p className="text-xs md:text-sm text-[#9E9EAE] leading-relaxed font-data max-w-xl">
                The Crisis Management Department deploys immutable audit tracking and strict Zero-PII sanitization. 
                Interact with the 3D Symbiote Core on the right (drag in 360°, scroll to zoom, toggle wireframe topology).
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/cases"
                  className="px-5 py-2.5 bg-[#6D28D9] hover:bg-[#8B5CF6] text-white text-xs font-bold uppercase tracking-wider clip-angular transition-all shadow-[0_0_15px_rgba(109,40,217,0.5)] inline-flex items-center gap-2 font-display"
                >
                  Inspect Case Registry ({cases.length})
                  <ArrowUpRight size={14} />
                </Link>
                <div className="px-3.5 py-2 bg-black/60 border border-white/10 text-[11px] font-mono text-[#5A5A6E] clip-angular">
                  DB: <span className="text-white/80">prisma/dev.db (SQLite)</span>
                </div>
              </div>
            </div>

            {/* Right 3D Venom Canvas */}
            <div className="lg:col-span-5 h-[460px] relative border border-white/10 bg-black/60 clip-corner-tr shadow-2xl">
              <VenomHero3D className="w-full h-full" />
            </div>
          </div>
        </section>

        {/* 3D Stat Cards Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {stats.map((s, idx) => (
            <StatCard
              key={idx}
              label={s.label}
              value={loading ? '...' : s.value}
              icon={s.icon}
              trend={s.trend}
              glow={s.glow}
              tagColor={s.tagColor}
            />
          ))}
        </section>

        {/* Symbiote Velocity Chart & Operational Feed */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart Section (2 Columns) */}
          <div className="lg:col-span-2 card-3d p-6 relative border border-white/10 clip-angular">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2 font-display">
                  <TrendingUp size={16} className="text-[#A855F7]" />
                  Resolution Velocity Matrix
                </h3>
                <p className="text-xs text-[#5A5A6E] font-data">Real-time database resolution metric</p>
              </div>
              <span className="text-[10px] font-mono px-2.5 py-1 bg-[#6D28D9]/20 text-[#A855F7] border border-[#6D28D9]/40 clip-angular">
                LIVE METRICS
              </span>
            </div>

            <div className="h-64 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="purpleGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6D28D9" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#6D28D9" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="toxicGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="cycle" stroke="#5A5A6E" tick={{ fill: '#9E9EAE', fontSize: 11 }} />
                  <YAxis stroke="#5A5A6E" tick={{ fill: '#9E9EAE', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B0B10',
                      borderColor: '#6D28D9',
                      borderRadius: '0px',
                      color: '#FFFFFF',
                      fontSize: '12px',
                      boxShadow: '0 0 15px rgba(109,40,217,0.5)',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="cases"
                    stroke="#A855F7"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#purpleGlow)"
                  />
                  <Area
                    type="monotone"
                    dataKey="resolved"
                    stroke="#10B981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#toxicGlow)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Directives & Security Panel */}
          <div className="card-3d p-6 flex flex-col justify-between border border-white/10 clip-angular">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-1 flex items-center gap-2 font-display">
                <ShieldCheck size={16} className="text-[#10B981]" />
                Symbiote Safeguards
              </h3>
              <p className="text-xs text-[#5A5A6E] mb-4 font-data">Zero-PII & Append-Only Protocols</p>

              <div className="space-y-3">
                <div className="p-3.5 bg-white/[0.02] border border-white/10 text-xs space-y-1 hover:border-[#6D28D9]/40 transition-colors clip-corner-tr">
                  <div className="flex items-center gap-2 font-bold text-white font-display">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#6D28D9]" />
                    Zero PII Extraction
                  </div>
                  <p className="text-[11px] text-[#9E9EAE] leading-relaxed font-data">
                    Real-time regex filters strip student contact info, email addresses, and phone numbers before write.
                  </p>
                </div>

                <div className="p-3.5 bg-white/[0.02] border border-white/10 text-xs space-y-1 hover:border-[#10B981]/40 transition-colors clip-corner-tr">
                  <div className="flex items-center gap-2 font-bold text-[#10B981] font-display">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                    Immutable Clinical Log
                  </div>
                  <p className="text-[11px] text-[#9E9EAE] leading-relaxed font-data">
                    Progress interventions are cryptographically stamped with non-sequential Crockford Base32 identifiers.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 mt-6">
              <div className="flex items-center justify-between text-[11px] text-[#5A5A6E] font-mono">
                <span>Free Storage</span>
                <span className="text-[#10B981] font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#10B981] animate-ping inline-block" />
                  SQLITE ONLINE
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Live Operational Cases Feed */}
        <section className="card-3d p-6 relative border border-white/10 clip-angular">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2 font-display">
                <Activity size={16} className="text-[#A855F7]" />
                Live Operational Feed
              </h3>
              <p className="text-xs text-[#5A5A6E] font-data">
                {cases.length === 0 ? 'Zero generic records on file' : `Displaying ${recentCases.length} of ${cases.length} database records`}
              </p>
            </div>
            {cases.length > 0 && (
              <Link
                href="/cases"
                className="text-xs font-bold text-[#10B981] hover:underline inline-flex items-center gap-1 font-mono uppercase tracking-wider"
              >
                All registry records <ArrowUpRight size={14} />
              </Link>
            )}
          </div>

          {loading ? (
            <div className="py-12 text-center text-[#5A5A6E] font-mono text-xs">
              Connecting to local SQLite database...
            </div>
          ) : cases.length === 0 ? (
            <div className="py-12 text-center space-y-4 border border-dashed border-white/10 p-8 clip-corner-tr bg-white/[0.01]">
              <div className="w-12 h-12 bg-[#6D28D9]/20 border border-[#6D28D9]/40 flex items-center justify-center text-[#A855F7] mx-auto clip-angular shadow-[0_0_15px_rgba(109,40,217,0.3)]">
                <FolderPlus size={24} />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold uppercase tracking-wider text-white font-display">
                  No Active Crisis Cases on Record
                </p>
                <p className="text-xs text-[#9E9EAE] max-w-sm mx-auto font-data">
                  The SQLite database is active and completely clean. All generic sample records have been purged. Register your first case to initiate intake.
                </p>
              </div>
              <Link
                href="/cases/new"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-wider bg-[#6D28D9] hover:bg-[#8B5CF6] text-white clip-angular transition-all shadow-[0_0_15px_rgba(109,40,217,0.4)]"
              >
                <Plus size={14} />
                Register First Case
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[#5A5A6E] font-mono">
                    <th className="pb-3">Case ID</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Coordinator</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  {recentCases.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-white/[0.04] transition-colors cursor-pointer group"
                    >
                      <td className="py-3.5 font-mono font-bold text-white group-hover:text-[#A855F7] transition-colors">
                        <Link href={`/cases/${c.caseId}`} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#6D28D9] group-hover:bg-white shadow-[0_0_6px_#6D28D9]" />
                          {c.caseId}
                        </Link>
                      </td>
                      <td className="py-3.5 text-[#9E9EAE] font-data">{c.category}</td>
                      <td className="py-3.5 font-mono text-[11px] text-[#5A5A6E]">
                        {c.coordinator?.code || 'UNASSIGNED'}
                      </td>
                      <td className="py-3.5">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="py-3.5 text-right font-mono text-[11px] text-[#5A5A6E]">
                        {new Date(c.updatedAt || c.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
