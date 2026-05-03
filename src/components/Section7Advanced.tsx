import React, { useState, useEffect, useRef } from 'react';
import { MathDisplay } from './MathDisplay';
import { ChevronDown, ChevronUp } from 'lucide-react';

export const Section7Advanced = () => {
  return (
    <section id="advanced">
      <div className="container" style={{ maxWidth: '900px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>Advanced Topics</h2>
        
        <Accordion title="7.1 — Damping & Non-Ideal Strings" defaultOpen>
          <p>Real strings lose energy to air resistance and internal friction.</p>
          <MathDisplay block math="\frac{\partial^2 u}{\partial t^2} = v^2\frac{\partial^2 u}{\partial x^2} - 2\beta\frac{\partial u}{\partial t}" />
          <p>This adds an exponential decay envelope <MathDisplay math="e^{-\beta t}" /> to the oscillation.</p>
          <SimDamped />
        </Accordion>

        <Accordion title="7.2 — Solitons & Nonlinear Waves">
          <p>When waves get very large, the linear approximation fails. The Korteweg–De Vries (KdV) equation governs shallow water waves and optical pulses.</p>
          <MathDisplay block math="\frac{\partial u}{\partial t} + 6u\frac{\partial u}{\partial x} + \frac{\partial^3 u}{\partial x^3} = 0" />
          <p>Solitons are stable, localised wave packets that maintain their shape even after colliding with each other.</p>
          <SimSoliton />
        </Accordion>

        <Accordion title="7.3 — 2D & 3D Wave Equations">
          <p>The wave equation extends to any number of dimensions using the Laplacian operator <MathDisplay math="\nabla^2" />.</p>
          <MathDisplay block math="\frac{\partial^2 u}{\partial t^2} = v^2 \nabla^2 u" />
          <p>In 2D (like a drumhead), the normal modes involve Bessel functions rather than simple sines and cosines, resulting in non-harmonic overtones.</p>
          <SimDrumhead />
        </Accordion>
      </div>
    </section>
  );
};

const Accordion = ({ title, children, defaultOpen = false }: { title: string, children: React.ReactNode, defaultOpen?: boolean }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="card" style={{ marginBottom: '1rem', cursor: 'pointer' }}>
      <div onClick={() => setOpen(!open)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0 }}>{title}</h3>
        {open ? <ChevronUp /> : <ChevronDown />}
      </div>
      <div style={{ 
        maxHeight: open ? '1000px' : '0', 
        overflow: 'hidden', 
        transition: 'max-height 0.5s ease',
        marginTop: open ? '1.5rem' : '0' 
      }}>
        {children}
      </div>
    </div>
  );
};

const SimDamped = () => {
  const [beta, setBeta] = useState(0.02);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [triggerPluck, setTriggerPluck] = useState(0);

  const playPluck = () => {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.value = 110;
    
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    
    // beta = 0.02 decays slowly, beta = 0.1 decays fast
    // Audio tau should be scaled to match visual feeling
    const audioTau = 1.0 / Math.max(0.001, beta * 15); 
    gain.gain.setTargetAtTime(0.0001, ctx.currentTime, audioTau);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    
    setTimeout(() => {
      osc.stop();
      gain.disconnect();
      osc.disconnect();
      if (ctx.state !== 'closed') ctx.close();
    }, 5000);
    
    setTriggerPluck(prev => prev + 1);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    let time = 0;
    let animationId: number;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      time += 0.05;
      
      const envelope = Math.exp(-beta * time);
      
      ctx.beginPath();
      ctx.moveTo(0, canvas.height/2);
      for(let x=0; x<=canvas.width; x++) {
        const y = 50 * envelope * Math.sin(Math.PI * x / canvas.width) * Math.cos(5 * time);
        ctx.lineTo(x, canvas.height/2 - y);
      }
      ctx.strokeStyle = 'var(--accent-blue)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // draw envelope
      ctx.beginPath();
      ctx.moveTo(0, canvas.height/2);
      for(let x=0; x<=canvas.width; x++) {
        const y = 50 * envelope * Math.sin(Math.PI * x / canvas.width);
        ctx.lineTo(x, canvas.height/2 - y);
      }
      ctx.strokeStyle = 'rgba(255,215,0,0.4)';
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);

      animationId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationId);
  }, [beta]);

  return (
    <div style={{ marginTop: '1rem', background: '#050810', padding: '1rem', borderRadius: '8px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div style={{ flex: 1 }}>
          <label>Damping Coefficient (β): {beta.toFixed(3)}</label>
          <input type="range" min="0" max="0.1" step="0.001" value={beta} onChange={(e) => setBeta(Number(e.target.value))} style={{ width: '100%' }} />
        </div>
        <button className="btn-primary" onClick={playPluck} style={{ marginLeft: '2rem' }}>
          🎵 Pluck String
        </button>
      </div>
      <canvas ref={canvasRef} width={800} height={150} style={{ width: '100%', background: 'transparent' }} />
    </div>
  );
};

const SimSoliton = () => {
  return (
    <div style={{ height: '150px', background: '#050810', borderRadius: '8px', position: 'relative', overflow: 'hidden', marginTop: '1rem' }}>
      {/* CSS mock of solitons passing through each other */}
      <div className="soliton1" style={{ position: 'absolute', top: '50px', width: '40px', height: '60px', background: 'var(--accent-blue)', borderRadius: '50% 50% 0 0', opacity: 0.8 }} />
      <div className="soliton2" style={{ position: 'absolute', top: '70px', width: '30px', height: '40px', background: 'var(--accent-gold)', borderRadius: '50% 50% 0 0', opacity: 0.8 }} />
      <style>{`
        .soliton1 { animation: sol1 4s infinite linear; }
        .soliton2 { animation: sol2 4s infinite linear; }
        @keyframes sol1 { 0% { left: -50px; } 100% { left: 100%; } }
        @keyframes sol2 { 0% { left: 100%; } 100% { left: -50px; } }
      `}</style>
      <div style={{ position: 'absolute', bottom: '10px', width: '100%', textAlign: 'center', color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}>
        Solitons maintain their shape and speed after collision.
      </div>
    </div>
  );
};

const SimDrumhead = () => {
  return (
    <div style={{ height: '200px', background: '#050810', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '1rem' }}>
      <div className="drumhead" style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'radial-gradient(circle, var(--accent-gold) 0%, var(--accent-blue) 100%)', animation: 'drum 0.5s infinite alternate' }} />
      <style>{`
        @keyframes drum { 0% { transform: scale(1); filter: brightness(1); } 100% { transform: scale(1.1); filter: brightness(1.5); } }
      `}</style>
    </div>
  );
};
