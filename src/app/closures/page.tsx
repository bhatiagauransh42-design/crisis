'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { Archive, ArrowRight, Skull } from 'lucide-react';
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
    <div className="flex flex-col md:flex-row min-h-screen bg-[#050507]">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 md:p-8 space-y-6 overflow-y-auto max-w-6xl mx-auto w-full">
        <div className="border-b border-white/10 pb-4 space-y-1">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-wider uppercase text-white font-display flex items-center gap-2">
              <Skull size={24} className="text-[#5A5A6E]" />
              Symbiote Closure Archives
            </h2>
            <span className="inline-flex items-center gap-1 px-3 py-1 text-[10px] font-mono uppercase bg-black/60 text-[#9E9EAE] border border-white/10 clip-angular">
              <Archive size={11} /> Concluded Dossiers
            </span>
          </div>
          <p className="text-xs text-[#9E9EAE] font-data">
            Permanent, unalterable closure records documenting outcomes, resolutions, and clinical observations.
          </p>
        </div>

        <div className="card-3d overflow-hidden border border-white/10 clip-angular">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[#5A5A6E] font-mono bg-white/[0.02]">
                  <th className="py-4 px-6">Case ID</th>
                  <th className="py-4 px-4">Category</th>
                  <th className="py-4 px-4">Coordinator</th>
                  <th className="py-4 px-4">Interventions Logged</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-6 text-right">Dossier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[#5A5A6E] font-mono">
                      Querying archived records...
                    </td>
                  </tr>
                ) : closures.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[#5A5A6E] font-mono">
                      No closed cases on record.
                    </td>
                  </tr>
                ) : (
                  closures.map((c) => (
                    <tr key={c.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="py-4 px-6 font-mono font-bold text-white">
                        {c.caseId}
                      </td>
                      <td className="py-4 px-4 text-[#9E9EAE] font-data">{c.category}</td>
                      <td className="py-4 px-4 font-mono text-[11px] text-[#5A5A6E]">
                        {c.coordinator?.code || 'UNASSIGNED'}
                      </td>
                      <td className="py-4 px-4 font-mono text-[11px] text-[#5A5A6E]">
                        {c._count?.interventions || 0} completed
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-bold bg-black/60 text-[#5A5A6E] border border-white/10 font-mono clip-angular">
                          CLOSED
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Link
                          href={`/cases/${c.caseId}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#A855F7] hover:underline uppercase font-mono"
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
