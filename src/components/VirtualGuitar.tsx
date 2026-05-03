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

// ---------- Karplus-Strong via ScriptProcessor ----------
let karplusCtx: AudioContext | null = null;

function getAudioCtx() {
  if (!karplusCtx) karplusCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  if (karplusCtx.state === 'suspended') karplusCtx.resume();
  return karplusCtx;
}

function karplusPluck(freq: number, tension: number, mu: number, pluckPos: number) {
  const ctx = getAudioCtx();
  const sr = ctx.sampleRate;
  const n = Math.round(sr / freq);
  if (n < 2) return;

  // Wave speed → timbre: faster = brighter
  const v = Math.sqrt(tension / mu);
  const cutoff = Math.min(ctx.sampleRate / 2 - 100, v * 4);
  const decayFactor = Math.min(0.9999, 0.995 + (tension / mu) * 1e-7);

  // Excitation buffer
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) buf[i] = Math.random() * 2 - 1;

  // pluckPos 0=bridge,1=neck → brighter near bridge
  const brightness = 1 - pluckPos * 0.5;

  const bufLen = sr * 5; // max 5s
  const sp = ctx.createScriptProcessor(256, 0, 1);
  let idx = 0;
  const ring = buf.slice();
  let lastSample = 0;

  sp.onaudioprocess = (e) => {
    const out = e.outputBuffer.getChannelData(0);
    for (let i = 0; i < out.length; i++) {
      const curr = ring[idx % n];
      const next = ring[(idx + 1) % n];
      // Low-pass average (Karplus-Strong kernel)
      const lpf = (curr + next) * 0.5 * decayFactor * brightness;
      ring[idx % n] = lpf;
      out[i] = lpf;
      lastSample = lpf;
      idx++;
    }
    if (Math.abs(lastSample) < 1e-6 && idx > sr) sp.disconnect();
  };

  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  filter.Q.value = 0.5;

  sp.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  gain.gain.setValueAtTime(0.7, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 5);

  setTimeout(() => { try { sp.disconnect(); filter.disconnect(); gain.disconnect(); } catch(_){} }, 5500);
}

// ---------- Pluck state for canvas animation ----------
interface PluckState {
  stringIdx: number;
  startTime: number;
  amplitude: number;
  pluckX: number; // 0-1 normalized
}

interface ReadoutData {
  note: string; label: string; fret: number;
  T: number; mu: number; v: number; f: number; Leff: number;
}

