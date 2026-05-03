import React, { useRef, useEffect, useState, useCallback } from 'react';
import { MathDisplay } from './MathDisplay';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const L = 0.648; // scale length in metres

const STRINGS = [
  { note: 'E2', idx: 0, T: 71.0, mu: 0.006580, color: '#b87333', glow: '#c8843e', thickness: 4,   label: '6th' },
  { note: 'A2', idx: 1, T: 71.0, mu: 0.003050, color: '#c0c0c0', glow: '#e0e0e0', thickness: 3.2, label: '5th' },
  { note: 'D3', idx: 2, T: 71.0, mu: 0.001740, color: '#e8e8e8', glow: '#ffffff', thickness: 2.6, label: '4th' },
  { note: 'G3', idx: 3, T: 62.0, mu: 0.000870, color: '#ffd700', glow: '#ffe850', thickness: 2,   label: '3rd' },
  { note: 'B3', idx: 4, T: 53.0, mu: 0.000566, color: '#4fc3f7', glow: '#80d8ff', thickness: 1.4, label: '2nd' },
  { note: 'E4', idx: 5, T: 68.0, mu: 0.000401, color: '#ffffff', glow: '#ffffff', thickness: 1,   label: '1st' },
];

function computeOpenFreq(T: number, mu: number) {
  const v = Math.sqrt(T / mu);
  return v / (2 * L);
}

function frettedFreq(openF: number, fret: number) {
  return openF * Math.pow(2, fret / 12);
}

const FRET_COUNT = 12;
const FRET_MARKER_FRETS = [3, 5, 7, 9, 12];

// Logarithmic fret positions (equal temperament)
function getFretPositions(width: number) {
  const positions: number[] = [0]; // nut at 0
  for (let f = 1; f <= FRET_COUNT; f++) {
    positions.push(width * (1 - Math.pow(2, -f / 12)));
  }
  return positions;
}

const CHORDS: Record<string, { frets: number[]; type: string }> = {
  'E':   { frets: [0,2,2,1,0,0],    type: 'major' },
  'Em':  { frets: [0,2,2,0,0,0],    type: 'minor' },
  'A':   { frets: [-1,0,2,2,2,0],   type: 'major' },
  'Am':  { frets: [-1,0,2,2,1,0],   type: 'minor' },
  'D':   { frets: [-1,-1,0,2,3,2],  type: 'major' },
  'Dm':  { frets: [-1,-1,0,2,3,1],  type: 'minor' },
  'G':   { frets: [3,2,0,0,0,3],    type: 'major' },
  'C':   { frets: [-1,3,2,0,1,0],   type: 'major' },
  'F':   { frets: [1,3,3,2,1,1],    type: 'major' },
  'Bm':  { frets: [-1,2,4,4,3,2],   type: 'minor' },
  'E5':  { frets: [0,2,2,-1,-1,-1], type: 'power' },
  'A5':  { frets: [-1,0,2,2,-1,-1], type: 'power' },
  'D5':  { frets: [-1,-1,0,2,3,-1], type: 'power' },
  'G7':  { frets: [3,2,0,0,0,1],    type: 'seventh' },
  'D7':  { frets: [-1,-1,0,2,1,2],  type: 'seventh' },
  'A7':  { frets: [-1,0,2,0,2,0],   type: 'seventh' },
};

const CHORD_COLORS: Record<string, string> = {
  major: '#ffd700', minor: '#4fc3f7', power: '#ff4444', seventh: '#c77dff'
};

interface PluckState {
  stringIdx: number;
  startTime: number;
  amplitude: number;
  pluckX: number;
}

interface ReadoutData {
  note: string; label: string; fret: number;
  T: number; mu: number; v: number; f: number; Leff: number;
}

