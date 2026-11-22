'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { ShieldCheck, AlertCircle, ArrowLeft, CheckCircle2, Lock, Skull } from 'lucide-react';
import Link from 'next/link';
import { scanForPii } from '@/lib/pii-guard';

interface Coordinator {
  id: string;
  code: string;
  displayLabel: string;
}

const DEFAULT_COORDINATORS: Coordinator[] = [
  { id: 'coord-1', code: 'COORD-A1', displayLabel: 'Coordinator Alpha (Crisis Intervention)' },
  { id: 'coord-2', code: 'COORD-B2', displayLabel: 'Coordinator Beta (Mental Health Triage)' },
  { id: 'coord-3', code: 'COORD-C3', displayLabel: 'Coordinator Gamma (Emergency Dispatch)' },
];

export default function RegisterNewCasePage() {
  const router = useRouter();
  const [coordinators, setCoordinators] = useState<Coordinator[]>(DEFAULT_COORDINATORS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [category, setCategory] = useState('Mental Health Support');
  const [severity, setSeverity] = useState('Medium');
  const [coordinatorId, setCoordinatorId] = useState('coord-1');
  const [initialNotes, setInitialNotes] = useState('');
  const [piiWarnings, setPiiWarnings] = useState<string[]>([]);

  useEffect(() => {
    async function loadCoordinators() {
      try {
        const res = await fetch('/api/coordinators');
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          setCoordinators(json.data);
          setCoordinatorId((prev) => (prev && json.data.some((c: Coordinator) => c.id === prev) ? prev : json.data[0].id));
        }
      } catch (err) {
        console.warn('Using default coordinators for intake:', err);
      }
    }
    loadCoordinators();
  }, []);

  const handleNotesChange = (text: string) => {
    setInitialNotes(text);
    const scan = scanForPii(text);
    setPiiWarnings(scan.warnings);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const scan = scanForPii(initialNotes);
    if (scan.hasPii) {
      setError('Submission blocked: Personally identifiable information detected in text.');
      return;
    }

    const effectiveCoordinatorId = coordinatorId || coordinators[0]?.id || 'coord-1';

    setLoading(true);
    try {
      const res = await fetch('/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          severity,
          coordinatorId: effectiveCoordinatorId,
          initialNotes: initialNotes.trim() || undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        let errMsg = json.error;
        if (!errMsg && json.errors) {
          errMsg = Object.values(json.errors).flat().join(', ');
        }
        setError(errMsg || 'Failed to register case.');
        setLoading(false);
        return;
      }

      router.push(`/cases/${json.data.caseId}`);
    } catch {
      setError('Network communication failure. Please check your connection.');
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#050507]">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 md:p-8 space-y-6 overflow-y-auto max-w-4xl mx-auto w-full">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[#5A5A6E] font-mono">
          <Link href="/cases" className="hover:text-white transition-colors flex items-center gap-1">
            <ArrowLeft size={14} /> Back to Registry
          </Link>
          <span>/</span>
          <span className="text-white uppercase">Intake Registration</span>
        </div>

        {/* Header */}
        <div className="border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-wider uppercase text-white font-display flex items-center gap-2">
              <Skull size={24} className="text-[#6D28D9]" />
              Register New Symbiote Case
            </h2>
            <span className="inline-flex items-center gap-1 px-3 py-1 text-[10px] font-mono uppercase bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40 clip-angular">
              <Lock size={11} /> OPAQUE CROCKFORD HASH
            </span>
          </div>
          <p className="text-xs text-[#9E9EAE] mt-1 font-data">
            All records are pseudonymised upon creation. Do not enter any real-world identity markers.
          </p>
        </div>

        {/* PII Alert Protocol Banner */}
        <div className="p-4 bg-[#6D28D9]/10 border border-[#6D28D9]/30 flex items-start gap-3 text-xs clip-angular">
          <ShieldCheck size={20} className="text-[#A855F7] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold uppercase tracking-wider text-white font-display">
              Strict Zero-PII Protocol Enforced
            </p>
            <p className="text-[#9E9EAE] text-[11px] leading-relaxed font-data">
              Never record student names, phone numbers, email addresses, roll numbers, or residential addresses. The identity-to-Case-ID mapping strictly resides in offline departmental custody.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-[#E11D48]/15 border border-[#E11D48]/40 text-xs text-red-200 flex items-center gap-3 clip-angular">
            <AlertCircle size={18} className="text-[#E11D48]" />
            <span className="font-mono">{error}</span>
          </div>
        )}

        {/* Registration Form Card */}
        <form onSubmit={handleSubmit} className="card-3d p-6 space-y-6 border border-white/10 clip-angular">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Category Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#9E9EAE] font-display">
                Crisis Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#6D28D9] transition-all clip-corner-tr font-data"
              >
                <option value="Mental Health Support">Mental Health Support</option>
                <option value="Substance Triage">Substance Triage</option>
                <option value="Disaster Emergency">Disaster Emergency</option>
                <option value="Family Intervention">Family Intervention</option>
                <option value="Academic Distress">Academic Distress</option>
                <option value="Financial Emergency">Financial Emergency</option>
                <option value="Other Crisis">Other Crisis</option>
              </select>
            </div>

            {/* Severity Level */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#9E9EAE] font-display">
                Severity Level *
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#6D28D9] transition-all font-mono clip-corner-tr"
              >
                <option value="Low">Low - Standard Follow-up</option>
                <option value="Medium">Medium - Active Observation</option>
                <option value="High">High - Immediate Intervention</option>
                <option value="Critical">Critical - Emergency Response</option>
              </select>
            </div>
          </div>

          {/* Assigned Coordinator Profile */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-[#9E9EAE] font-display">
              Assigned Coordinator *
            </label>
            <select
              value={coordinatorId}
              onChange={(e) => setCoordinatorId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#6D28D9] transition-all font-mono clip-corner-tr"
            >
              {coordinators.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.displayLabel}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-[#5A5A6E] font-data">
              Coordinators are designated by operational identifiers only.
            </p>
          </div>

          {/* Intake Assessment Notes */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-[#9E9EAE] flex items-center justify-between font-display">
              <span>Initial Intake Assessment (Optional)</span>
              <span className="text-[10px] text-[#5A5A6E] font-mono">Strictly Anonymized</span>
            </label>
            <textarea
              rows={4}
              value={initialNotes}
              onChange={(e) => handleNotesChange(e.target.value)}
              placeholder="Record initial clinical observations, triage urgency, and general situation without personal names or contact identifiers..."
              className={`w-full px-3.5 py-2.5 bg-white/[0.04] border text-xs text-white placeholder-[#5A5A6E] focus:outline-none transition-all leading-relaxed clip-corner-tr font-data ${
                piiWarnings.length > 0
                  ? 'border-[#E11D48] focus:border-[#E11D48]'
                  : 'border-white/10 focus:border-[#6D28D9]'
              }`}
            />

            {piiWarnings.map((warning, i) => (
              <p key={i} className="text-xs text-[#E11D48] flex items-center gap-1.5 font-medium font-mono">
                <AlertCircle size={14} /> {warning}
              </p>
            ))}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <Link
              href="/cases"
              className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#9E9EAE] hover:text-white transition-all clip-corner-tr"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading || piiWarnings.length > 0}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-[#6D28D9] to-[#10B981] text-white hover:brightness-110 transition-all shadow-[0_0_20px_rgba(109,40,217,0.4)] disabled:opacity-50 cursor-pointer clip-angular"
            >
              <CheckCircle2 size={16} />
              {loading ? 'Bonding Record...' : 'Commit Case to Symbiote'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
