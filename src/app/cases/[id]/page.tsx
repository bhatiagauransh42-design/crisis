'use client';

import React, { useState, useEffect, use } from 'react';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Card3D } from '@/components/ui/Card3D';
import {
  ShieldAlert,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Lock,
  MessageSquare,
  FileText,
  Activity,
  Plus,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { scanForPii } from '@/lib/pii-guard';

interface CaseDetailProps {
  params: Promise<{ id: string }>;
}

export default function CaseDetailsPage({ params }: CaseDetailProps) {
  const { id } = use(params);

  const [caseData, setCaseData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'timeline' | 'interventions' | 'progress' | 'followups'>('timeline');

  // Modals state
  const [showInterventionModal, setShowInterventionModal] = useState(false);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [showFollowUpModal, setShowFollowUpModal] = useState(false);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);

  // Form Inputs
  const [interventionType, setInterventionType] = useState('Counseling Session');
  const [interventionDesc, setInterventionDesc] = useState('');
  const [interventionOutcome, setInterventionOutcome] = useState('');

  const [progressNotes, setProgressNotes] = useState('');
  const [progressRating, setProgressRating] = useState('Stable');

  const [followUpDate, setFollowUpDate] = useState('');
  const [followUpNotes, setFollowUpNotes] = useState('');

  const [closureOutcome, setClosureOutcome] = useState('Resolved');
  const [closureReason, setClosureReason] = useState('');
  const [closureObservations, setClosureObservations] = useState('');

  const [targetStatus, setTargetStatus] = useState('Active');
  const [statusReason, setStatusReason] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [piiError, setPiiError] = useState<string | null>(null);

  const fetchCase = async () => {
    try {
      const res = await fetch(`/api/cases/${id}`);
      const json = await res.json();
      if (json.success) {
        setCaseData(json.data);
      }
    } catch (err) {
      console.error('Failed to load case:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCase();
  }, [id]);

  // Submit Intervention
  const handleAddIntervention = async (e: React.FormEvent) => {
    e.preventDefault();
    if (scanForPii(interventionDesc).hasPii || scanForPii(interventionOutcome).hasPii) {
      setPiiError('Potential PII detected. Remove personal identifiers before saving.');
      return;
    }

    setSubmitting(true);
    setPiiError(null);
    try {
      const res = await fetch('/api/interventions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId: caseData.id,
          interventionType,
          description: interventionDesc,
          outcome: interventionOutcome || undefined,
        }),
      });
      if (res.ok) {
        setShowInterventionModal(false);
        setInterventionDesc('');
        setInterventionOutcome('');
        fetchCase();
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Progress Note
  const handleAddProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (scanForPii(progressNotes).hasPii) {
      setPiiError('Potential PII detected in progress note.');
      return;
    }

    setSubmitting(true);
    setPiiError(null);
    try {
      const res = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId: caseData.id,
          notes: progressNotes,
          rating: progressRating,
        }),
      });
      if (res.ok) {
        setShowProgressModal(false);
        setProgressNotes('');
        fetchCase();
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Follow-up
  const handleAddFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (scanForPii(followUpNotes).hasPii) {
      setPiiError('Potential PII detected in follow-up note.');
      return;
    }

    setSubmitting(true);
    setPiiError(null);
    try {
      const res = await fetch('/api/follow-ups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId: caseData.id,
          scheduledDate: followUpDate,
          notes: followUpNotes || undefined,
        }),
      });
      if (res.ok) {
        setShowFollowUpModal(false);
        setFollowUpDate('');
        setFollowUpNotes('');
        fetchCase();
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Closure
  const handleCloseCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (scanForPii(closureReason).hasPii || scanForPii(closureObservations).hasPii) {
      setPiiError('Potential PII detected in closure documentation.');
      return;
    }

    setSubmitting(true);
    setPiiError(null);
    try {
      const res = await fetch(`/api/cases/${caseData.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'CLOSE',
          outcome: closureOutcome,
          reason: closureReason,
          finalObservations: closureObservations || undefined,
        }),
      });
      if (res.ok) {
        setShowCloseModal(false);
        fetchCase();
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Status Change
  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (scanForPii(statusReason).hasPii) {
      setPiiError('Potential PII detected in status justification.');
      return;
    }

    setSubmitting(true);
    setPiiError(null);
    try {
      const res = await fetch(`/api/cases/${caseData.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: targetStatus,
          reason: statusReason,
        }),
      });
      if (res.ok) {
        setShowStatusModal(false);
        setStatusReason('');
        fetchCase();
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[var(--bg-primary)]">
        <Sidebar />
        <main className="flex-1 p-12 text-center text-[var(--text-muted)] font-mono text-xs">
          Decrypting confidential case records...
        </main>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="flex min-h-screen bg-[var(--bg-primary)]">
        <Sidebar />
        <main className="flex-1 p-12 text-center space-y-4">
          <p className="text-sm font-mono text-[var(--accent-red)]">Case identifier not found.</p>
          <Link href="/cases" className="text-xs text-[var(--text-secondary)] hover:underline">
            Return to registry
          </Link>
        </main>
      </div>
    );
  }

  // Merge events into a single unified chronological timeline
  const timelineEvents: Array<{
    type: 'intervention' | 'progress' | 'followup' | 'status' | 'closure';
    date: Date;
    title: string;
    description: string;
    actor: string;
    badge?: string;
  }> = [
    ...(caseData.interventions || []).map((i: any) => ({
      type: 'intervention' as const,
      date: new Date(i.createdAt),
      title: `Intervention: ${i.interventionType}`,
      description: i.description + (i.outcome ? ` | Outcome: ${i.outcome}` : ''),
      actor: i.createdBy?.username || 'Coordinator',
    })),
    ...(caseData.progressUpdates || []).map((p: any) => ({
      type: 'progress' as const,
      date: new Date(p.createdAt),
      title: `Progress Update (${p.rating || 'Note'})`,
      description: p.notes,
      actor: p.createdBy?.username || 'Coordinator',
      badge: p.rating,
    })),
    ...(caseData.followUps || []).map((f: any) => ({
      type: 'followup' as const,
      date: new Date(f.scheduledDate),
      title: `Follow-up Scheduled: ${new Date(f.scheduledDate).toLocaleDateString()}`,
      description: f.notes || (f.isCompleted ? 'Marked as completed.' : 'Pending follow-up session.'),
      actor: f.createdBy?.username || 'Coordinator',
      badge: f.isCompleted ? 'Completed' : 'Pending',
    })),
    ...(caseData.statusHistory || []).map((s: any) => ({
      type: 'status' as const,
      date: new Date(s.changedAt),
      title: `Status Transition: ${s.previousStatus || 'New'} → ${s.newStatus}`,
      description: s.reason || 'Status updated in triage review.',
      actor: s.changedBy?.username || 'Admin',
    })),
    ...(caseData.closureRecord
      ? [
          {
            type: 'closure' as const,
            date: new Date(caseData.closureRecord.closureDate),
            title: `Formal Case Closure: ${caseData.closureRecord.outcome}`,
            description: `${caseData.closureRecord.reason} — Observations: ${caseData.closureRecord.finalObservations || 'None.'}`,
            actor: caseData.closureRecord.closedBy?.username || 'Admin',
            badge: 'Closed',
          },
        ]
      : []),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <Sidebar />

      <main className="flex-1 p-8 space-y-6 overflow-y-auto max-w-6xl mx-auto">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-mono">
          <Link href="/cases" className="hover:text-white transition-colors flex items-center gap-1">
            <ArrowLeft size={14} /> Back to Registry
          </Link>
          <span>/</span>
          <span className="text-[var(--text-primary)] font-bold">{caseData.caseId}</span>
        </div>

        {/* Case Dossier Header Card */}
        <div className="card-3d p-6 relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <span className="font-mono text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                  {caseData.caseId}
                </span>
                <StatusBadge status={caseData.status} />
                <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-[var(--border-subtle)] bg-white/[0.04] text-[var(--text-secondary)]">
                  Severity: {caseData.severity}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Category: <strong className="text-[var(--text-primary)]">{caseData.category}</strong> | Assigned: <strong className="font-mono text-[var(--accent-yellow)]">{caseData.coordinator?.code || 'UNASSIGNED'}</strong>
              </p>
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowInterventionModal(true)}
                disabled={caseData.status === 'Closed'}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white/[0.06] hover:bg-white/[0.1] text-[var(--text-primary)] transition-all border border-[var(--border-subtle)] cursor-pointer disabled:opacity-40"
              >
                <Plus size={14} /> Add Intervention
              </button>

              <button
                onClick={() => setShowProgressModal(true)}
                disabled={caseData.status === 'Closed'}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white/[0.06] hover:bg-white/[0.1] text-[var(--text-primary)] transition-all border border-[var(--border-subtle)] cursor-pointer disabled:opacity-40"
              >
                <FileText size={14} /> Progress Note
              </button>

              <button
                onClick={() => setShowFollowUpModal(true)}
                disabled={caseData.status === 'Closed'}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white/[0.06] hover:bg-white/[0.1] text-[var(--text-primary)] transition-all border border-[var(--border-subtle)] cursor-pointer disabled:opacity-40"
              >
                <Clock size={14} /> Schedule Follow-up
              </button>

              <button
                onClick={() => setShowStatusModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--accent-yellow)]/15 hover:bg-[var(--accent-yellow)]/25 text-[var(--accent-yellow)] transition-all border border-[var(--accent-yellow)]/30 cursor-pointer"
              >
                <Activity size={14} /> Change Status
              </button>

              {caseData.status !== 'Closed' && (
                <button
                  onClick={() => setShowCloseModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--accent-red)]/15 hover:bg-[var(--accent-red)] text-[var(--accent-red)] hover:text-white transition-all border border-[var(--accent-red)]/40 cursor-pointer shadow-sm"
                >
                  <XCircle size={14} /> Close Case
                </button>
              )}
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 text-xs">
            <div>
              <span className="text-[10px] uppercase font-mono text-[var(--text-muted)]">Registered On</span>
              <p className="font-mono text-[var(--text-secondary)] mt-0.5">
                {new Date(caseData.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-[var(--text-muted)]">Last Activity</span>
              <p className="font-mono text-[var(--text-secondary)] mt-0.5">
                {new Date(caseData.updatedAt).toLocaleDateString()}
              </p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-[var(--text-muted)]">Interventions Logged</span>
              <p className="font-mono text-[var(--text-secondary)] mt-0.5">
                {caseData.interventions?.length || 0} recorded
              </p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-[var(--text-muted)]">Follow-ups Pending</span>
              <p className="font-mono text-[var(--text-secondary)] mt-0.5">
                {caseData.followUps?.filter((f: any) => !f.isCompleted).length || 0} active
              </p>
            </div>
          </div>
        </div>

        {/* Tabbed Case Views */}
        <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-2 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'timeline'
                ? 'bg-white/[0.08] text-[var(--accent-red)] border-b-2 border-[var(--accent-red)]'
                : 'text-[var(--text-secondary)] hover:text-white'
            }`}
          >
            Chronological History ({timelineEvents.length})
          </button>
          <button
            onClick={() => setActiveTab('interventions')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'interventions'
                ? 'bg-white/[0.08] text-[var(--accent-red)] border-b-2 border-[var(--accent-red)]'
                : 'text-[var(--text-secondary)] hover:text-white'
            }`}
          >
            Interventions ({caseData.interventions?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('progress')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'progress'
                ? 'bg-white/[0.08] text-[var(--accent-red)] border-b-2 border-[var(--accent-red)]'
                : 'text-[var(--text-secondary)] hover:text-white'
            }`}
          >
            Progress Notes ({caseData.progressUpdates?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('followups')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'followups'
                ? 'bg-white/[0.08] text-[var(--accent-red)] border-b-2 border-[var(--accent-red)]'
                : 'text-[var(--text-secondary)] hover:text-white'
            }`}
          >
            Follow-ups ({caseData.followUps?.length || 0})
          </button>
        </div>

        {/* View 1: Unified Chronological Timeline */}
        {activeTab === 'timeline' && (
          <div className="card-3d p-6 space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] font-mono">
              Complete Audit Timeline (Append-Only)
            </h3>

            <div className="relative pl-6 space-y-8 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[var(--border-subtle)]">
              {timelineEvents.map((evt, idx) => (
                <div key={idx} className="relative group">
                  {/* Event Marker */}
                  <span
                    className={`absolute -left-[27px] top-1.5 w-3 h-3 rounded-full border-2 bg-[var(--bg-primary)] ${
                      evt.type === 'intervention'
                        ? 'border-[var(--status-active)]'
                        : evt.type === 'closure'
                        ? 'border-[var(--accent-red)]'
                        : evt.type === 'status'
                        ? 'border-[var(--accent-yellow)]'
                        : 'border-white/[0.4]'
                    }`}
                  />

                  <div className="p-4 rounded-xl bg-white/[0.02] border border-[var(--border-subtle)] space-y-1.5 hover:bg-white/[0.04] transition-colors">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--text-primary)]">{evt.title}</span>
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">
                        {evt.date.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{evt.description}</p>
                    <div className="flex items-center gap-2 pt-1 text-[10px] font-mono text-[var(--text-muted)]">
                      <span>Logged by: {evt.actor}</span>
                      {evt.badge && (
                        <span className="px-1.5 py-0.2 rounded bg-white/[0.05] text-[var(--accent-yellow)]">
                          {evt.badge}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* View 2: Interventions Only */}
        {activeTab === 'interventions' && (
          <div className="space-y-4">
            {caseData.interventions?.length === 0 ? (
              <p className="text-xs font-mono text-[var(--text-muted)] p-6 card-3d text-center">
                No clinical interventions recorded for this case.
              </p>
            ) : (
              caseData.interventions.map((i: any) => (
                <div key={i.id} className="card-3d p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--status-active)] font-mono">
                      {i.interventionType}
                    </span>
                    <span className="text-[11px] font-mono text-[var(--text-muted)]">
                      {new Date(i.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{i.description}</p>
                  {i.outcome && (
                    <p className="text-xs text-[var(--text-primary)] bg-white/[0.03] p-2 rounded-lg border border-[var(--border-subtle)]">
                      <strong>Outcome:</strong> {i.outcome}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* View 3: Progress Updates Only */}
        {activeTab === 'progress' && (
          <div className="space-y-4">
            {caseData.progressUpdates?.length === 0 ? (
              <p className="text-xs font-mono text-[var(--text-muted)] p-6 card-3d text-center">
                No progress updates filed yet.
              </p>
            ) : (
              caseData.progressUpdates.map((p: any) => (
                <div key={p.id} className="card-3d p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--accent-yellow)]">
                      Assessment: {p.rating || 'Standard Note'}
                    </span>
                    <span className="text-[11px] font-mono text-[var(--text-muted)]">
                      {new Date(p.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{p.notes}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* View 4: Follow-ups Only */}
        {activeTab === 'followups' && (
          <div className="space-y-4">
            {caseData.followUps?.length === 0 ? (
              <p className="text-xs font-mono text-[var(--text-muted)] p-6 card-3d text-center">
                No follow-ups scheduled for this case.
              </p>
            ) : (
              caseData.followUps.map((f: any) => (
                <div key={f.id} className="card-3d p-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-[var(--accent-yellow)]" />
                      <span className="text-xs font-bold text-[var(--text-primary)] font-mono">
                        {new Date(f.scheduledDate).toLocaleDateString()}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                          f.isCompleted
                            ? 'bg-[#22c55e]/10 text-[#22c55e] border-[#22c55e]/25'
                            : 'bg-[#ffd43b]/10 text-[#ffd43b] border-[#ffd43b]/25'
                        }`}
                      >
                        {f.isCompleted ? 'Completed' : 'Pending'}
                      </span>
                    </div>
                    {f.notes && <p className="text-xs text-[var(--text-secondary)]">{f.notes}</p>}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Modal: Add Intervention */}
        {showInterventionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="card-3d p-6 max-w-lg w-full space-y-4 bg-[#121212]">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Record Clinical Intervention
              </h3>

              {piiError && <p className="text-xs text-[var(--accent-red)] font-semibold">{piiError}</p>}

              <form onSubmit={handleAddIntervention} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs text-[var(--text-secondary)]">Intervention Type</label>
                  <select
                    value={interventionType}
                    onChange={(e) => setInterventionType(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-white"
                  >
                    <option value="Counseling Session" className="bg-[#171717]">Counseling Session</option>
                    <option value="Safety Planning" className="bg-[#171717]">Safety Planning</option>
                    <option value="Resource Provision" className="bg-[#171717]">Resource Provision</option>
                    <option value="Medical Referral" className="bg-[#171717]">Medical Referral</option>
                    <option value="Emergency Welfare Check" className="bg-[#171717]">Emergency Welfare Check</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-[var(--text-secondary)]">Description (Zero PII)</label>
                  <textarea
                    rows={3}
                    required
                    value={interventionDesc}
                    onChange={(e) => setInterventionDesc(e.target.value)}
                    placeholder="Describe clinical actions without personal identifiers..."
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-[var(--text-secondary)]">Outcome (Optional)</label>
                  <input
                    type="text"
                    value={interventionOutcome}
                    onChange={(e) => setInterventionOutcome(e.target.value)}
                    placeholder="Stabilized, agreed to follow-up, referred..."
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowInterventionModal(false)}
                    className="px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent-red)] text-white"
                  >
                    Save Intervention
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Add Progress Note */}
        {showProgressModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="card-3d p-6 max-w-lg w-full space-y-4 bg-[#121212]">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Add Progress Update
              </h3>

              {piiError && <p className="text-xs text-[var(--accent-red)] font-semibold">{piiError}</p>}

              <form onSubmit={handleAddProgress} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs text-[var(--text-secondary)]">Progress Rating</label>
                  <select
                    value={progressRating}
                    onChange={(e) => setProgressRating(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-white"
                  >
                    <option value="Improving" className="bg-[#171717]">Improving</option>
                    <option value="Stable" className="bg-[#171717]">Stable</option>
                    <option value="Declining" className="bg-[#171717]">Declining</option>
                    <option value="Resolved" className="bg-[#171717]">Resolved</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-[var(--text-secondary)]">Observations (Zero PII)</label>
                  <textarea
                    rows={4}
                    required
                    value={progressNotes}
                    onChange={(e) => setProgressNotes(e.target.value)}
                    placeholder="Record progress observations..."
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowProgressModal(false)}
                    className="px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent-red)] text-white"
                  >
                    Record Note
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Schedule Follow-up */}
        {showFollowUpModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="card-3d p-6 max-w-lg w-full space-y-4 bg-[#121212]">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Schedule Case Follow-up
              </h3>

              {piiError && <p className="text-xs text-[var(--accent-red)] font-semibold">{piiError}</p>}

              <form onSubmit={handleAddFollowUp} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs text-[var(--text-secondary)]">Scheduled Date</label>
                  <input
                    type="date"
                    required
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-white font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-[var(--text-secondary)]">Agenda Notes (Optional)</label>
                  <input
                    type="text"
                    value={followUpNotes}
                    onChange={(e) => setFollowUpNotes(e.target.value)}
                    placeholder="Check on referral status..."
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowFollowUpModal(false)}
                    className="px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent-yellow)] text-black"
                  >
                    Schedule
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Change Status */}
        {showStatusModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="card-3d p-6 max-w-md w-full space-y-4 bg-[#121212]">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Update Case Status
              </h3>

              <form onSubmit={handleUpdateStatus} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs text-[var(--text-secondary)]">Target Status</label>
                  <select
                    value={targetStatus}
                    onChange={(e) => setTargetStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-white"
                  >
                    <option value="Active" className="bg-[#171717]">Active</option>
                    <option value="On Hold" className="bg-[#171717]">On Hold</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-[var(--text-secondary)]">Reason for Change *</label>
                  <textarea
                    rows={2}
                    required
                    value={statusReason}
                    onChange={(e) => setStatusReason(e.target.value)}
                    placeholder="Clinical reason for transitioning status..."
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowStatusModal(false)}
                    className="px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent-yellow)] text-black"
                  >
                    Update Status
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Formal Closure */}
        {showCloseModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="card-3d p-6 max-w-lg w-full space-y-4 bg-[#121212] border border-[var(--accent-red)]/50">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--accent-red)]">
                Formal Case Closure Protocol
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Closing a case archives its record and creates an unalterable Closure Record.
              </p>

              {piiError && <p className="text-xs text-[var(--accent-red)] font-semibold">{piiError}</p>}

              <form onSubmit={handleCloseCase} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs text-[var(--text-secondary)]">Closure Outcome *</label>
                  <select
                    value={closureOutcome}
                    onChange={(e) => setClosureOutcome(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-white"
                  >
                    <option value="Resolved" className="bg-[#171717]">Resolved</option>
                    <option value="Referred Out" className="bg-[#171717]">Referred Out</option>
                    <option value="Client Stabilized" className="bg-[#171717]">Client Stabilized</option>
                    <option value="Services Completed" className="bg-[#171717]">Services Completed</option>
                    <option value="Other" className="bg-[#171717]">Other</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-[var(--text-secondary)]">Reason for Closure *</label>
                  <input
                    type="text"
                    required
                    value={closureReason}
                    onChange={(e) => setClosureReason(e.target.value)}
                    placeholder="Primary justification for closing..."
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-[var(--text-secondary)]">Final Clinical Observations</label>
                  <textarea
                    rows={3}
                    value={closureObservations}
                    onChange={(e) => setClosureObservations(e.target.value)}
                    placeholder="Concluding remarks and safety confirmation..."
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCloseModal(false)}
                    className="px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent-red)] text-white shadow-[0_0_12px_var(--accent-red-glow)]"
                  >
                    Finalize Closure
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

