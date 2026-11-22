'use client';

import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export function AudioController() {
  const [enabled, setEnabled] = useState(false);
  const [audioCtx, setAudioCtx] = useState<AudioContext | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('venom_audio_enabled');
    if (saved === 'true') {
      setEnabled(true);
    }
  }, []);

  const toggleAudio = () => {
    if (!enabled) {
      try {
        const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        
        // Ambient Symbiote Resonator (Low sub-bass drone)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(55, ctx.currentTime); // 55Hz deep tone
        gain.gain.setValueAtTime(0.015, ctx.currentTime); // Very subtle
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();

        setAudioCtx(ctx);
        setEnabled(true);
        localStorage.setItem('venom_audio_enabled', 'true');
      } catch (err) {
        console.warn('Audio Context initialization prevented:', err);
      }
    } else {
      if (audioCtx) {
        audioCtx.close();
        setAudioCtx(null);
      }
      setEnabled(false);
      localStorage.setItem('venom_audio_enabled', 'false');
    }
  };

  return (
    <button
      onClick={toggleAudio}
      title={enabled ? 'Mute Symbiote Audio' : 'Enable Symbiote Audio'}
      className={`p-2 rounded border transition-all cursor-pointer flex items-center gap-1.5 text-xs font-mono ${
        enabled
          ? 'bg-[#6D28D9]/20 border-[#6D28D9] text-white shadow-[0_0_12px_rgba(109,40,217,0.4)]'
          : 'bg-white/[0.03] border-white/10 text-white/50 hover:text-white hover:border-white/20'
      }`}
    >
      {enabled ? <Volume2 size={14} className="text-[#10B981]" /> : <VolumeX size={14} />}
      <span className="text-[10px] uppercase tracking-wider">{enabled ? 'Audio On' : 'Audio Off'}</span>
    </button>
  );
}
