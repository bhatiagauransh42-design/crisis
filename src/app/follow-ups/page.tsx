'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Calendar, CheckCircle2, Clock, Skull } from 'lucide-react';
import Link from 'next/link';

export default function FollowUpsPage() {
  const [followUps, setFollowUps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFollowUps = async () => {
    try {
      const res = await fetch('/api/follow-ups');
      const json = await res.json();
      if (json.success) {
        setFollowUps(json.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFollowUps();
  }, []);

  const handleComplete = async (id: string) => {
    try {
      await fetch('/api/follow-ups', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ followUpId: id }),
      });
      fetchFollowUps();
    } catch (err) {
      console.error(err);
    }
  };

  const pending = followUps.filter((f) => !f.isCompleted);
  const completed = followUps.filter((f) => f.isCompleted);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#050507]">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 md:p-8 space-y-6 overflow-y-auto max-w-6xl mx-auto w-full">
        <div className="border-b border-white/10 pb-4 space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-wider uppercase text-white font-display flex items-center gap-2">
              <Skull size={24} className="text-[#6D28D9]" />
              Follow-Up & Check-In Radar
            </h2>
          </div>
          <p className="text-xs text-[#9E9EAE] font-data">
            Tracking scheduled check-ins, welfare verifications, and clinical recovery milestones.
          </p>
        </div>

        {/* Section: Pending & Overdue Follow-ups */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#A855F7] font-mono flex items-center gap-2">
            <Clock size={14} className="text-[#6D28D9]" />
            Scheduled Check-ins ({pending.length})
          </h3>

          {loading ? (
            <p className="text-xs font-mono text-[#5A5A6E] p-6 card-3d border border-white/10 clip-angular">
              Retrieving pending check-ins...
            </p>
          ) : pending.length === 0 ? (
            <p className="text-xs font-mono text-[#5A5A6E] p-6 card-3d border border-white/10 clip-angular">
              All follow-up sessions are up to date.
            </p>
          ) : (
            pending.map((f) => {
              const isOverdue = new Date(f.scheduledDate).getTime() < Date.now();
              return (
                <div
                  key={f.id}
                  className={`card-3d p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-white/10 clip-angular ${
                    isOverdue ? 'glow-purple border-[#6D28D9]/50' : ''
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/cases/${f.case?.caseId}`}
                        className="font-mono text-sm font-bold text-white hover:text-[#10B981] transition-colors"
                      >
                        {f.case?.caseId}
                      </Link>
                      <StatusBadge status={f.case?.status || 'Active'} />
                      <span className="text-xs text-[#5A5A6E] font-data">
                        ({f.case?.category})
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <Calendar size={13} className="text-[#10B981]" />
                      <span className="font-mono text-[#9E9EAE]">
                        Scheduled: {new Date(f.scheduledDate).toLocaleDateString()}
                      </span>
                      {isOverdue && (
                        <span className="text-[10px] font-mono uppercase text-[#E11D48] font-bold px-2 py-0.5 bg-[#E11D48]/15 border border-[#E11D48]/30 clip-angular">
                          Priority Check
                        </span>
                      )}
                    </div>
                    {f.notes && <p className="text-xs text-[#9E9EAE] mt-1 font-data">{f.notes}</p>}
                  </div>

                  <button
                    onClick={() => handleComplete(f.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[#10B981]/20 hover:bg-[#10B981] text-[#10B981] hover:text-black transition-all border border-[#10B981]/40 shadow-[0_0_15px_rgba(16,185,129,0.3)] cursor-pointer self-start sm:self-auto font-mono clip-corner-tr"
                  >
                    <CheckCircle2 size={14} /> Mark Verified
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Section: Completed History */}
        {completed.length > 0 && (
          <div className="space-y-4 pt-6 border-t border-white/10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A5A6E] font-mono flex items-center gap-2">
              <CheckCircle2 size={14} className="text-[#10B981]" />
              Completed Verifications ({completed.length})
            </h3>

            <div className="space-y-2">
              {completed.map((f) => (
                <div key={f.id} className="card-3d p-4 flex items-center justify-between text-xs border border-white/5 clip-corner-tr">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/cases/${f.case?.caseId}`}
                      className="font-mono font-bold text-white hover:underline"
                    >
                      {f.case?.caseId}
                    </Link>
                    <span className="text-[#9E9EAE] font-data">
                      {f.notes || 'Completed check-in'}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-[#5A5A6E]">
                    Done: {new Date(f.completedAt || f.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