export const VirtualGuitar: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const plucksRef = useRef<PluckState[]>([]);
  const fretStateRef = useRef<number[]>([-1,-1,-1,-1,-1,-1]);
  const [fretState, setFretState] = useState<number[]>([-1,-1,-1,-1,-1,-1]);
  const [readout, setReadout] = useState<ReadoutData | null>(null);
  const [activeChord, setActiveChord] = useState<string | null>(null);
  const strumTimerRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  
  const audioCtxRef = useRef<AudioContext | null>(null);

  const initAudio = async (freq: number, sIdx: number) => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      await audioCtxRef.current.audioWorklet.addModule(new URL('../audio/karplus-strong-processor.js', import.meta.url));
    }
    const ctx = audioCtxRef.current!;
    if (ctx.state === 'suspended') await ctx.resume();
    
    const node = new AudioWorkletNode(ctx, 'karplus-strong-processor', {
      parameterData: {
        frequency: freq,
        decay: Math.min(0.999, 0.992 + (STRINGS[sIdx].T / STRINGS[sIdx].mu) * 5e-8),
        cutoff: Math.min(12000, 2000 + 4000 * Math.log10(STRINGS[sIdx].T / STRINGS[sIdx].mu))
      }
    });
    node.connect(ctx.destination);
    node.port.postMessage({ type: 'pluck', frequency: freq });
    setTimeout(() => node.disconnect(), 4000);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    const resize = () => {
      canvas.width = canvas.parentElement?.clientWidth || 900;
      canvas.height = 240;
    };
    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#3a1a0a');
      bg.addColorStop(0.5, '#2c1810');
      bg.addColorStop(1, '#1a0e08');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,0.03)';
      ctx.lineWidth = 1;
      for (let y = 10; y < H; y += 18) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      const nutX = 40, bridgeX = W - 20, usableW = bridgeX - nutX;
      const scaledFrets = getFretPositions(usableW).map(p => nutX + p);
      ctx.fillStyle = '#e8d5a3'; ctx.fillRect(nutX - 6, 20, 6, H - 40);
      const bridgeGrad = ctx.createLinearGradient(bridgeX, 0, bridgeX + 12, 0);
      bridgeGrad.addColorStop(0, '#8b6914'); bridgeGrad.addColorStop(1, '#5a4510');
      ctx.fillStyle = bridgeGrad; ctx.fillRect(bridgeX, 20, 10, H - 40);
      for (let f = 1; f < scaledFrets.length; f++) {
        const x = scaledFrets[f];
        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = f === 12 ? 2.5 : 1.5;
        ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, H - 20); ctx.stroke();
      }
      for (const mf of FRET_MARKER_FRETS) {
        if (mf >= scaledFrets.length) continue;
        const cx = (scaledFrets[mf - 1] + scaledFrets[mf]) / 2;
        ctx.beginPath(); ctx.arc(cx, H/2, mf === 12 ? 5 : 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill();
      }
      const now = performance.now() / 1000;
      const strY = (i: number) => 38 + i * ((H - 76) / 5);
      for (const s of STRINGS) {
        const sy = strY(s.idx);
        const pluck = plucksRef.current.find(p => p.stringIdx === s.idx);
        const elapsed = pluck ? now - pluck.startTime : 0;
        const decay = pluck ? Math.exp(-elapsed * 2.5) : 0;
        const vibrating = decay > 0.01;
        ctx.beginPath();
        ctx.lineWidth = s.thickness;
        ctx.strokeStyle = vibrating ? s.glow : s.color;
        ctx.moveTo(nutX, sy);
        if (vibrating && pluck) {
          const freq = computeOpenFreq(s.T, s.mu) * Math.pow(2, Math.max(0, fretStateRef.current[s.idx]) / 12);
          const amp = pluck.amplitude * decay;
          for (let xi = 0; xi <= 120; xi++) {
            const xr = xi / 120;
            ctx.lineTo(nutX + xr * usableW, sy + Math.sin(Math.PI * xr) * Math.sin(2 * Math.PI * freq * elapsed) * amp);
          }
        } else { ctx.lineTo(bridgeX, sy); }
        ctx.stroke();
      }
      plucksRef.current = plucksRef.current.filter(p => (now - p.startTime) < 4);
      animRef.current = requestAnimationFrame(render);
    };
    render();
    return () => { cancelAnimationFrame(animRef.current); window.removeEventListener('resize', resize); };
  }, []);

  const doPluck = useCallback((stringIdx: number, pluckXNorm: number) => {
    const s = STRINGS[stringIdx];
    const fret = Math.max(0, fretStateRef.current[stringIdx]);
    const f = fret === 0 ? computeOpenFreq(s.T, s.mu) : frettedFreq(computeOpenFreq(s.T, s.mu), fret);
    initAudio(f, stringIdx);
    plucksRef.current = plucksRef.current.filter(p => p.stringIdx !== stringIdx);
    plucksRef.current.push({ stringIdx, startTime: performance.now() / 1000, amplitude: 18, pluckX: pluckXNorm });
    setReadout({ note: s.note, label: s.label, fret, T: s.T, mu: s.mu, v: Math.sqrt(s.T/s.mu), f, Leff: fret === 0 ? L : L / Math.pow(2, fret / 12) });
  }, []);

  const handleCanvasPointer = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const cx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const cy = (e.clientY - rect.top) * (canvas.height / rect.height);
    const si = Math.floor((cy - 20) / ((canvas.height - 76) / 5));
    if (e.type === 'pointerdown' && si >= 0 && si < 6) {
      if (fretStateRef.current[si] !== -1) doPluck(si, 0.5);
      else {
        const nutX = 40, usableW = canvas.width - 60;
        const fret = Math.floor(((cx - nutX) / usableW) * FRET_COUNT);
        const newState = [...fretStateRef.current]; newState[si] = Math.max(0, fret);
        fretStateRef.current = newState; setFretState(newState); doPluck(si, 0.5);
      }
    }
  }, [doPluck]);

  const playChord = useCallback((name: string) => {
    const chord = CHORDS[name];
    if (!chord) return;
    setActiveChord(name);
    fretStateRef.current = [...chord.frets];
    setFretState([...chord.frets]);
    chord.frets.forEach((f, i) => { if (f >= 0) setTimeout(() => doPluck(i, 0.3), i * 30); });
  }, [doPluck]);

  return (
    <div id="guitar-lab" style={{ marginTop: '3rem' }}>
      <h3 style={{ textAlign: 'center', marginBottom: '0.5rem', fontSize: '1.4rem' }}>🎸 Musical Instruments — The Guitar</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', marginBottom: '1.2rem' }}>
        {Object.entries(CHORDS).map(([name, chord]) => (
          <button key={name} onClick={() => playChord(name)} style={{ padding: '5px 13px', borderRadius: '20px', border: `1.5px solid ${CHORD_COLORS[chord.type]}`, background: activeChord === name ? CHORD_COLORS[chord.type] : 'rgba(0,0,0,0.5)', color: activeChord === name ? '#000' : CHORD_COLORS[chord.type], cursor: 'pointer', fontWeight: 'bold' }}>{name}</button>
        ))}
      </div>
      <div style={{ position: 'relative', width: '100%', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 0 30px rgba(0,0,0,0.6)' }}>
        <canvas ref={canvasRef} style={{ display: 'block', width: '100%', touchAction: 'none', cursor: 'crosshair' }} onPointerDown={handleCanvasPointer} />
      </div>
      <div className="guitar-readout" style={{ marginTop: '1rem', background: '#050810', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '1rem 1.5rem', fontSize: '0.82rem' }}>
        {readout ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem 2rem' }}>
            <span style={{ color: 'var(--accent-gold)', gridColumn: '1/-1' }}>String: <strong>{readout.note}</strong> Fret: <strong>{readout.fret}</strong></span>
            <span>v = {readout.v.toFixed(1)} m/s</span>
            <span>f₁ = <strong>{readout.f.toFixed(2)} Hz</strong></span>
          </div>
        ) : <span style={{ color: 'rgba(255,255,255,0.3)' }}>Pluck a string to see the wave equation in action…</span>}
      </div>
    </div>
  );
};
