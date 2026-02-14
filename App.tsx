
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { PointerLockControls } from '@react-three/drei';
import { WorldGrid } from './components/Grid';
import { Atmosphere } from './components/Atmosphere';
import { PlayerController } from './components/PlayerController';
import { Hands } from './components/Hands';
import { PersonSphere } from './components/PersonSphere';
import { DIDProfile, SpherePerson, Pin } from './types';
import { generateRandomPeople, generateSpaceContent } from './services/gemini';
import { 
  User, Activity, Shield, Download, MapPin, Zap, Plus, Copy, 
  AlertTriangle, Check, Loader2, Save, Link as LinkIcon, 
  Globe, Flame, Ghost, EyeOff, ShieldAlert, Trash2, Clock 
} from 'lucide-react';

const INITIAL_DIDS: DIDProfile[] = [
  { id: 'did:key:z1', alias: 'Primary Proxy', usageCount: 10, glowIntensity: 0.8, color: '#00ffcc' },
  { id: 'did:key:z2', alias: 'Shadow Alias', usageCount: 2, glowIntensity: 0.2, color: '#ff00ff', isShadow: true },
];

const App: React.FC = () => {
  const [dids, setDids] = useState<DIDProfile[]>(INITIAL_DIDS);
  const [activeDidId, setActiveDidId] = useState<string>(INITIAL_DIDS[0].id);
  const [people, setPeople] = useState<SpherePerson[]>([]);
  const [bandwidth, setBandwidth] = useState(100);
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [expandedPersonId, setExpandedPersonId] = useState<string | null>(null);
  const [glitchIntensity, setGlitchIntensity] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isPointerLocked, setIsPointerLocked] = useState(false);

  // New DID Generation State
  const [showGenerator, setShowGenerator] = useState(false);
  const [newDIDInfo, setNewDIDInfo] = useState<{ id: string, mnemonic: string, alias: string, color: string, isShadow: boolean, duration: number } | null>(null);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isBackedUp, setIsBackedUp] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);

  // Expiration cleanup
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setDids(prev => {
        const filtered = prev.filter(did => !did.expiresAt || did.expiresAt > now);
        // If active DID expires, fall back to first available
        if (filtered.length > 0 && !filtered.find(d => d.id === activeDidId)) {
          setActiveDidId(filtered[0].id);
        }
        return filtered;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeDidId]);

  useEffect(() => {
    const init = async () => {
      const initialPeople = await generateRandomPeople(8);
      setPeople(initialPeople);
    };
    init();
  }, []);

  const activeDid = useMemo(() => dids.find(d => d.id === activeDidId) || null, [dids, activeDidId]);

  const handleUnfold = useCallback(async (id: string) => {
    if (!id) {
      setExpandedPersonId(null);
      return;
    }
    
    setExpandedPersonId(id);
    const person = people.find(p => p.id === id);
    if (person && person.bio === "Initializing...") {
      setBandwidth(prev => Math.max(0, prev - 5));
      const content = await generateSpaceContent(person.name);
      setPeople(prev => prev.map(p => 
        p.id === id 
          ? { ...p, bio: content.bio, publicPins: content.pins as Pin[] } 
          : p
      ));
    }
  }, [people]);

  const handleExport = (e: React.MouseEvent, didId: string) => {
    e.stopPropagation();
    const targetAlias = prompt("Export identity metadata to alias:");
    if (targetAlias) {
      setDids(prev => prev.map(d => 
        d.id === didId ? { ...d, alias: targetAlias, usageCount: d.usageCount + 1, glowIntensity: Math.min(1, d.glowIntensity + 0.1) } : d
      ));
    }
  };

  const handlePointerLock = () => {
    if (!showGenerator) {
      document.body.requestPointerLock();
      setIsPointerLocked(true);
    }
  };

  const initiateNewDID = (isShadowMode: boolean = false) => {
    const words = ["nebulous", "cipher", "void", "binary", "echo", "flux", "grid", "shatter", "pulse", "node", "sphere", "gravity"];
    const mnemonic = Array.from({ length: 12 }, () => words[Math.floor(Math.random() * words.length)]).join(" ");
    const id = `did:key:z${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`;
    const randomColor = isShadowMode ? `hsl(${280 + Math.random() * 40}, 100%, 70%)` : `hsl(${Math.random() * 360}, 100%, 70%)`;
    
    setNewDIDInfo({ 
      id, 
      mnemonic, 
      alias: isShadowMode ? `Shadow_${Math.floor(Math.random() * 999)}` : `Ghost_${Math.floor(Math.random() * 999)}`, 
      color: randomColor,
      isShadow: isShadowMode,
      duration: 5 // Default 5 minutes for shadows
    });
    setShowGenerator(true);
    setIsBackedUp(false);
    document.exitPointerLock();
    setIsPointerLocked(false);
  };

  const handleCopyMnemonic = () => {
    if (newDIDInfo) {
      navigator.clipboard.writeText(newDIDInfo.mnemonic);
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    }
  };

  const handleBackup = () => {
    setIsBackingUp(true);
    setTimeout(() => {
      setIsBackingUp(false);
      setIsBackedUp(true);
      setBandwidth(prev => Math.max(0, prev - 2));
    }, 1500);
  };

  const finalizeDID = () => {
    if (newDIDInfo) {
      const newEntry: DIDProfile = {
        id: newDIDInfo.id,
        alias: newDIDInfo.alias,
        usageCount: 1,
        glowIntensity: 0.1,
        color: newDIDInfo.color,
        isShadow: newDIDInfo.isShadow,
        expiresAt: newDIDInfo.isShadow ? Date.now() + (newDIDInfo.duration * 60 * 1000) : undefined
      };
      setDids(prev => [...prev, newEntry]);
      setActiveDidId(newEntry.id);
      setShowGenerator(false);
      setNewDIDInfo(null);
    }
  };

  const handleSwitchIdentity = (id: string) => {
    setActiveDidId(id);
    setBandwidth(prev => Math.max(0, prev - 1)); // Switching cost
  };

  const handleBurn = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm("Burn this identity? All associated local metadata will be purged.")) {
      setDids(prev => prev.filter(d => d.id !== id));
      if (activeDidId === id) {
        const remaining = dids.filter(d => d.id !== id);
        if (remaining.length > 0) setActiveDidId(remaining[0].id);
      }
      setBandwidth(prev => Math.max(0, prev - 3)); // Burning overhead
    }
  };

  return (
    <div className="relative w-full h-full bg-black select-none overflow-hidden font-['Inter']">
      {/* 3D SCENE */}
      <Canvas 
        camera={{ position: [0, 1.6, 5], fov: 75 }} 
        shadows
        onPointerDown={(e) => {
          if (!isPointerLocked && !showGenerator) handlePointerLock();
        }}
      >
        <Atmosphere glitchIntensity={glitchIntensity} />
        <WorldGrid />
        
        {people.map(person => (
          <PersonSphere 
            key={person.id}
            person={person}
            isExpanded={expandedPersonId === person.id}
            onSelect={setSelectedPersonId}
            onUnfold={handleUnfold}
            isHovered={hoveredId === person.id}
          />
        ))}

        <PlayerController onSpeedChange={(s) => setGlitchIntensity(s > 15 ? (s - 15) / 10 : 0)} />
        <Hands dids={dids} activeDid={activeDid} isSelecting={!!selectedPersonId} />
        <PointerLockControls />
      </Canvas>

      {/* 2D HUD OVERLAY */}
      <div className="absolute inset-0 pointer-events-none p-8 flex flex-col justify-between">
        
        {/* TOP HUD */}
        <div className="flex justify-between items-start pointer-events-auto">
          <div className="bg-black/60 border border-white/10 p-4 rounded-xl backdrop-blur-md min-w-[320px]">
            <h1 className="text-xl font-black tracking-tighter text-white uppercase italic">NETSPHERE</h1>
            <div className="flex flex-col gap-1 mt-2">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1 text-[10px] text-gray-400">
                  <MapPin size={12} className="text-teal-400" />
                  <span>GRID_SEC_01</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-gray-400">
                  <Activity size={12} className="text-teal-400" />
                  <span>SYNC_OK</span>
                </div>
                {activeDid?.isShadow && (
                  <div className="flex items-center gap-1 text-[10px] text-purple-400 animate-pulse">
                    <Ghost size={12} />
                    <span>SHADOW_ENABLED</span>
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-1 mt-1 p-2 bg-white/5 rounded border border-white/5">
                <div className="flex items-center gap-2">
                  <Globe size={10} className="text-teal-400" />
                  <span className="text-[10px] font-mono text-teal-400 uppercase tracking-tighter truncate w-full">
                    Proxy: {activeDid?.id}
                  </span>
                </div>
                {activeDid?.isShadow && (
                  <div className="flex items-center justify-between text-[10px] font-mono mt-1 text-purple-300">
                    <div className="flex items-center gap-1">
                      <EyeOff size={10} />
                      <span>Tracked: 0%</span>
                    </div>
                    <span>Privacy: ULTRA</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-black/60 border border-white/10 p-4 rounded-xl backdrop-blur-md flex flex-col items-end min-w-[150px]">
            <div className="flex items-center gap-2 text-teal-400">
              <Zap size={16} fill="currentColor" />
              <span className="font-mono text-xl">{bandwidth}%</span>
            </div>
            <span className="text-[10px] text-gray-500 uppercase">Available Bandwidth</span>
            <div className="w-full h-1 bg-white/10 rounded-full mt-2 overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 ${bandwidth < 20 ? 'bg-red-500 animate-pulse' : 'bg-teal-500'}`} 
                style={{ width: `${bandwidth}%` }}
              />
            </div>
          </div>
        </div>

        {/* BOTTOM HUD / DID MANAGER */}
        <div className="flex justify-between items-end pointer-events-auto">
          <div className="w-80 bg-black/80 border border-white/10 p-6 rounded-2xl backdrop-blur-2xl transition-all shadow-[0_0_30px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400 flex items-center gap-2">
                <Shield size={14} /> Identity Ledger
              </h2>
              <div className="flex gap-2">
                <button 
                  onClick={() => initiateNewDID(true)}
                  className="text-[10px] text-purple-500 hover:text-purple-300 transition-colors flex items-center gap-1 group"
                  title="Generate Shadow DID"
                >
                  <Ghost size={12} />
                  +SHADOW
                </button>
                <button 
                  onClick={() => initiateNewDID(false)}
                  className="text-[10px] text-teal-500 hover:text-teal-300 transition-colors flex items-center gap-1 group"
                >
                  <Plus size={12} />
                  NEW+
                </button>
              </div>
            </div>
            <div className="space-y-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
              {dids.map(did => (
                <div 
                  key={did.id} 
                  className="group relative"
                  onClick={() => handleSwitchIdentity(did.id)}
                >
                  <div 
                    className={`flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer ${
                      did.id === activeDidId 
                        ? (did.isShadow ? 'bg-purple-500/10 border-purple-500/50' : 'bg-white/10 border-teal-500/50') 
                        : 'bg-white/5 border-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className="overflow-hidden flex-1">
                      <div className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${did.isShadow ? 'animate-pulse' : ''}`} style={{ backgroundColor: did.color }} />
                        <p className={`text-sm font-medium transition-colors ${did.id === activeDidId ? (did.isShadow ? 'text-purple-400' : 'text-teal-400') : 'text-white'}`}>
                          {did.alias}
                        </p>
                        {did.isShadow && <span className="text-[8px] border border-purple-500/30 text-purple-400 px-1 rounded">DISPOSABLE</span>}
                      </div>
                      <p className="text-[10px] font-mono text-gray-500 truncate w-40">{did.id}</p>
                      {did.expiresAt && (
                        <div className="flex items-center gap-1 text-[8px] text-purple-500 mt-1 uppercase font-bold">
                          <Clock size={8} /> 
                          {Math.max(0, Math.floor((did.expiresAt - Date.now()) / 1000))}s until decay
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {did.id === activeDidId ? (
                        <div className={`text-[8px] px-1.5 py-0.5 rounded font-bold ${did.isShadow ? 'bg-purple-500/20 text-purple-400' : 'bg-teal-500/20 text-teal-400'}`}>
                          LIVE
                        </div>
                      ) : (
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                          <button 
                            onClick={(e) => handleExport(e, did.id)}
                            className="p-1.5 hover:bg-white/10 rounded-md text-gray-400 hover:text-white"
                          >
                            <Download size={12} />
                          </button>
                          {did.isShadow && (
                            <button 
                              onClick={(e) => handleBurn(e, did.id)}
                              className="p-1.5 hover:bg-red-500/20 rounded-md text-red-500"
                              title="Burn Alias"
                            >
                              <Flame size={12} />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-end gap-4 text-right">
            {!isPointerLocked && !showGenerator && (
              <div className="bg-teal-500/20 border border-teal-500/50 px-4 py-2 rounded-lg backdrop-blur-md animate-pulse">
                <p className="text-[10px] text-teal-400 uppercase tracking-widest font-bold">CLICK SCREEN TO LINK</p>
              </div>
            )}
            <div className="text-[10px] text-gray-600 leading-tight uppercase font-mono tracking-wider">
              WASD - MOBILITY<br />
              MOUSE - OBSERVATION<br />
              DOUBLE CLICK - UNFOLD<br />
              SHADOW MASK: {activeDid?.isShadow ? 'ACTIVE' : 'OFF'}
            </div>
          </div>
        </div>

        {/* RETICLE */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className={`w-1 h-1 rounded-full transition-colors ${activeDid?.isShadow ? 'bg-purple-500' : 'bg-white/50'}`} />
          <div className={`absolute w-8 h-8 border-[0.5px] rounded-full transition-colors ${activeDid?.isShadow ? 'border-purple-500/30' : 'border-white/10'}`} />
        </div>
      </div>

      {/* DID GENERATOR MODAL */}
      {showGenerator && newDIDInfo && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="w-[500px] bg-zinc-900 border border-white/10 rounded-3xl p-8 shadow-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className={`p-3 rounded-2xl ${newDIDInfo.isShadow ? 'bg-purple-500/20' : 'bg-teal-500/20'}`}>
                {newDIDInfo.isShadow ? <Ghost className="text-purple-400" size={24} /> : <Shield className="text-teal-400" size={24} />}
              </div>
              <div>
                <h3 className="text-xl font-bold text-white uppercase tracking-tighter">
                  {newDIDInfo.isShadow ? 'Ephemeral Mask' : 'Identity Genesis'}
                </h3>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest">Protocol: W3C Decentralized Identifier</p>
              </div>
            </div>

            <div className="space-y-6">
              {newDIDInfo.isShadow && (
                <div className="p-4 bg-purple-500/5 border border-purple-500/10 rounded-xl flex items-start gap-3">
                  <ShieldAlert className="text-purple-400 shrink-0" size={18} />
                  <div>
                    <p className="text-xs text-purple-200 font-bold uppercase tracking-tight">Shadow Mask Policy</p>
                    <p className="text-[10px] text-purple-300/70 mt-1">This DID will auto-purge from the local ledger after the set duration. No trace will remain in your primary profile.</p>
                  </div>
                </div>
              )}

              {/* DID DISPLAY */}
              <div>
                <label className="text-[10px] text-gray-500 uppercase font-bold mb-2 block">Assigned DID String</label>
                <div className={`p-3 bg-black/40 border border-white/5 rounded-xl font-mono text-[10px] break-all select-all ${newDIDInfo.isShadow ? 'text-purple-400/80' : 'text-teal-400/80'}`}>
                  {newDIDInfo.id}
                </div>
              </div>

              {/* MNEMONIC DISPLAY */}
              <div className="relative">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[10px] text-red-500 uppercase font-bold flex items-center gap-1">
                    <AlertTriangle size={12} /> Recovery Mnemonic
                  </label>
                  <button 
                    onClick={handleCopyMnemonic}
                    className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-white transition-colors"
                  >
                    {copyFeedback ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
                    {copyFeedback ? 'COPIED' : 'COPY'}
                  </button>
                </div>
                <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-xl grid grid-cols-3 gap-2">
                  {newDIDInfo.mnemonic.split(" ").map((word, i) => (
                    <div key={i} className="flex gap-2 text-xs">
                      <span className="text-red-500/30 font-mono w-4">{i + 1}</span>
                      <span className="text-white/80 font-medium">{word}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* ALIAS & DURATION */}
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-[10px] text-gray-500 uppercase font-bold mb-2 block">Alias</label>
                  <input 
                    type="text" 
                    value={newDIDInfo.alias}
                    onChange={(e) => setNewDIDInfo({ ...newDIDInfo, alias: e.target.value })}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-purple-500 outline-none transition-colors"
                    placeholder="Enter alias..."
                  />
                </div>
                {newDIDInfo.isShadow && (
                  <div className="w-24">
                    <label className="text-[10px] text-gray-500 uppercase font-bold mb-2 block">TTL (MIN)</label>
                    <input 
                      type="number" 
                      min="1"
                      max="60"
                      value={newDIDInfo.duration}
                      onChange={(e) => setNewDIDInfo({ ...newDIDInfo, duration: parseInt(e.target.value) || 1 })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-purple-500 outline-none transition-colors"
                    />
                  </div>
                )}
              </div>

              {/* ACTION FOOTER */}
              <div className="flex gap-4 pt-4 border-t border-white/5">
                <button 
                  onClick={handleBackup}
                  disabled={isBackingUp || isBackedUp}
                  className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${
                    isBackedUp 
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30 cursor-default'
                      : 'bg-white/5 hover:bg-white/10 text-white border border-white/10 active:scale-95'
                  }`}
                >
                  {isBackingUp ? <Loader2 size={16} className="animate-spin" /> : (isBackedUp ? <Check size={16} /> : <Save size={16} />)}
                  {isBackingUp ? 'PINNING...' : (isBackedUp ? 'IPFS READY' : 'BACKUP TO IPFS')}
                </button>
                <button 
                  onClick={finalizeDID}
                  className={`flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-widest active:scale-95 transition-all shadow-lg shadow-teal-500/20 ${
                    newDIDInfo.isShadow ? 'bg-purple-600 hover:bg-purple-500 text-white' : 'bg-teal-500 hover:bg-teal-400 text-black'
                  }`}
                >
                  Confirm Entry
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.1); }
      `}</style>
    </div>
  );
};

export default App;