export const VirtualGuitar: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const plucksRef = useRef<PluckState[]>([]);
  const fretStateRef = useRef<number[]>([-1,-1,-1,-1,-1,-1]); // per-string fret (-1=open)
  const [fretState, setFretState] = useState<number[]>([-1,-1,-1,-1,-1,-1]);
  const [readout, setReadout] = useState<ReadoutData | null>(null);
  const [activeChord, setActiveChord] = useState<string | null>(null);
  const strumTimerRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  // ---- Canvas rendering ----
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

      // Rosewood background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#3a1a0a');
      bg.addColorStop(0.5, '#2c1810');
      bg.addColorStop(1, '#1a0e08');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Wood grain lines
      ctx.strokeStyle = 'rgba(255,255,255,0.03)';
      ctx.lineWidth = 1;
      for (let y = 10; y < H; y += 18) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }

      const fretPos = getFretPositions(W);
      const nutX = 40;
      const bridgeX = W - 20;
      const usableW = bridgeX - nutX;
      const scaledFrets = getFretPositions(usableW).map(p => nutX + p);

      // Nut
      ctx.fillStyle = '#e8d5a3';
      ctx.fillRect(nutX - 6, 20, 6, H - 40);

      // Bridge
      const bridgeGrad = ctx.createLinearGradient(bridgeX, 0, bridgeX + 12, 0);
      bridgeGrad.addColorStop(0, '#8b6914');
      bridgeGrad.addColorStop(1, '#5a4510');
      ctx.fillStyle = bridgeGrad;
      ctx.fillRect(bridgeX, 20, 10, H - 40);

      // Fret lines
      for (let f = 1; f < scaledFrets.length; f++) {
        const x = scaledFrets[f];
        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = f === 12 ? 2.5 : 1.5;
        ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, H - 20); ctx.stroke();
      }

      // Fret markers (inlays)
      const midY = H / 2;
      for (const mf of FRET_MARKER_FRETS) {
        if (mf >= scaledFrets.length) continue;
        const x1 = scaledFrets[mf - 1] ?? nutX;
        const x2 = scaledFrets[mf];
        const cx = (x1 + x2) / 2;
        const r = mf === 12 ? 5 : 4;
        // double dot at 12
        const ys = mf === 12 ? [midY - 18, midY + 18] : [midY];
        for (const cy of ys) {
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,0.12)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.25)';
          ctx.lineWidth = 1; ctx.stroke();
        }
      }

      // Draw strings
      const now = performance.now() / 1000;
      const strY = (i: number) => 38 + i * ((H - 76) / 5);

      for (const s of STRINGS) {
        const sy = strY(s.idx);
        const pluck = plucksRef.current.find(p => p.stringIdx === s.idx);
        const elapsed = pluck ? now - pluck.startTime : 0;
        const decay = pluck ? Math.exp(-elapsed * 2.5) : 0;
        const vibrating = decay > 0.01;

        // Shadow/glow
        if (vibrating) {
          ctx.shadowColor = s.glow;
          ctx.shadowBlur = 12 + decay * 10;
        } else {
          ctx.shadowBlur = 4;
          ctx.shadowColor = s.color;
        }

        ctx.beginPath();
        ctx.lineWidth = s.thickness;
        ctx.strokeStyle = vibrating ? s.glow : s.color;
        ctx.moveTo(nutX, sy);

        if (vibrating && pluck) {
          const freq = computeOpenFreq(s.T, s.mu) * Math.pow(2, Math.max(0, fretStateRef.current[s.idx]) / 12);
          const amp = pluck.amplitude * decay;
          const segments = 120;
          for (let xi = 0; xi <= segments; xi++) {
            const xr = xi / segments;
            const px = nutX + xr * usableW;
            const ripple = Math.sin(Math.PI * xr) * Math.sin(2 * Math.PI * freq * elapsed) * amp;
            ctx.lineTo(px, sy + ripple);
          }
        } else {
          ctx.lineTo(bridgeX, sy);
        }

        ctx.stroke();
        ctx.shadowBlur = 0;

        // Fret dot highlight
        const fret = fretStateRef.current[s.idx];
        if (fret > 0 && fret < scaledFrets.length) {
          const fx = (scaledFrets[fret - 1] + scaledFrets[fret]) / 2;
          ctx.beginPath(); ctx.arc(fx, sy, 7, 0, Math.PI * 2);
          ctx.fillStyle = s.glow;
          ctx.shadowColor = s.glow; ctx.shadowBlur = 12;
          ctx.fill(); ctx.shadowBlur = 0;
        } else if (fret === -1) {
          // Muted X at nut
          const mx = nutX - 14;
          ctx.fillStyle = 'rgba(255,80,80,0.8)';
          ctx.font = 'bold 11px monospace';
          ctx.fillText('✕', mx, sy + 4);
        }
      }

      // Prune dead plucks
      plucksRef.current = plucksRef.current.filter(p => (now - p.startTime) < 4);

      animRef.current = requestAnimationFrame(render);
    };

    render();
    return () => { cancelAnimationFrame(animRef.current); window.removeEventListener('resize', resize); };
  }, []);

  // ---- Interaction ----
  const doPluck = useCallback((stringIdx: number, pluckXNorm: number) => {
    const s = STRINGS[stringIdx];
    const fret = Math.max(0, fretStateRef.current[stringIdx]);
    const openF = computeOpenFreq(s.T, s.mu);
    const f = fret === 0 ? openF : frettedFreq(openF, fret);
    const Leff = fret === 0 ? L : L / Math.pow(2, fret / 12);
    const v = Math.sqrt(s.T / s.mu);

    // Audio
    karplusPluck(f, s.T, s.mu, pluckXNorm);

    // Animation
    plucksRef.current = plucksRef.current.filter(p => p.stringIdx !== stringIdx);
    plucksRef.current.push({ stringIdx, startTime: performance.now() / 1000, amplitude: 18, pluckX: pluckXNorm });

    // Readout
    setReadout({ note: s.note, label: s.label, fret, T: s.T, mu: s.mu, v, f, Leff });
  }, []);

  const lastStrummedRef = useRef<Set<number>>(new Set());

  const getStringFromY = (canvasY: number, canvasH: number) => {
    const strY = (i: number) => 38 + i * ((canvasH - 76) / 5);
    let closest = -1, minDist = 40;
    for (const s of STRINGS) {
      const dist = Math.abs(canvasY - strY(s.idx));
      if (dist < minDist) { minDist = dist; closest = s.idx; }
    }
    return closest;
  };

  const getFretFromX = (canvasX: number, canvasW: number) => {
    const nutX = 40, bridgeX = canvasW - 20;
    const usableW = bridgeX - nutX;
    const scaledFrets = getFretPositions(usableW).map(p => nutX + p);
    if (canvasX < nutX) return -1;
    for (let f = 0; f < scaledFrets.length - 1; f++) {
      if (canvasX >= scaledFrets[f] && canvasX < scaledFrets[f + 1]) return f;
    }
    return FRET_COUNT;
  };

  const handleCanvasPointer = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const cx = x * scaleX, cy = y * scaleY;
    const nutX = 40, bridgeX = canvas.width - 20;
    const pluckXNorm = Math.max(0, Math.min(1, (cx - nutX) / (bridgeX - nutX)));

    if (e.type === 'pointerdown') {
      lastStrummedRef.current.clear();
      const si = getStringFromY(cy, canvas.height);
      if (si >= 0 && fretStateRef.current[si] !== -1) {
        lastStrummedRef.current.add(si);
        doPluck(si, pluckXNorm);
      } else if (si >= 0) {
        // Click-to-fret
        const fret = getFretFromX(cx, canvas.width);
        if (fret >= 0) {
          const newState = [...fretStateRef.current];
          newState[si] = fret === 0 ? 0 : fret;
          fretStateRef.current = newState;
          setFretState([...newState]);
          setActiveChord(null);
          doPluck(si, pluckXNorm);
          lastStrummedRef.current.add(si);
        }
      }
    } else if (e.type === 'pointermove' && e.buttons > 0) {
      const si = getStringFromY(cy, canvas.height);
      if (si >= 0 && !lastStrummedRef.current.has(si) && fretStateRef.current[si] !== -1) {
        lastStrummedRef.current.add(si);
        doPluck(si, pluckXNorm);
      }
    }
  }, [doPluck]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const map: Record<string, number> = {'1':5,'2':4,'3':3,'4':2,'5':1,'6':0};
      if (map[e.key] !== undefined) doPluck(map[e.key], 0.5);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [doPluck]);

  // Chord play
  const playChord = useCallback((name: string) => {
    const chord = CHORDS[name];
    if (!chord) return;
    setActiveChord(name);
    // Clear existing timers
    strumTimerRef.current.forEach(t => clearTimeout(t));
    strumTimerRef.current = [];

    const newState = [...chord.frets];
    fretStateRef.current = newState;
    setFretState(newState);

    // Strum from string 6 → 1
    let delay = 0;
    for (let i = 0; i < 6; i++) {
      if (chord.frets[i] >= 0) {
        const si = i;
        const t = setTimeout(() => doPluck(si, 0.3), delay);
        strumTimerRef.current.push(t);
        delay += 30;
      }
    }
  }, [doPluck]);

  const chordTypeLabel = (type: string) => {
    if (type === 'major') return 'Major';
    if (type === 'minor') return 'Minor';
    if (type === 'power') return 'Power';
    return '7th';
  };

  return (
    <div id="guitar-lab" style={{ marginTop: '3rem' }}>
      <h3 style={{ textAlign: 'center', marginBottom: '0.5rem', fontSize: '1.4rem' }}>
        🎸 Musical Instruments — The Guitar
      </h3>
      <p style={{ textAlign: 'center', fontSize: '0.9rem', color: 'rgba(255,255,255,0.5)', marginBottom: '1.5rem' }}>
        Click or drag across strings to pluck. Use keys 1–6 for open strings.
      </p>

      {/* Chord selector */}
      <div className="guitar-chord-row" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', marginBottom: '1.2rem' }}>
        {Object.entries(CHORDS).map(([name, chord]) => (
          <button
            key={name}
            onClick={() => playChord(name)}
            style={{
              padding: '5px 13px',
              borderRadius: '20px',
              border: `1.5px solid ${CHORD_COLORS[chord.type]}`,
              background: activeChord === name ? CHORD_COLORS[chord.type] : 'rgba(0,0,0,0.5)',
              color: activeChord === name ? '#000' : CHORD_COLORS[chord.type],
              cursor: 'pointer',
              fontSize: '0.82rem',
              fontWeight: 'bold',
              fontFamily: 'var(--font-mono)',
              transition: 'all 0.15s',
            }}
            title={chordTypeLabel(chord.type)}
          >
            {name}
          </button>
        ))}
      </div>

      {/* Fretboard canvas */}
      <div style={{ position: 'relative', width: '100%', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 0 30px rgba(0,0,0,0.6)' }}>
        <canvas
          ref={canvasRef}
          style={{ display: 'block', width: '100%', touchAction: 'none', cursor: 'crosshair' }}
          onPointerDown={handleCanvasPointer}
          onPointerMove={handleCanvasPointer}
        />
        {/* String labels overlay */}
        <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-around', padding: '38px 0 38px 4px', pointerEvents: 'none' }}>
          {STRINGS.map(s => (
            <span key={s.idx} style={{ fontSize: '0.65rem', color: s.color, fontFamily: 'var(--font-mono)', lineHeight: 1, opacity: 0.8 }}>
              {s.note}
            </span>
          ))}
        </div>
      </div>

      {/* Fret number labels */}
      <div style={{ display: 'flex', paddingLeft: '44px', paddingRight: '28px', marginTop: '4px', justifyContent: 'space-between' }}>
        {Array.from({ length: FRET_COUNT }, (_, i) => i + 1).map(f => (
          <span key={f} style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-mono)', flex: 1, textAlign: 'center' }}>{f}</span>
        ))}
      </div>

      {/* Physics readout */}
      <div className="guitar-readout" style={{
        marginTop: '1rem',
        background: '#050810',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '8px',
        padding: '1rem 1.5rem',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.82rem',
        minHeight: '90px',
      }}>
        {readout ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem 2rem' }}>
            <span style={{ color: 'var(--accent-gold)', gridColumn: '1/-1', marginBottom: '4px' }}>
              String: <strong>{readout.note}</strong> ({readout.label}){'  '}
              Fret: <strong>{readout.fret === 0 ? '0 (Open)' : readout.fret}</strong>
            </span>
            <span>T = {readout.T.toFixed(1)} N</span>
            <span>μ = {readout.mu.toExponential(3)} kg/m</span>
            <span>v = √(T/μ) = <strong style={{ color: 'var(--accent-blue)' }}>{readout.v.toFixed(1)} m/s</strong></span>
            <span>L<sub>eff</sub> = {readout.Leff.toFixed(4)} m</span>
            <span style={{ gridColumn: '1/-1', color: 'var(--accent-gold)' }}>
              f₁ = v / (2·L<sub>eff</sub>) = {readout.v.toFixed(1)} / {(2 * readout.Leff).toFixed(4)} = <strong>{readout.f.toFixed(2)} Hz</strong>
            </span>
          </div>
        ) : (
          <span style={{ color: 'rgba(255,255,255,0.3)' }}>Pluck a string to see the wave equation in action…</span>
        )}
      </div>

      {/* Educational callouts */}
      <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
        <div style={{ background: 'rgba(0,229,255,0.06)', border: '1px solid rgba(0,229,255,0.2)', borderLeft: '4px solid var(--accent-blue)', borderRadius: '6px', padding: '1.2rem 1.5rem' }}>
          <h4 style={{ color: 'var(--accent-blue)', marginBottom: '0.5rem' }}>Why does pressing a fret raise the pitch?</h4>
          <p style={{ fontSize: '0.9rem', lineHeight: 1.7 }}>
            Fretting a string at fret <em>n</em> shortens its effective vibrating length to{' '}
            <MathDisplay math="L_n = L \,/\, 2^{n/12}" />.{' '}
            By the wave equation, <MathDisplay math="f_1 = v/(2L)" />, a shorter <em>L</em> means a higher frequency.
            Each fret raises the pitch by exactly one semitone — a factor of{' '}
            <MathDisplay math="2^{1/12} \approx 1.0595" />.{' '}
            Twelve frets double the frequency: one octave. The mathematics of equal temperament <em>is</em> the wave equation in action.
          </p>
        </div>

        <div style={{ background: 'rgba(255,215,0,0.05)', border: '1px solid rgba(255,215,0,0.2)', borderLeft: '4px solid var(--accent-gold)', borderRadius: '6px', padding: '1.2rem 1.5rem' }}>
          <h4 style={{ color: 'var(--accent-gold)', marginBottom: '0.5rem' }}>Why do thicker strings play lower notes?</h4>
          <p style={{ fontSize: '0.9rem', lineHeight: 1.7 }}>
            Higher linear mass density <MathDisplay math="\mu" /> (kg/m) means the wave travels more slowly:{' '}
            <MathDisplay math="v = \sqrt{T/\mu}" />.{' '}
            A slower wave on the same length string vibrates fewer times per second — a lower frequency.
            Guitar makers wind bass strings with copper wire specifically to increase <MathDisplay math="\mu" /> without making the string impractically stiff.
          </p>
        </div>
      </div>
    </div>
  );
};
