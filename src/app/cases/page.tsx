'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Search, Filter, Plus, ArrowRight, RefreshCw, FolderOpen, Skull } from 'lucide-react';
import Link from 'next/link';

interface CaseItem {
  id: string;
  caseId: string;
  category: string;
  status: string;
  severity: string;
  createdAt: string;
  updatedAt: string;
  coordinator: {
    code: string;
    displayLabel: string;
  };
  _count: {
    interventions: number;
    progressUpdates: number;
    followUps: number;
  };
}

export default function AllCasesPage() {
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const fetchCases = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (categoryFilter !== 'All') params.append('category', categoryFilter);

      const res = await fetch(`/api/cases?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setCases(json.data);
      }
    } catch (err) {
      console.error('Failed to load cases:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, [statusFilter, categoryFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCases();
  };

  return (
    <div className="flex min-h-screen bg-[#050507]">
      <Sidebar />

      <main className="flex-1 p-6 md:p-8 space-y-6 overflow-y-auto max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="space-y-1">
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-wider uppercase text-white font-display flex items-center gap-2">
              <FolderOpen size={26} className="text-[#6D28D9]" />
              Symbiote Case Registry
            </h2>
            <p className="text-xs text-[#9E9EAE] font-data">
              Search, filter, and inspect chronological records for all active and archived crisis cases.
            </p>
          </div>

          <Link
            href="/cases/new"
            className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-[#6D28D9] to-[#10B981] text-white hover:brightness-110 transition-all shadow-[0_0_20px_rgba(109,40,217,0.4)] clip-angular cursor-pointer"
          >
            <Plus size={16} />
            Register Case
          </Link>
        </div>

        {/* Filter Controls Bar */}
        <div className="card-3d p-4 flex flex-col md:flex-row items-center gap-4 justify-between border border-white/10 clip-angular">
          <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A5A6E]" />
            <input
              type="text"
              placeholder="Search Case ID or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs bg-white/[0.04] border border-white/10 text-white placeholder-[#5A5A6E] focus:outline-none focus:border-[#6D28D9] transition-all font-mono clip-corner-tr"
            />
          </form>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 text-xs text-[#9E9EAE] font-data">
              <Filter size={14} className="text-[#A855F7]" />
              <span>Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 bg-black/60 border border-white/10 text-xs text-white focus:outline-none clip-corner-tr"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="On Hold">On Hold</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#9E9EAE] font-data">
              <span>Category:</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-1.5 bg-black/60 border border-white/10 text-xs text-white focus:outline-none clip-corner-tr"
              >
                <option value="All">All Categories</option>
                <option value="Mental Health Support">Mental Health</option>
                <option value="Substance Triage">Substance</option>
                <option value="Disaster Emergency">Disaster</option>
                <option value="Family Intervention">Family</option>
              </select>
            </div>

            <button
              onClick={fetchCases}
              title="Refresh records"
              className="p-2 border border-white/10 hover:bg-white/[0.05] text-[#9E9EAE] hover:text-[#10B981] transition-all cursor-pointer clip-corner-tr"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {/* Case Dossier Table */}
        <div className="card-3d overflow-hidden border border-white/10 clip-angular">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[#5A5A6E] font-mono bg-white/[0.02]">
                  <th className="py-4 px-6">Case ID</th>
                  <th className="py-4 px-4">Category</th>
                  <th className="py-4 px-4">Severity</th>
                  <th className="py-4 px-4">Coordinator</th>
                  <th className="py-4 px-4">Records</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-[#5A5A6E] font-mono">
                      Querying encrypted matrix records...
                    </td>
                  </tr>
                ) : cases.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-[#5A5A6E] font-mono">
                      No cases found matching the current criteria.
                    </td>
                  </tr>
                ) : (
                  cases.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-white/[0.03] transition-colors group cursor-pointer"
                    >
                      <td className="py-4 px-6 font-mono font-bold text-white group-hover:text-[#A855F7] transition-colors">
                        <Link href={`/cases/${c.caseId}`} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#6D28D9] group-hover:bg-white shadow-[0_0_8px_#6D28D9]" />
                          {c.caseId}
                        </Link>
                      </td>
                      <td className="py-4 px-4 text-[#9E9EAE] font-medium font-data">
                        {c.category}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 border clip-angular uppercase tracking-wider ${
                            c.severity === 'Critical'
                              ? 'bg-[#E11D48]/20 text-[#E11D48] border-[#E11D48]/40 shadow-[0_0_10px_rgba(225,29,72,0.3)]'
                              : c.severity === 'High'
                              ? 'bg-[#6D28D9]/20 text-[#A855F7] border-[#6D28D9]/40 shadow-[0_0_10px_rgba(109,40,217,0.3)]'
                              : 'bg-white/[0.05] text-[#9E9EAE] border-white/10'
                          }`}
                        >
                          {c.severity}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-mono text-[11px] text-[#5A5A6E]">
                        {c.coordinator?.code || 'UNASSIGNED'}
                      </td>
                      <td className="py-4 px-4 text-[11px] text-[#5A5A6E] font-mono">
                        {c._count?.interventions || 0} int / {c._count?.progressUpdates || 0} prog
                      </td>
                      <td className="py-4 px-4">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Link
                          href={`/cases/${c.caseId}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#10B981] hover:underline transition-colors uppercase font-mono tracking-wider"
                        >
                          Inspect <ArrowRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
