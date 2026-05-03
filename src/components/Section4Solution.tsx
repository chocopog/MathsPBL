import React, { useState, useEffect, useRef } from 'react';
import { MathDisplay } from './MathDisplay';

export const Section4Solution = () => {
  return (
    <section id="solutions">
      <div className="container" style={{ maxWidth: '1000px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>Solving the Wave Equation</h2>

        <div className="card" style={{ marginBottom: '3rem' }}>
          <h3>4.1 — d'Alembert's General Solution</h3>
          <div style={{ textAlign: 'center', margin: '2rem 0', fontSize: '1.2rem' }}>
            <MathDisplay block math="u(x, t) = f(x - vt) + g(x + vt)" />
          </div>
          <p>
            Any solution can be expressed as the sum of a wave <MathDisplay math="f" /> travelling to the right at speed <MathDisplay math="v" /> and a wave <MathDisplay math="g" /> travelling to the left at speed <MathDisplay math="v" />.
          </p>
          <SimulationDAlembert />
        </div>

        <div className="card" style={{ marginBottom: '3rem' }}>
          <h3>4.2 — Separation of Variables</h3>
          <p>We guess that the solution can be separated into spatial and temporal parts:</p>
          <MathDisplay block math="u(x, t) = X(x) \cdot T(t)" />
          <p>Substituting this into the wave equation gives two ordinary differential equations:</p>
          <MathDisplay block math="X''(x) + \lambda X(x) = 0 \qquad \text{(Spatial ODE)}" />
          <MathDisplay block math="T''(t) + \lambda v^2 T(t) = 0 \qquad \text{(Temporal ODE)}" />
          <p>Applying boundary conditions (string fixed at ends: <MathDisplay math="u(0,t)=u(L,t)=0" />) yields the eigenfunctions and natural frequencies:</p>
          <MathDisplay block math="X_n(x) = \sin\!\left(\frac{n\pi x}{L}\right), \quad \omega_n = \frac{n\pi v}{L}" />
          <p>The full general solution is a linear combination of all these modes:</p>
          <MathDisplay block math="u(x,t) = \sum_{n=1}^{\infty} \left[A_n \cos(\omega_n t) + B_n \sin(\omega_n t)\right] \sin\!\left(\frac{n\pi x}{L}\right)" />
        </div>

        <div className="card">
          <h3>4.3 — Fourier Coefficients</h3>
          <MathDisplay block math="A_n = \frac{2}{L} \int_0^L u(x,0)\sin\!\left(\frac{n\pi x}{L}\right)dx" />
          <MathDisplay block math="B_n = \frac{2}{n\pi v} \int_0^L \frac{\partial u}{\partial t}(x,0)\sin\!\left(\frac{n\pi x}{L}\right)dx" />
          
          <div style={{ marginTop: '3rem' }}>
            <h4 style={{ textAlign: 'center', color: 'var(--accent-gold)' }}>🎵 SIMULATION 2 — Fourier Series Decomposer</h4>
            <SimulationFourier />
          </div>
        </div>
      </div>
    </section>
  );
};

const SimulationDAlembert = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pulseType, setPulseType] = useState<'sine' | 'square' | 'triangle'>('sine');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width;
    let height = canvas.height;
    let time = 0;
    let animationId: number;
    const v = 2; // speed

    const getPulse = (x: number, type: string) => {
      if (Math.abs(x) > 50) return 0;
      if (type === 'sine') return 40 * Math.cos((Math.PI * x) / 100);
      if (type === 'square') return 40;
      if (type === 'triangle') return 40 * (1 - Math.abs(x) / 50);
      return 0;
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      time += 1;
      // Loop time
      if (time > width / v + 100) time = 0;

      const posR = time * v - 50; // starts offscreen left
      const posL = width - time * v + 50; // starts offscreen right

      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      for (let x = 0; x <= width; x++) {
        const f = getPulse(x - posR, pulseType);
        const g = getPulse(x - posL, pulseType);
        ctx.lineTo(x, height / 2 - (f + g));
      }
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Draw f and g in faint colors to show components
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      for (let x = 0; x <= width; x++) {
        ctx.lineTo(x, height / 2 - getPulse(x - posR, pulseType));
      }
      ctx.strokeStyle = 'rgba(255, 215, 0, 0.4)';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      for (let x = 0; x <= width; x++) {
        ctx.lineTo(x, height / 2 - getPulse(x - posL, pulseType));
      }
      ctx.strokeStyle = 'rgba(255, 100, 100, 0.4)';
      ctx.stroke();

      animationId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationId);
  }, [pulseType]);

  return (
    <div style={{ marginTop: '2rem', background: 'var(--bg-color)', padding: '1rem', borderRadius: '8px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <span>Two pulses colliding and superimposing.</span>
        <select value={pulseType} onChange={(e) => setPulseType(e.target.value as any)} style={{ padding: '5px', background: 'var(--card-bg)', color: 'white', border: '1px solid var(--accent-blue)' }}>
          <option value="sine">Sine Pulse</option>
          <option value="square">Square Pulse</option>
          <option value="triangle">Triangular Pulse</option>
        </select>
      </div>
      <canvas ref={canvasRef} width={800} height={200} style={{ width: '100%', background: '#050810', borderRadius: '4px' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', opacity: 0.7, marginTop: '0.5rem' }}>
        <span style={{ color: 'rgba(255, 215, 0, 0.8)' }}>f(x-vt) →</span>
        <span style={{ color: '#00e5ff' }}>u(x,t) = f + g</span>
        <span style={{ color: 'rgba(255, 100, 100, 0.8)' }}>← g(x+vt)</span>
      </div>
    </div>
  );
};

const SimulationFourier = () => {
  const [harmonics, setHarmonics] = useState<number[]>([1, 1, 1, 1, 1, 0, 0, 0, 0, 0]); // initial A_n coefficients
  const [playing, setPlaying] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscsRef = useRef<{osc: OscillatorNode, gain: GainNode}[]>([]);

  useEffect(() => {
    if (audioOn) {
      if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      
      const baseFreq = 110; // A2 fundamental
      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.15; // master volume to prevent clipping
      masterGain.connect(ctx.destination);
      
      oscsRef.current = harmonics.map((h, i) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = baseFreq * (i + 1);
        
        const gain = ctx.createGain();
        gain.gain.value = Math.abs(h);
        
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start();
        
        return { osc, gain };
      });
      
      return () => {
        oscsRef.current.forEach(({osc, gain}) => {
          osc.stop();
          osc.disconnect();
          gain.disconnect();
        });
        oscsRef.current = [];
        masterGain.disconnect();
      };
    }
  }, [audioOn]);

  useEffect(() => {
    const ctx = audioCtxRef.current;
    if (audioOn && ctx && oscsRef.current.length > 0) {
      harmonics.forEach((h, i) => {
        if (oscsRef.current[i]) {
          oscsRef.current[i].gain.gain.setTargetAtTime(Math.abs(h), ctx.currentTime, 0.05);
        }
      });
    }
  }, [harmonics, audioOn]);
  
  // Basic initial shape presets
  const setPreset = (type: string) => {
    if (type === 'pluckCenter') setHarmonics([1, 0, -0.11, 0, 0.04, 0, -0.02, 0, 0.01, 0]);
    if (type === 'pluckQuarter') setHarmonics([0.7, 0.5, 0, -0.1, -0.1, 0, 0.05, 0.04, 0, -0.02]);
    if (type === 'sawtooth') setHarmonics([1, -0.5, 0.33, -0.25, 0.2, -0.16, 0.14, -0.12, 0.11, -0.1]);
  };

  useEffect(() => {
    // initialize preset
    setPreset('pluckCenter');
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width;
    let height = canvas.height;
    let time = 0;
    let animationId: number;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      if (playing) time += 0.05;

      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      
      const L = width;
      for (let x = 0; x <= width; x++) {
        let y = 0;
        for (let n = 1; n <= harmonics.length; n++) {
          const An = harmonics[n-1] * 50;
          // omega_n = n * v * pi / L (we simplify time factor)
          y += An * Math.sin((n * Math.PI * x) / L) * Math.cos(n * time);
        }
        ctx.lineTo(x, height / 2 - y);
      }
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 3;
      ctx.stroke();

      animationId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationId);
  }, [harmonics, playing]);

  return (
    <div style={{ marginTop: '1rem' }}>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <button className="btn-primary" onClick={() => setPlaying(!playing)}>
          {playing ? 'Pause Time Evolution' : 'Play Time Evolution'}
        </button>
        <button 
          className="btn-primary" 
          onClick={() => setAudioOn(!audioOn)}
          style={{ background: audioOn ? 'var(--accent-gold)' : 'var(--accent-blue)', color: audioOn ? '#000' : '#fff' }}
        >
          {audioOn ? '🔊 Synthesizer On' : '🔈 Synthesizer Off'}
        </button>
        <select onChange={(e) => setPreset(e.target.value)} style={{ padding: '5px', background: 'var(--card-bg)', color: 'white', border: '1px solid var(--accent-blue)', marginLeft: 'auto' }}>
          <option value="pluckCenter">Pluck Center</option>
          <option value="pluckQuarter">Pluck at L/4</option>
          <option value="sawtooth">Sawtooth-like</option>
        </select>
      </div>
      
      <canvas ref={canvasRef} width={800} height={200} style={{ width: '100%', background: '#050810', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }} />
      
      <div style={{ marginTop: '2rem' }}>
        <h5>Fourier Coefficients (A_n)</h5>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end', height: '100px', marginTop: '1rem', paddingBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
          {harmonics.map((val, i) => (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ 
                width: '100%', 
                height: `${Math.abs(val) * 100}px`, 
                background: val >= 0 ? 'var(--accent-blue)' : 'var(--accent-gold)',
                transition: 'height 0.3s'
              }} />
              <span style={{ fontSize: '0.8rem', marginTop: '5px' }}>n={i+1}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
