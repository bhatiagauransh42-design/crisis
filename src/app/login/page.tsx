'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, User, KeyRound, Sparkles, Skull } from 'lucide-react';
import { Card3D } from '@/components/ui/Card3D';
import { VenomLogo } from '@/components/venom/VenomLogo';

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
    <div className="min-h-screen bg-[#050507] flex items-center justify-center p-4 relative overflow-hidden select-none">
      {/* Background ambient lighting - Venom Purple & Toxic Glow */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-[#6D28D9]/20 blur-[150px] pointer-events-none -top-24 -left-24" />
      <div className="absolute w-[500px] h-[500px] rounded-full bg-[#10B981]/15 blur-[150px] pointer-events-none -bottom-24 -right-24" />

      <div className="w-full max-w-md relative z-10">
        <Card3D glow="purple" className="p-8 space-y-6 backdrop-blur-2xl border border-[#6D28D9]/40 clip-angular shadow-[0_0_40px_rgba(109,40,217,0.35)]">
          {/* Header */}
          <div className="text-center space-y-3">
            <VenomLogo size={64} className="mx-auto" />
            <h1 className="text-2xl font-black tracking-wider uppercase text-white font-display">
              VENOM // COMMAND
            </h1>
            <p className="text-xs text-[#A855F7] font-mono tracking-widest uppercase">
              Restricted Symbiote Terminal
            </p>
          </div>

          {/* Security Notice */}
          <div className="p-3.5 bg-white/[0.02] border border-white/10 flex items-start gap-3 text-xs clip-corner-tr">
            <Sparkles size={16} className="text-[#10B981] shrink-0 mt-0.5" />
            <p className="text-[11px] text-[#9E9EAE] leading-relaxed font-data">
              Strict Zero-PII Policy enforced. All terminal queries, case triage actions, and interventions are immutably audited.
            </p>
          </div>

          {error && (
            <div className="p-3.5 bg-[#E11D48]/15 border border-[#E11D48]/40 text-xs text-red-200 flex items-center gap-2 clip-angular">
              <Lock size={14} className="text-[#E11D48] shrink-0" />
              <span className="font-mono">{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#9E9EAE] font-display">
                Operator Call-Sign
              </label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A5A6E]" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white/[0.04] border border-white/10 text-xs text-white placeholder-[#5A5A6E] focus:outline-none focus:border-[#10B981] transition-all font-mono clip-corner-tr"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#9E9EAE] font-display">
                Security Passphrase
              </label>
              <div className="relative">
                <KeyRound size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5A5A6E]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white/[0.04] border border-white/10 text-xs text-white placeholder-[#5A5A6E] focus:outline-none focus:border-[#6D28D9] transition-all font-mono clip-corner-tr"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 text-xs font-black tracking-widest uppercase bg-gradient-to-r from-[#6D28D9] via-[#3B1D6E] to-[#10B981] text-white hover:brightness-125 transition-all shadow-[0_0_25px_rgba(109,40,217,0.5)] cursor-pointer disabled:opacity-50 mt-2 clip-angular font-display"
            >
              {loading ? 'Bonding Operator...' : 'Authenticate & Bond Terminal'}
            </button>
          </form>

          {/* Dev Quick Credentials */}
          <div className="pt-4 border-t border-white/10 text-center">
            <p className="text-[10px] text-[#5A5A6E] font-mono">
              Quick Operator: <span className="text-[#10B981]">crisis_admin</span> / <span className="text-[#A855F7]">adminSecure123!</span>
            </p>
          </div>
        </Card3D>
      </div>
    </div>
  );
}
