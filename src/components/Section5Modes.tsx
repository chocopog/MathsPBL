import React, { useState, useEffect, useRef } from 'react';
import { MathDisplay } from './MathDisplay';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const Section5Modes = () => {
  useEffect(() => {
    gsap.fromTo(".mode-table-row",
      { opacity: 0, x: -30 },
      {
        opacity: 1, x: 0,
        stagger: 0.1,
        duration: 0.5,
        scrollTrigger: {
          trigger: ".mode-table",
          start: "top bottom+=100px"
        }
      }
    );
  }, []);

  return (
    <section id="modes">
      <div className="container" style={{ maxWidth: '1000px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Normal Modes, Standing Waves & Harmonics</h2>
        
        <div className="card" style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <p>A standing wave occurs when two identical waves travelling in opposite directions interfere.</p>
          <MathDisplay block math="u_n(x,t) = \sin\!\left(\frac{n\pi x}{L}\right) \cos(\omega_n t)" />
        </div>

        <div style={{ display: 'flex', gap: '3rem', flexWrap: 'wrap' }}>
          <div className="card mode-table" style={{ flex: 1, minWidth: '400px' }}>
            <h3>Harmonic Series</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--accent-gold)' }}>
                  <th style={{ padding: '8px' }}>n</th>
                  <th style={{ padding: '8px' }}>Name</th>
                  <th style={{ padding: '8px' }}>Freq</th>
                  <th style={{ padding: '8px' }}>Nodes</th>
                  <th style={{ padding: '8px' }}>Antinodes</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { n: 1, name: 'Fundamental', f: 'f_1', nd: 2, and: 1 },
                  { n: 2, name: '2nd Harmonic', f: '2f_1', nd: 3, and: 2 },
                  { n: 3, name: '3rd Harmonic', f: '3f_1', nd: 4, and: 3 },
                  { n: 4, name: '4th Harmonic', f: '4f_1', nd: 5, and: 4 },
                  { n: 'n', name: 'nth Harmonic', f: 'nf_1', nd: 'n+1', and: 'n' },
                ].map((r, i) => (
                  <tr key={i} className="mode-table-row" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <td style={{ padding: '8px' }}>{r.n}</td>
                    <td style={{ padding: '8px' }}>{r.name}</td>
                    <td style={{ padding: '8px' }}><MathDisplay math={r.f as string} /></td>
                    <td style={{ padding: '8px' }}>{r.nd}</td>
                    <td style={{ padding: '8px' }}>{r.and}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card" style={{ flex: 1, minWidth: '300px', borderLeft: '4px solid var(--accent-blue)' }}>
            <h3 style={{ color: 'var(--accent-blue)' }}>🎻 Musical Fact</h3>
            <p style={{ fontStyle: 'italic', marginTop: '1rem', fontSize: '1.1rem' }}>
              "When a violinist lightly touches the string at its midpoint while bowing, they suppress the fundamental and all odd harmonics — leaving only the even harmonics. The result is a tone one octave higher — a flageolet tone."
            </p>
            <hr style={{ margin: '2rem 0', borderColor: 'rgba(255,255,255,0.1)' }} />
            <h4>Energy of the nth mode</h4>
            <MathDisplay block math="E_n = \frac{\mu L \omega_n^2 C_n^2}{4}" />
            <p style={{ fontSize: '0.9rem', color: 'var(--accent-gold)' }}>Insight: Energy ∝ (frequency)² × (amplitude)². This direct link between energy and frequency lays the mathematical groundwork for Quantum Mechanics (<MathDisplay math="E = hf" />).</p>
          </div>
        </div>

        <SimulationStandingWaves />
      </div>
    </section>
  );
};

const SimulationStandingWaves = () => {
  const [n, setN] = useState(1);
  const [audioOn, setAudioOn] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);

  useEffect(() => {
    if (audioOn) {
      if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.value = 110 * n;
      
      gain.gain.value = 0.2;
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      
      oscRef.current = osc;

      return () => {
        osc.stop();
        osc.disconnect();
        gain.disconnect();
        oscRef.current = null;
      };
    }
  }, [audioOn]);

  useEffect(() => {
    if (audioOn && oscRef.current && audioCtxRef.current) {
      oscRef.current.frequency.setTargetAtTime(110 * n, audioCtxRef.current.currentTime, 0.05);
    }
  }, [n, audioOn]);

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
      time += 0.05;

      const L = width;
      const amplitude = 60;

      // Draw string with color gradient based on derivative
      for (let x = 0; x < width; x += 2) {
        const y1 = amplitude * Math.sin((n * Math.PI * x) / L) * Math.cos(time);
        const y2 = amplitude * Math.sin((n * Math.PI * (x+2)) / L) * Math.cos(time);
        
        // Strain (spatial derivative) dictates potential energy, speed dictates kinetic.
        // Node: zero displacement, max strain. Antinode: max displacement, zero strain.
        // Heatmap: nodes = cool, antinodes = hot
        const maxDisplacement = Math.sin((n * Math.PI * x) / L);
        const hue = 240 - Math.abs(maxDisplacement) * 240; // antinode(1) -> 0(red), node(0) -> 240(blue)

        ctx.beginPath();
        ctx.moveTo(x, height / 2 - y1);
        ctx.lineTo(x + 2, height / 2 - y2);
        ctx.strokeStyle = `hsl(${hue}, 100%, 60%)`;
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      // Draw nodes
      for(let i=0; i<=n; i++) {
        const x = (i * width) / n;
        ctx.beginPath();
        ctx.arc(x, height/2, 6, 0, 2*Math.PI);
        ctx.fillStyle = '#00e5ff';
        ctx.fill();
        if (i > 0 && i < n) {
          ctx.fillStyle = 'white';
          ctx.font = '12px var(--font-mono)';
          ctx.fillText('Node', x - 15, height/2 + 20);
        }
      }

      animationId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationId);
  }, [n]);

  return (
    <div className="card" style={{ marginTop: '3rem' }}>
      <h3 style={{ textAlign: 'center', marginBottom: '1rem' }}>🌊 Simulation 3: Standing Wave Visualiser</h3>
      
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <label>Select Mode (n):</label>
        <input 
          type="range" min="1" max="8" step="1" 
          value={n} onChange={(e) => setN(Number(e.target.value))}
          style={{ width: '200px' }}
        />
        <span style={{ fontWeight: 'bold', color: 'var(--accent-gold)' }}>n = {n}</span>
        <button 
          className="btn-primary" 
          onClick={() => setAudioOn(!audioOn)}
          style={{ marginLeft: '2rem', background: audioOn ? 'var(--accent-gold)' : 'var(--accent-blue)', color: audioOn ? '#000' : '#fff' }}
        >
          {audioOn ? '🔊 Tone On' : '🔈 Tone Off'}
        </button>
      </div>

      <canvas ref={canvasRef} width={900} height={200} style={{ width: '100%', background: '#050810', borderRadius: '4px' }} />
      
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
        <div>
          <MathDisplay math={`u_{${n}}(x,t) = \\sin\\left(\\frac{${n}\\pi x}{L}\\right) \\cos(\\omega_{${n}} t)`} />
        </div>
        <div style={{ display: 'flex', gap: '2rem', color: 'var(--accent-blue)' }}>
          <span>Frequency: <strong>{n}f₁</strong></span>
          <span>Nodes: <strong>{n+1}</strong></span>
          <span>Antinodes: <strong>{n}</strong></span>
        </div>
      </div>
    </div>
  );
};
