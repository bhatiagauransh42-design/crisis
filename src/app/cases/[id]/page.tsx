'use client';

import React, { useState, useEffect, use } from 'react';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  ShieldCheck,
  Clock,
  ArrowLeft,
  Calendar,
  FileText,
  Activity,
  Plus,
  XCircle,
  Skull,
  Terminal,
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
      <div className="flex flex-col md:flex-row min-h-screen bg-[#050507]">
        <Sidebar />
        <main className="flex-1 p-6 sm:p-12 text-center text-[#5A5A6E] font-mono text-xs flex items-center justify-center w-full">
          <div className="space-y-3">
            <div className="w-10 h-10 border-2 border-[#6D28D9] border-t-white rounded-full animate-spin mx-auto shadow-[0_0_15px_#6D28D9]" />
            <p className="tracking-widest uppercase">Bonding dossier telemetry...</p>
          </div>
        </main>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="flex flex-col md:flex-row min-h-screen bg-[#050507]">
        <Sidebar />
        <main className="flex-1 p-6 sm:p-12 text-center space-y-4 w-full">
          <p className="text-sm font-mono text-[#E11D48] uppercase tracking-wider font-bold">Case identifier not found in matrix.</p>
          <Link href="/cases" className="text-xs text-[#A855F7] hover:underline uppercase tracking-wider font-mono">
            Return to registry
          </Link>
        </main>
      </div>
    );
  }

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
    <div className="flex flex-col md:flex-row min-h-screen bg-[#050507]">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 md:p-8 space-y-6 overflow-y-auto max-w-6xl mx-auto w-full">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[#5A5A6E] font-mono">
          <Link href="/cases" className="hover:text-white transition-colors flex items-center gap-1">
            <ArrowLeft size={14} /> Back to Registry
          </Link>
          <span>/</span>
          <span className="text-white font-bold tracking-widest">{caseData.caseId}</span>
        </div>

        {/* Case Dossier Header Card */}
        <div className="card-3d p-6 relative overflow-hidden border border-white/10 clip-angular">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <span className="font-mono text-2xl font-black tracking-tight text-white flex items-center gap-2">
                  <Skull size={22} className="text-[#6D28D9]" />
                  {caseData.caseId}
                </span>
                <StatusBadge status={caseData.status} />
                <span className="text-[10px] font-mono px-2.5 py-0.5 border border-white/10 bg-white/[0.04] text-[#A855F7] clip-angular">
                  SEVERITY: {caseData.severity}
                </span>
              </div>
              <p className="text-xs text-[#9E9EAE] font-data">
                Category: <strong className="text-white">{caseData.category}</strong> | Assigned: <strong className="font-mono text-[#10B981]">{caseData.coordinator?.code || 'UNASSIGNED'}</strong>
              </p>
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowInterventionModal(true)}
                disabled={caseData.status === 'Closed'}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-white/[0.05] hover:bg-white/[0.1] text-white transition-all border border-white/10 hover:border-[#6D28D9] cursor-pointer disabled:opacity-40 clip-corner-tr"
              >
                <Plus size={14} className="text-[#6D28D9]" /> Add Intervention
              </button>

              <button
                onClick={() => setShowProgressModal(true)}
                disabled={caseData.status === 'Closed'}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-white/[0.05] hover:bg-white/[0.1] text-white transition-all border border-white/10 hover:border-[#10B981] cursor-pointer disabled:opacity-40 clip-corner-tr"
              >
                <FileText size={14} className="text-[#10B981]" /> Progress Note
              </button>

              <button
                onClick={() => setShowFollowUpModal(true)}
                disabled={caseData.status === 'Closed'}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-white/[0.05] hover:bg-white/[0.1] text-white transition-all border border-white/10 cursor-pointer disabled:opacity-40 clip-corner-tr"
              >
                <Clock size={14} /> Schedule Follow-up
              </button>

              <button
                onClick={() => setShowStatusModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[#6D28D9]/20 hover:bg-[#6D28D9]/30 text-white transition-all border border-[#6D28D9]/40 cursor-pointer clip-corner-tr shadow-[0_0_12px_rgba(109,40,217,0.3)]"
              >
                <Activity size={14} className="text-[#A855F7]" /> Update Status
              </button>

              {caseData.status !== 'Closed' && (
                <button
                  onClick={() => setShowCloseModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider bg-black/60 hover:bg-white/[0.08] text-[#5A5A6E] hover:text-white transition-all border border-white/10 cursor-pointer clip-corner-tr"
                >
                  <XCircle size={14} /> Close Dossier
                </button>
              )}
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 text-xs">
            <div>
              <span className="text-[10px] uppercase font-mono text-[#5A5A6E]">Registered Date</span>
              <p className="font-mono text-[#9E9EAE] mt-0.5">
                {new Date(caseData.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-[#5A5A6E]">Last Activity</span>
              <p className="font-mono text-[#9E9EAE] mt-0.5">
                {new Date(caseData.updatedAt).toLocaleDateString()}
              </p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-[#5A5A6E]">Interventions Logged</span>
              <p className="font-mono text-[#10B981] font-bold mt-0.5">
                {caseData.interventions?.length || 0} recorded
              </p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-[#5A5A6E]">Pending Follow-ups</span>
              <p className="font-mono text-[#A855F7] font-bold mt-0.5">
                {caseData.followUps?.filter((f: any) => !f.isCompleted).length || 0} active
              </p>
            </div>
          </div>
        </div>

        {/* Tabbed Case Views */}
        <div className="flex items-center gap-2 border-b border-white/10 pb-2 text-xs font-bold uppercase tracking-wider font-display">
          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-4 py-2 transition-all cursor-pointer clip-corner-tr ${
              activeTab === 'timeline'
                ? 'bg-[#6D28D9]/25 text-white border-b-2 border-[#6D28D9] shadow-[0_0_15px_rgba(109,40,217,0.3)]'
                : 'text-[#9E9EAE] hover:text-white'
            }`}
          >
            Chronological History ({timelineEvents.length})
          </button>
          <button
            onClick={() => setActiveTab('interventions')}
            className={`px-4 py-2 transition-all cursor-pointer clip-corner-tr ${
              activeTab === 'interventions'
                ? 'bg-[#6D28D9]/25 text-white border-b-2 border-[#6D28D9] shadow-[0_0_15px_rgba(109,40,217,0.3)]'
                : 'text-[#9E9EAE] hover:text-white'
            }`}
          >
            Interventions ({caseData.interventions?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('progress')}
            className={`px-4 py-2 transition-all cursor-pointer clip-corner-tr ${
              activeTab === 'progress'
                ? 'bg-[#6D28D9]/25 text-white border-b-2 border-[#6D28D9] shadow-[0_0_15px_rgba(109,40,217,0.3)]'
                : 'text-[#9E9EAE] hover:text-white'
            }`}
          >
            Progress Notes ({caseData.progressUpdates?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('followups')}
            className={`px-4 py-2 transition-all cursor-pointer clip-corner-tr ${
              activeTab === 'followups'
                ? 'bg-[#6D28D9]/25 text-white border-b-2 border-[#6D28D9] shadow-[0_0_15px_rgba(109,40,217,0.3)]'
                : 'text-[#9E9EAE] hover:text-white'
            }`}
          >
            Follow-ups ({caseData.followUps?.length || 0})
          </button>
        </div>

        {/* View 1: Unified Chronological Timeline */}
        {activeTab === 'timeline' && (
          <div className="card-3d p-6 space-y-6 border border-white/10 clip-angular">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#9E9EAE] font-mono flex items-center gap-2">
              <Terminal size={14} className="text-[#6D28D9]" />
              Immutable Append-Only Audit Stream
            </h3>

            <div className="relative pl-6 space-y-8 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-white/10">
              {timelineEvents.map((evt, idx) => (
                <div key={idx} className="relative group">
                  <span
                    className={`absolute -left-[27px] top-1.5 w-3 h-3 rounded-full border-2 bg-[#050507] ${
                      evt.type === 'intervention'
                        ? 'border-[#10B981] shadow-[0_0_8px_#10B981]'
                        : evt.type === 'closure'
                        ? 'border-[#5A5A6E]'
                        : evt.type === 'status'
                        ? 'border-[#6D28D9] shadow-[0_0_8px_#6D28D9]'
                        : 'border-white shadow-[0_0_8px_#FFFFFF]'
                    }`}
                  />

                  <div className="p-4 bg-white/[0.02] border border-white/10 space-y-1.5 hover:bg-white/[0.04] hover:border-[#6D28D9]/40 transition-all clip-corner-tr">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white font-display uppercase tracking-wider">{evt.title}</span>
                      <span className="text-[11px] font-mono text-[#5A5A6E]">
                        {evt.date.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-[#9E9EAE] leading-relaxed font-data">{evt.description}</p>
                    <div className="flex items-center gap-2 pt-1 text-[10px] font-mono text-[#5A5A6E]">
                      <span>Logged by: {evt.actor}</span>
                      {evt.badge && (
                        <span className="px-2 py-0.5 bg-[#6D28D9]/20 text-[#A855F7] border border-[#6D28D9]/30 clip-angular">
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
              <p className="text-xs font-mono text-[#5A5A6E] p-6 card-3d text-center border border-white/10 clip-angular">
                No clinical interventions recorded for this case.
              </p>
            ) : (
              caseData.interventions.map((i: any) => (
                <div key={i.id} className="card-3d p-5 space-y-2 border border-white/10 clip-corner-tr">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#10B981] font-mono uppercase tracking-wider">
                      {i.interventionType}
                    </span>
                    <span className="text-[11px] font-mono text-[#5A5A6E]">
                      {new Date(i.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-[#9E9EAE] leading-relaxed font-data">{i.description}</p>
                  {i.outcome && (
                    <p className="text-xs text-white bg-white/[0.03] p-2.5 border border-white/10 clip-corner-tr font-data">
                      <strong className="text-[#A855F7]">Outcome:</strong> {i.outcome}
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
              <p className="text-xs font-mono text-[#5A5A6E] p-6 card-3d text-center border border-white/10 clip-angular">
                No progress updates filed yet.
              </p>
            ) : (
              caseData.progressUpdates.map((p: any) => (
                <div key={p.id} className="card-3d p-5 space-y-2 border border-white/10 clip-corner-tr">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#A855F7] font-display uppercase tracking-wider">
                      Assessment Rating: {p.rating || 'Standard Note'}
                    </span>
                    <span className="text-[11px] font-mono text-[#5A5A6E]">
                      {new Date(p.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-[#9E9EAE] leading-relaxed font-data">{p.notes}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* View 4: Follow-ups Only */}
        {activeTab === 'followups' && (
          <div className="space-y-4">
            {caseData.followUps?.length === 0 ? (
              <p className="text-xs font-mono text-[#5A5A6E] p-6 card-3d text-center border border-white/10 clip-angular">
                No follow-ups scheduled for this case.
              </p>
            ) : (
              caseData.followUps.map((f: any) => (
                <div key={f.id} className="card-3d p-5 flex items-center justify-between gap-4 border border-white/10 clip-corner-tr">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-[#10B981]" />
                      <span className="text-xs font-bold text-white font-mono">
                        {new Date(f.scheduledDate).toLocaleDateString()}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 border clip-angular uppercase ${
                          f.isCompleted
                            ? 'bg-[#10B981]/20 text-[#10B981] border-[#10B981]/30'
                            : 'bg-[#6D28D9]/20 text-[#A855F7] border-[#6D28D9]/30'
                        }`}
                      >
                        {f.isCompleted ? 'Completed' : 'Pending'}
                      </span>
                    </div>
                    {f.notes && <p className="text-xs text-[#9E9EAE] font-data">{f.notes}</p>}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Modal: Add Intervention */}
        {showInterventionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <div className="card-3d p-6 max-w-lg w-full space-y-4 bg-[#0B0B10] border border-[#6D28D9]/50 clip-angular shadow-[0_0_35px_rgba(109,40,217,0.4)]">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2 font-display">
                <Skull size={16} className="text-[#10B981]" />
                Record Clinical Intervention
              </h3>

              {piiError && <p className="text-xs text-[#E11D48] font-mono">{piiError}</p>}

              <form onSubmit={handleAddIntervention} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-[#9E9EAE] font-display">Intervention Type</label>
                  <select
                    value={interventionType}
                    onChange={(e) => setInterventionType(e.target.value)}
                    className="w-full px-3 py-2 bg-white/[0.04] border border-white/10 text-xs text-white clip-corner-tr font-data"
                  >
                    <option value="Counseling Session">Counseling Session</option>
                    <option value="Safety Planning">Safety Planning</option>
                    <option value="Resource Provision">Resource Provision</option>
                    <option value="Medical Referral">Medical Referral</option>
                    <option value="Emergency Welfare Check">Emergency Welfare Check</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-[#9E9EAE] font-display">Description (Zero PII)</label>
                  <textarea
                    rows={3}
                    required
                    value={interventionDesc}
                    onChange={(e) => setInterventionDesc(e.target.value)}
                    placeholder="Describe clinical actions without personal identifiers..."
                    className="w-full px-3 py-2 bg-white/[0.04] border border-white/10 text-xs text-white clip-corner-tr font-data"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-[#9E9EAE] font-display">Outcome (Optional)</label>
                  <input
                    type="text"
                    value={interventionOutcome}
                    onChange={(e) => setInterventionOutcome(e.target.value)}
                    placeholder="Stabilized, agreed to follow-up, referred..."
                    className="w-full px-3 py-2 bg-white/[0.04] border border-white/10 text-xs text-white clip-corner-tr font-data"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowInterventionModal(false)}
                    className="px-4 py-2 text-xs font-bold uppercase text-[#9E9EAE] hover:text-white clip-corner-tr"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 text-xs font-bold uppercase bg-gradient-to-r from-[#6D28D9] to-[#10B981] text-white shadow-[0_0_15px_rgba(109,40,217,0.4)] clip-angular"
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <div className="card-3d p-6 max-w-lg w-full space-y-4 bg-[#0B0B10] border border-[#6D28D9]/50 clip-angular shadow-[0_0_35px_rgba(109,40,217,0.4)]">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white font-display">
                Add Progress Update
              </h3>

              {piiError && <p className="text-xs text-[#E11D48] font-mono">{piiError}</p>}

              <form onSubmit={handleAddProgress} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-[#9E9EAE] font-display">Progress Rating</label>
                  <select
                    value={progressRating}
                    onChange={(e) => setProgressRating(e.target.value)}
                    className="w-full px-3 py-2 bg-white/[0.04] border border-white/10 text-xs text-white clip-corner-tr font-data"
                  >
                    <option value="Improving">Improving</option>
                    <option value="Stable">Stable</option>
                    <option value="Declining">Declining</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-[#9E9EAE] font-display">Observations (Zero PII)</label>
                  <textarea
                    rows={4}
                    required
                    value={progressNotes}
                    onChange={(e) => setProgressNotes(e.target.value)}
                    placeholder="Record progress observations..."
                    className="w-full px-3 py-2 bg-white/[0.04] border border-white/10 text-xs text-white clip-corner-tr font-data"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowProgressModal(false)}
                    className="px-4 py-2 text-xs font-bold uppercase text-[#9E9EAE] hover:text-white clip-corner-tr"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 text-xs font-bold uppercase bg-gradient-to-r from-[#6D28D9] to-[#10B981] text-white shadow-[0_0_15px_rgba(109,40,217,0.4)] clip-angular"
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <div className="card-3d p-6 max-w-lg w-full space-y-4 bg-[#0B0B10] border border-[#6D28D9]/50 clip-angular shadow-[0_0_35px_rgba(109,40,217,0.4)]">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white font-display">
                Schedule Case Follow-up
              </h3>

              {piiError && <p className="text-xs text-[#E11D48] font-mono">{piiError}</p>}

              <form onSubmit={handleAddFollowUp} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-[#9E9EAE] font-display">Scheduled Date</label>
                  <input
                    type="date"
                    required
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="w-full px-3 py-2 bg-white/[0.04] border border-white/10 text-xs text-white font-mono clip-corner-tr"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-[#9E9EAE] font-display">Agenda Notes (Optional)</label>
                  <input
                    type="text"
                    value={followUpNotes}
                    onChange={(e) => setFollowUpNotes(e.target.value)}
                    placeholder="Check on referral status..."
                    className="w-full px-3 py-2 bg-white/[0.04] border border-white/10 text-xs text-white clip-corner-tr font-data"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowFollowUpModal(false)}
                    className="px-4 py-2 text-xs font-bold uppercase text-[#9E9EAE] hover:text-white clip-corner-tr"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 text-xs font-bold uppercase bg-[#10B981] text-black clip-angular shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                  >
                    Schedule Check-in
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Update Status */}
        {showStatusModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <div className="card-3d p-6 max-w-md w-full space-y-4 bg-[#0B0B10] border border-[#6D28D9]/50 clip-angular shadow-[0_0_35px_rgba(109,40,217,0.4)]">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white font-display">
                Update Case Status
              </h3>

              <form onSubmit={handleUpdateStatus} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-[#9E9EAE] font-display">Target Status</label>
                  <select
                    value={targetStatus}
                    onChange={(e) => setTargetStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-white/[0.04] border border-white/10 text-xs text-white clip-corner-tr font-data"
                  >
                    <option value="Active">Active</option>
                    <option value="On Hold">On Hold</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-[#9E9EAE] font-display">Reason for Change *</label>
                  <textarea
                    rows={2}
                    required
                    value={statusReason}
                    onChange={(e) => setStatusReason(e.target.value)}
                    placeholder="Clinical reason for transitioning status..."
                    className="w-full px-3 py-2 bg-white/[0.04] border border-white/10 text-xs text-white clip-corner-tr font-data"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowStatusModal(false)}
                    className="px-4 py-2 text-xs font-bold uppercase text-[#9E9EAE] hover:text-white clip-corner-tr"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 text-xs font-bold uppercase bg-[#6D28D9] text-white clip-angular shadow-[0_0_15px_rgba(109,40,217,0.4)]"
                  >
                    Confirm Transition
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Formal Closure */}
        {showCloseModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <div className="card-3d p-6 max-w-lg w-full space-y-4 bg-[#0B0B10] border border-[#5A5A6E]/50 clip-angular shadow-[0_0_35px_rgba(90,90,110,0.4)]">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white font-display">
                Formal Case Closure Protocol
              </h3>
              <p className="text-xs text-[#5A5A6E] font-data">
                Closing archives this case record and creates an unalterable Closure Record.
              </p>

              {piiError && <p className="text-xs text-[#E11D48] font-mono">{piiError}</p>}

              <form onSubmit={handleCloseCase} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-[#9E9EAE] font-display">Closure Outcome *</label>
                  <select
                    value={closureOutcome}
                    onChange={(e) => setClosureOutcome(e.target.value)}
                    className="w-full px-3 py-2 bg-white/[0.04] border border-white/10 text-xs text-white clip-corner-tr font-data"
                  >
                    <option value="Resolved">Resolved</option>
                    <option value="Referred Out">Referred Out</option>
                    <option value="Client Stabilized">Client Stabilized</option>
                    <option value="Services Completed">Services Completed</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-[#9E9EAE] font-display">Reason for Closure *</label>
                  <input
                    type="text"
                    required
                    value={closureReason}
                    onChange={(e) => setClosureReason(e.target.value)}
                    placeholder="Primary justification for closing..."
                    className="w-full px-3 py-2 bg-white/[0.04] border border-white/10 text-xs text-white clip-corner-tr font-data"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase text-[#9E9EAE] font-display">Final Clinical Observations</label>
                  <textarea
                    rows={3}
                    value={closureObservations}
                    onChange={(e) => setClosureObservations(e.target.value)}
                    placeholder="Concluding remarks and safety confirmation..."
                    className="w-full px-3 py-2 bg-white/[0.04] border border-white/10 text-xs text-white clip-corner-tr font-data"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCloseModal(false)}
                    className="px-4 py-2 text-xs font-bold uppercase text-[#9E9EAE] hover:text-white clip-corner-tr"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 text-xs font-bold uppercase bg-white/10 hover:bg-white/20 text-white clip-angular"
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
