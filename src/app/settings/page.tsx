'use client';

import React from 'react';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { ShieldCheck, Key, Terminal, Sparkles, Cpu, Box, Volume2 } from 'lucide-react';
import { Card3D } from '@/components/ui/Card3D';
import { AudioController } from '@/components/venom/AudioController';
import { VenomLogo } from '@/components/venom/VenomLogo';

export default function SettingsPage() {
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#050507]">
      <Sidebar />

      <main className="flex-1 p-4 sm:p-6 md:p-8 space-y-6 overflow-y-auto max-w-4xl mx-auto w-full">
        <div className="border-b border-white/10 pb-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-wider uppercase text-white font-display flex items-center gap-2">
              <VenomLogo size={28} />
              Symbiote Terminal Config
            </h2>
            <p className="text-xs text-[#9E9EAE] mt-1 font-data">
              System architecture, 3D model synchronization, audio parameters, and compliance telemetry.
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-black/60 border border-white/10 clip-angular">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-ping" />
            <span className="text-[11px] font-mono text-white/90">VENOM CORE v3.0</span>
          </div>
        </div>

        {/* 3D Model Configuration & Sync */}
        <Card3D glow="purple" className="p-6 space-y-4 border border-[#6D28D9]/40 clip-angular">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2 font-display">
              <Box size={16} className="text-[#A855F7]" />
              3D Venom Model & GLB Assets
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-[#6D28D9]/20 text-[#A855F7] border border-[#6D28D9]/40 clip-angular">
              DRACO + GLTF LOADER
            </span>
          </div>

          <p className="text-xs text-[#9E9EAE] leading-relaxed font-data">
            The 3D hero uses Three.js with hardware-accelerated Draco decompression. It automatically inspects <code className="text-white font-mono bg-white/10 px-1.5 py-0.5">/public/models/venom.glb</code>. 
            If your custom MakerWorld Venom model (<a href="https://makerworld.com/en/models/636344-decor-venom-marvel-comics#profileId-561703" target="_blank" rel="noreferrer" className="text-[#10B981] underline">MakerWorld #636344 Decor Venom</a>) is converted to GLB and placed there, it will seamlessly mount. Otherwise, our built-in high-gloss procedural symbiote sculpture is rendered with real-time mouse tracking and rim lighting.
          </p>

          <div className="p-4 bg-white/[0.02] border border-white/10 flex items-center justify-between clip-corner-tr">
            <div>
              <p className="text-xs font-bold text-white font-display">Target Asset Path</p>
              <p className="text-[11px] text-[#5A5A6E] font-mono mt-0.5">
                public/models/venom.glb (GLTF / Binary GLB)
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-2.5 py-1 bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/30 clip-angular">
                READY FOR FILE
              </span>
            </div>
          </div>
        </Card3D>

        {/* Audio Resonator Section */}
        <Card3D glow="white" className="p-6 space-y-4 border border-white/10 clip-angular">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2 font-display">
              <Volume2 size={16} className="text-white" />
              Sub-Bass Symbiote Resonator
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-white/10 text-white border border-white/20 clip-angular">
              WEB AUDIO API
            </span>
          </div>

          <p className="text-xs text-[#9E9EAE] leading-relaxed font-data">
            Ambient sound is off by default to maintain quiet operations. Enable the audio resonator to generate a subtle 55Hz sub-bass symbiote tone. Preferences are persisted in local storage.
          </p>

          <div className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/10 clip-corner-tr">
            <div>
              <p className="text-xs font-bold text-white font-display">Audio Resonator State</p>
              <p className="text-[11px] text-[#5A5A6E] font-mono mt-0.5">
                Persistent local toggle
              </p>
            </div>
            <AudioController />
          </div>
        </Card3D>

        {/* Security & Confidentiality Audit Status */}
        <Card3D glow="green" className="p-6 space-y-4 border border-[#10B981]/40 clip-angular">
          <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2 font-display">
            <Cpu size={16} className="text-[#10B981]" />
            Security & Compliance Telemetry
          </h3>

          <div className="space-y-3">
            <div className="p-4 bg-white/[0.02] border border-white/10 flex items-start gap-3 clip-corner-tr">
              <ShieldCheck size={18} className="text-[#10B981] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-white font-display">Strict Zero-PII Ingestion Shield</p>
                <p className="text-[11px] text-[#9E9EAE] mt-0.5 font-data">
                  Telemetry filters intercept phone numbers, student roll numbers, and contact addresses before database commit.
                </p>
              </div>
            </div>

            <div className="p-4 bg-white/[0.02] border border-white/10 flex items-start gap-3 clip-corner-tr">
              <Key size={18} className="text-[#A855F7] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-white font-display">Crockford Base32 Opaque Encoders</p>
                <p className="text-[11px] text-[#9E9EAE] mt-0.5 font-data">
                  Case identifiers (<code className="text-[#10B981] font-mono">CRS-XXXXXX</code>) generate non-sequential hashes that foil brute-force enumeration.
                </p>
              </div>
            </div>

            <div className="p-4 bg-white/[0.02] border border-white/10 flex items-start gap-3 clip-corner-tr">
              <Terminal size={18} className="text-[#10B981] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-white font-display">Append-Only Clinical Audit Engine</p>
                <p className="text-[11px] text-[#9E9EAE] mt-0.5 font-data">
                  All case notes, risk reassessments, and protocol escalations are permanently stamped in chronologically sealed, immutable blocks.
                </p>
              </div>
            </div>
          </div>
        </Card3D>
      </main>
    </div>
  );
}
