'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { Archive, ArrowRight, ShieldCheck, FileCheck } from 'lucide-react';
import Link from 'next/link';

export default function ClosuresPage() {
  const [closures, setClosures] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadClosures() {
      try {
        const res = await fetch('/api/cases?status=Closed');
        const json = await res.json();
        if (json.success) {
          setClosures(json.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadClosures();
  }, []);

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <Sidebar />

      <main className="flex-1 p-8 space-y-6 overflow-y-auto max-w-6xl mx-auto">
        <div className="border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Case Closure Archives
            </h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10px] font-mono uppercase bg-[var(--accent-red)]/10 text-[var(--accent-red)] border border-[var(--accent-red)]/30">
              <Archive size={11} /> Concluded Dossiers
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Permanent, unalterable closure records documenting outcomes, resolutions, and final observations.
          </p>
        </div>

        <div className="card-3d overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-mono bg-white/[0.01]">
                  <th className="py-4 px-6">Case ID</th>
                  <th className="py-4 px-4">Category</th>
                  <th className="py-4 px-4">Coordinator</th>
                  <th className="py-4 px-4">Interventions Logged</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-6 text-right">Dossier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[var(--text-muted)] font-mono">
                      Querying archived records...
                    </td>
                  </tr>
                ) : closures.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[var(--text-muted)] font-mono">
                      No closed cases on record.
                    </td>
                  </tr>
                ) : (
                  closures.map((c) => (
                    <tr key={c.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="py-4 px-6 font-mono font-bold text-[var(--text-primary)]">
                        {c.caseId}
                      </td>
                      <td className="py-4 px-4 text-[var(--text-secondary)]">{c.category}</td>
                      <td className="py-4 px-4 font-mono text-[11px] text-[var(--text-muted)]">
                        {c.coordinator?.code || 'UNASSIGNED'}
                      </td>
                      <td className="py-4 px-4 font-mono text-[11px] text-[var(--text-muted)]">
                        {c._count?.interventions || 0} completed
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#d71920]/10 text-[#d71920] border border-[#d71920]/30 font-mono">
                          Closed
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Link
                          href={`/cases/${c.caseId}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-white"
                        >
                          Review <ArrowRight size={13} />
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

