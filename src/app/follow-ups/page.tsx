'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Calendar, CheckCircle2, Clock, Sparkles } from 'lucide-react';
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
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <Sidebar />

      <main className="flex-1 p-8 space-y-6 overflow-y-auto max-w-6xl mx-auto">
        <div className="border-b border-[var(--border-subtle)] pb-4 space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Follow-Up & Check-In Radar
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Tracking scheduled check-ins, welfare verifications, and clinical recovery milestones.
          </p>
        </div>

        {/* Section: Pending & Overdue Follow-ups */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent-purple)] font-mono flex items-center gap-2">
            <Clock size={14} className="text-[var(--accent-purple)]" />
            Scheduled Check-ins ({pending.length})
          </h3>

          {loading ? (
            <p className="text-xs font-mono text-[var(--text-muted)] p-6 card-3d">
              Retrieving pending check-ins...
            </p>
          ) : pending.length === 0 ? (
            <p className="text-xs font-mono text-[var(--text-muted)] p-6 card-3d">
              All follow-up sessions are up to date.
            </p>
          ) : (
            pending.map((f) => {
              const isOverdue = new Date(f.scheduledDate).getTime() < Date.now();
              return (
                <div
                  key={f.id}
                  className={`card-3d p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isOverdue ? 'glow-purple border-[var(--accent-purple)]/50' : ''
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/cases/${f.case?.caseId}`}
                        className="font-mono text-sm font-bold text-[var(--text-primary)] hover:text-[var(--accent-green)] transition-colors"
                      >
                        {f.case?.caseId}
                      </Link>
                      <StatusBadge status={f.case?.status || 'Active'} />
                      <span className="text-xs text-[var(--text-muted)]">
                        ({f.case?.category})
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <Calendar size={13} className="text-[var(--accent-green)]" />
                      <span className="font-mono text-[var(--text-secondary)]">
                        Scheduled: {new Date(f.scheduledDate).toLocaleDateString()}
                      </span>
                      {isOverdue && (
                        <span className="text-[10px] font-mono uppercase text-[var(--accent-purple)] font-bold px-1.5 py-0.2 rounded bg-[var(--accent-purple)]/15 border border-[var(--accent-purple)]/30">
                          Priority Check
                        </span>
                      )}
                    </div>
                    {f.notes && <p className="text-xs text-[var(--text-secondary)] mt-1">{f.notes}</p>}
                  </div>

                  <button
                    onClick={() => handleComplete(f.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--accent-green)]/15 hover:bg-[var(--accent-green)] text-[var(--accent-green)] hover:text-black transition-all border border-[var(--accent-green)]/35 shadow-[0_0_12px_var(--accent-green-glow)] cursor-pointer self-start sm:self-auto font-mono"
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
          <div className="space-y-4 pt-6 border-t border-[var(--border-subtle)]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-mono flex items-center gap-2">
              <CheckCircle2 size={14} className="text-[var(--accent-green)]" />
              Completed Verifications ({completed.length})
            </h3>

            <div className="space-y-2">
              {completed.map((f) => (
                <div key={f.id} className="card-3d p-4 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/cases/${f.case?.caseId}`}
                      className="font-mono font-bold text-[var(--text-primary)] hover:underline"
                    >
                      {f.case?.caseId}
                    </Link>
                    <span className="text-[var(--text-secondary)]">
                      {f.notes || 'Completed check-in'}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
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
