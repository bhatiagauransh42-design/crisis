'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldAlert, Lock, User, KeyRound, AlertTriangle } from 'lucide-react';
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
      {/* Background ambient lighting */}
      <div className="absolute w-96 h-96 rounded-full bg-[var(--accent-red)]/10 blur-[120px] pointer-events-none -top-20 -left-20" />
      <div className="absolute w-96 h-96 rounded-full bg-[var(--accent-yellow)]/5 blur-[120px] pointer-events-none -bottom-20 -right-20" />

      <div className="w-full max-w-md relative z-10">
        <Card3D glow="red" className="p-8 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-[var(--accent-red)]/20 border border-[var(--accent-red)] flex items-center justify-center text-[var(--accent-red)] mx-auto shadow-[0_0_20px_var(--accent-red-glow)]">
              <ShieldAlert size={24} />
            </div>
            <h1 className="text-lg font-bold tracking-wider uppercase text-[var(--text-primary)]">
              Crisis Department
            </h1>
            <p className="text-xs text-[var(--text-muted)] font-mono tracking-widest">
              RESTRICTED AUTHORIZED ACCESS ONLY
            </p>
          </div>

          {/* Security Notice */}
          <div className="p-3 rounded-xl bg-white/[0.03] border border-[var(--border-subtle)] flex items-start gap-2.5 text-xs">
            <AlertTriangle size={15} className="text-[var(--accent-yellow)] shrink-0 mt-0.5" />
            <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
              This terminal is strictly audited. All access attempts, case queries, and modification timestamps are immutably logged.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[var(--accent-red)]/15 border border-[var(--accent-red)]/40 text-xs text-white flex items-center gap-2">
              <Lock size={14} className="text-[var(--accent-red)] shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Operator Username
              </label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-white placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-red)] transition-all font-mono"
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
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.04] border border-[var(--border-subtle)] text-xs text-white placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-red)] transition-all font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl text-xs font-semibold bg-[var(--accent-red)] text-white hover:bg-[#b9151b] transition-all shadow-[0_0_16px_var(--accent-red-glow)] cursor-pointer disabled:opacity-50 mt-2"
            >
              {loading ? 'Authenticating Terminal...' : 'Authenticate & Enter Command Center'}
            </button>
          </form>

          {/* Dev Quick Credentials */}
          <div className="pt-4 border-t border-[var(--border-subtle)] text-center">
            <p className="text-[10px] text-[var(--text-muted)] font-mono">
              Demo Credentials: <span className="text-[var(--accent-yellow)]">crisis_admin</span> / <span className="text-[var(--accent-yellow)]">adminSecure123!</span>
            </p>
          </div>
        </Card3D>
      </div>
    </div>
  );
}

