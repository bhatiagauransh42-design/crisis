'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { Card3D } from '@/components/ui/Card3D';
import { ShieldAlert, AlertTriangle, ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import Link from 'next/link';
import { scanForPii } from '@/lib/pii-guard';

interface Coordinator {
  id: string;
  code: string;
  displayLabel: string;
}

export default function RegisterNewCasePage() {
  const router = useRouter();
  const [coordinators, setCoordinators] = useState<Coordinator[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [category, setCategory] = useState('Mental Health Support');
  const [severity, setSeverity] = useState('Medium');
  const [coordinatorId, setCoordinatorId] = useState('');
  const [initialNotes, setInitialNotes] = useState('');
  const [piiWarnings, setPiiWarnings] = useState<string[]>([]);

  useEffect(() => {
    async function loadCoordinators() {
      try {
        const res = await fetch('/api/coordinators');
        const json = await res.json();
        if (json.success && json.data.length > 0) {
          setCoordinators(json.data);
          setCoordinatorId(json.data[0].id);
        }
      } catch (err) {
        console.error('Failed to load coordinators:', err);
      }
    }
    loadCoordinators();
  }, []);

  // Real-time zero-PII scanner
  const handleNotesChange = (text: string) => {
    setInitialNotes(text);
    const scan = scanForPii(text);
    setPiiWarnings(scan.warnings);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Hard block client-side if PII pattern is identified
    const scan = scanForPii(initialNotes);
    if (scan.hasPii) {
      setError('Submission blocked: Personally identifiable information detected in text.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          severity,
          coordinatorId,
          initialNotes: initialNotes.trim() || undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || 'Failed to register case.');
        setLoading(false);
        return;
      }

      // Redirect directly to the newly registered case dossier
      router.push(`/cases/${json.data.caseId}`);
    } catch {
      setError('Network communication failure. Please check your connection.');
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      <Sidebar />

      <main className="flex-1 p-8 space-y-6 overflow-y-auto max-w-4xl mx-auto">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-mono">
          <Link href="/cases" className="hover:text-white transition-colors flex items-center gap-1">
            <ArrowLeft size={14} /> Back to Registry
          </Link>
          <span>/</span>
          <span className="text-[var(--text-primary)]">Intake Registration</span>
        </div>

        {/* Header */}
        <div className="border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Register New Crisis Case
            </h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10px] font-mono uppercase bg-[var(--status-active)]/10 text-[var(--status-active)] border border-[var(--status-active)]/30">
              <Lock size={11} /> Auto-Generated ID
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            All records are pseudonymised upon creation. Do not enter any real-world identity markers.
          </p>
        </div>

        {/* PII Alert Protocol Banner */}
        <div className="p-4 rounded-xl bg-[var(--accent-yellow)]/10 border border-[var(--accent-yellow)]/30 flex items-start gap-3 text-xs">
          <AlertTriangle size={18} className="text-[var(--accent-yellow)] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-[var(--accent-yellow)]">
              Strict Confidentiality Protocol
            </p>
            <p className="text-[var(--text-secondary)] text-[11px] leading-relaxed">
              Never record student names, phone numbers, email addresses, roll numbers, or residential addresses. The identity-to-Case-ID mapping must strictly remain in offline departmental custody.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-[var(--accent-red)]/15 border border-[var(--accent-red)]/40 text-xs text-white flex items-center gap-3">
            <ShieldAlert size={18} className="text-[var(--accent-red)]" />
            <span>{error}</span>
          </div>
        )}

        {/* Registration Form Card */}
        <form onSubmit={handleSubmit} className="card-3d p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Category Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Crisis Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-red)] transition-all"
              >
                <option value="Mental Health Support" className="bg-[#171717]">Mental Health Support</option>
                <option value="Substance Triage" className="bg-[#171717]">Substance Triage</option>
                <option value="Disaster Emergency" className="bg-[#171717]">Disaster Emergency</option>
                <option value="Family Intervention" className="bg-[#171717]">Family Intervention</option>
                <option value="Academic Distress" className="bg-[#171717]">Academic Distress</option>
                <option value="Financial Emergency" className="bg-[#171717]">Financial Emergency</option>
                <option value="Other Crisis" className="bg-[#171717]">Other Crisis</option>
              </select>
            </div>

            {/* Severity Level */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Severity Level *
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-red)] transition-all font-mono"
              >
                <option value="Low" className="bg-[#171717]">Low - Standard Follow-up</option>
                <option value="Medium" className="bg-[#171717]">Medium - Active Observation</option>
                <option value="High" className="bg-[#171717]">High - Immediate Intervention</option>
                <option value="Critical" className="bg-[#171717]">Critical - Emergency Response</option>
              </select>
            </div>
          </div>

          {/* Assigned Coordinator Profile */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Assigned Coordinator *
            </label>
            <select
              value={coordinatorId}
              onChange={(e) => setCoordinatorId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-red)] transition-all font-mono"
            >
              {coordinators.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#171717]">
                  {c.code} — {c.displayLabel}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-[var(--text-muted)]">
              Coordinators are designated by operational identifiers only.
            </p>
          </div>

          {/* Intake Assessment Notes */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center justify-between">
              <span>Initial Intake Assessment (Optional)</span>
              <span className="text-[10px] text-[var(--text-muted)] font-mono">Strictly Anonymized</span>
            </label>
            <textarea
              rows={4}
              value={initialNotes}
              onChange={(e) => handleNotesChange(e.target.value)}
              placeholder="Record initial clinical observations, triage urgency, and general situation without personal names or contact identifiers..."
              className={`w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none transition-all leading-relaxed ${
                piiWarnings.length > 0
                  ? 'border-[var(--accent-red)] focus:border-[var(--accent-red)]'
                  : 'border-[var(--border-subtle)] focus:border-[var(--accent-yellow)]'
              }`}
            />

            {/* Real-time PII Guard Warnings */}
            {piiWarnings.map((warning, i) => (
              <p key={i} className="text-xs text-[var(--accent-red)] flex items-center gap-1.5 font-medium">
                <ShieldAlert size={14} /> {warning}
              </p>
            ))}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border-subtle)]">
            <Link
              href="/cases"
              className="px-4 py-2.5 rounded-xl text-xs font-medium text-[var(--text-secondary)] hover:text-white transition-all"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading || piiWarnings.length > 0}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-semibold bg-[var(--accent-red)] text-white hover:bg-[#b9151b] transition-all shadow-[0_0_16px_var(--accent-red-glow)] disabled:opacity-50 cursor-pointer"
            >
              <CheckCircle2 size={16} />
              {loading ? 'Registering...' : 'Register Confidential Case'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

