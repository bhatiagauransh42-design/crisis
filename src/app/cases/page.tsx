'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Search, Filter, Plus, ArrowRight, ShieldAlert, RefreshCw } from 'lucide-react';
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
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <Sidebar />

      <main className="flex-1 p-8 space-y-6 overflow-y-auto max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Case Registry
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Search, filter, and inspect chronological records for all active and archived crisis cases.
            </p>
          </div>

          <Link
            href="/cases/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent-red)] text-white hover:bg-[#b9151b] transition-all shadow-[0_0_16px_var(--accent-red-glow)]"
          >
            <Plus size={16} />
            Register Case
          </Link>
        </div>

        {/* Filter Controls Bar */}
        <div className="card-3d p-4 flex flex-col md:flex-row items-center gap-4 justify-between">
          <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search by Case ID or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-white/[0.04] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-red)] transition-all font-mono"
            />
          </form>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <Filter size={14} />
              <span>Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] focus:outline-none"
              >
                <option value="All" className="bg-[#171717]">All Statuses</option>
                <option value="Active" className="bg-[#171717]">Active</option>
                <option value="On Hold" className="bg-[#171717]">On Hold</option>
                <option value="Closed" className="bg-[#171717]">Closed</option>
              </select>
            </div>

            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span>Category:</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] focus:outline-none"
              >
                <option value="All" className="bg-[#171717]">All Categories</option>
                <option value="Mental Health Support" className="bg-[#171717]">Mental Health</option>
                <option value="Substance Triage" className="bg-[#171717]">Substance</option>
                <option value="Disaster Emergency" className="bg-[#171717]">Disaster</option>
                <option value="Family Intervention" className="bg-[#171717]">Family</option>
              </select>
            </div>

            <button
              onClick={fetchCases}
              title="Refresh records"
              className="p-2 rounded-lg border border-[var(--border-subtle)] hover:bg-white/[0.05] text-[var(--text-secondary)] transition-all"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {/* Case Dossier Table */}
        <div className="card-3d overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-mono bg-white/[0.01]">
                  <th className="py-4 px-6">Case ID</th>
                  <th className="py-4 px-4">Category</th>
                  <th className="py-4 px-4">Severity</th>
                  <th className="py-4 px-4">Coordinator</th>
                  <th className="py-4 px-4">Records</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-[var(--text-muted)] font-mono">
                      Querying encrypted registry...
                    </td>
                  </tr>
                ) : cases.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-[var(--text-muted)] font-mono">
                      No cases found matching the current criteria.
                    </td>
                  </tr>
                ) : (
                  cases.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-white/[0.03] transition-colors group cursor-pointer"
                    >
                      <td className="py-4 px-6 font-mono font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-red)] transition-colors">
                        <Link href={`/cases/${c.caseId}`} className="flex items-center gap-2">
                          <ShieldAlert size={14} className="text-[var(--accent-red)]" />
                          {c.caseId}
                        </Link>
                      </td>
                      <td className="py-4 px-4 text-[var(--text-secondary)] font-medium">
                        {c.category}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                            c.severity === 'Critical'
                              ? 'bg-[#d71920]/10 text-[#d71920] border-[#d71920]/30'
                              : c.severity === 'High'
                              ? 'bg-[#ffd43b]/10 text-[#ffd43b] border-[#ffd43b]/30'
                              : 'bg-white/[0.05] text-[var(--text-secondary)] border-white/[0.1]'
                          }`}
                        >
                          {c.severity}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-mono text-[11px] text-[var(--text-muted)]">
                        {c.coordinator?.code || 'UNASSIGNED'}
                      </td>
                      <td className="py-4 px-4 text-[11px] text-[var(--text-muted)] font-mono">
                        {c._count?.interventions || 0} int / {c._count?.progressUpdates || 0} prog
                      </td>
                      <td className="py-4 px-4">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Link
                          href={`/cases/${c.caseId}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-white transition-colors"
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

