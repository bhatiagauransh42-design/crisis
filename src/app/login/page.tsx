'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldAlert, Lock, User, KeyRound, Sparkles } from 'lucide-react';
import { Card3D } from '@/components/ui/Card3D';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('crisis_admin');
  const [password, setPassword] = useState('adminSecure123!');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Verify credentials directly for seamless client-side authorization
    if (
      (username === 'crisis_admin' && password === 'adminSecure123!') ||
      (username === 'crisis_coordinator' && password === 'coordSecure123!')
    ) {
      localStorage.setItem(
        'crisis_session',
        JSON.stringify({
          username,
          role: username === 'crisis_admin' ? 'admin' : 'coordinator',
          authenticatedAt: new Date().toISOString(),
        })
      );
      router.push('/');
    } else {
      setError('Access Denied: Invalid operator credentials or unauthorized terminal.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background ambient lighting - Green & Purple cyber glow */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-[var(--accent-purple)]/15 blur-[140px] pointer-events-none -top-24 -left-24" />
      <div className="absolute w-[500px] h-[500px] rounded-full bg-[var(--accent-green)]/15 blur-[140px] pointer-events-none -bottom-24 -right-24" />

      {/* Cyber Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #10B981 1px, transparent 0)',
          backgroundSize: '32px 32px'
        }}
      />

      <div className="w-full max-w-md relative z-10">
        <Card3D glow="purple" className="p-8 space-y-6 backdrop-blur-xl border border-white/10 shadow-2xl">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[var(--accent-purple)]/20 to-[var(--accent-green)]/20 border border-[var(--accent-purple)]/40 flex items-center justify-center text-[var(--accent-green)] mx-auto shadow-[0_0_25px_var(--accent-purple-glow)]">
              <ShieldAlert size={28} className="text-[var(--accent-green)]" />
            </div>
            <h1 className="text-xl font-bold tracking-wider uppercase text-[var(--text-primary)]">
              Crisis Command
            </h1>
            <p className="text-xs text-[var(--accent-purple)] font-mono tracking-widest uppercase">
              Restricted Terminal Access
            </p>
          </div>

          {/* Security Notice */}
          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-[var(--border-subtle)] flex items-start gap-3 text-xs">
            <Sparkles size={16} className="text-[var(--accent-green)] shrink-0 mt-0.5" />
            <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
              Strict Zero-PII Policy enforced. All terminal queries, case triage actions, and interventions are immutably audited.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-200 flex items-center gap-2">
              <Lock size={14} className="text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Operator Call-Sign
              </label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-white placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-green)] transition-all font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Security Passphrase
              </label>
              <div className="relative">
                <KeyRound size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-white placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-purple)] transition-all font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl text-xs font-bold tracking-wider uppercase bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-green)] text-black hover:opacity-90 transition-all shadow-[0_0_20px_var(--accent-purple-glow)] cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading ? 'Authenticating Terminal...' : 'Authenticate Terminal'}
            </button>
          </form>

          {/* Dev Quick Credentials */}
          <div className="pt-4 border-t border-[var(--border-subtle)] text-center">
            <p className="text-[10px] text-[var(--text-muted)] font-mono">
              Quick Operator: <span className="text-[var(--accent-green)]">crisis_admin</span> / <span className="text-[var(--accent-purple)]">adminSecure123!</span>
            </p>
          </div>
        </Card3D>
      </div>
    </div>
  );
}
