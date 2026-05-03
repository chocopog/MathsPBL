import React, { useEffect, useRef, useState } from 'react';
import { MathDisplay } from './MathDisplay';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const Section6Applications = () => {
  useEffect(() => {
    gsap.fromTo(".app-card",
      { opacity: 0, y: 50 },
      {
        opacity: 1, y: 0,
        stagger: 0.2,
        duration: 0.8,
        scrollTrigger: {
          trigger: "#applications",
          start: "top bottom+=100px"
        }
      }
    );
  }, []);

  return (
    <section id="applications">
      <div className="container">
        <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>Real-World Applications</h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
          
          {/* 6.1 Music */}
          <div className="card app-card">
            <h3>🎸 Musical Instruments</h3>
            <MathDisplay block math="f_1 = \frac{1}{2L}\sqrt{\frac{T}{\mu}}" />
            <SimGuitar />
            <p style={{ fontSize: '0.9rem', marginTop: '1rem', fontStyle: 'italic' }}>
              Guitar A string: T = 71 N, μ = 4.6×10⁻³ kg/m, L = 0.65 m → f = 110 Hz. Bass strings are wound with copper to increase μ (lowering frequency) without losing tension.
            </p>
          </div>

          {/* 6.2 Seismology */}
          <div className="card app-card">
            <h3>🌍 Seismology</h3>
            <p>Same PDE applies to P-waves and S-waves in Earth. Earth's lowest normal mode: ~54-minute period.</p>
            <SimSeismic />
            <p style={{ fontSize: '0.9rem', marginTop: '1rem', fontStyle: 'italic', background: 'rgba(0,229,255,0.1)', padding: '10px', borderLeft: '3px solid var(--accent-blue)' }}>
              "Seismologists use normal modes — analogous to string harmonics — to map the Earth's interior."
            </p>
          </div>

          {/* 6.3 Telecom */}
          <div className="card app-card">
            <h3>📡 Telecommunications</h3>
            <MathDisplay block math="\frac{\partial^2 V}{\partial t^2} = \frac{1}{LC} \cdot \frac{\partial^2 V}{\partial x^2}" />
            <p>Wave speed: v = 1/√(LC) — identical to string equation (T/μ ↔ 1/LC).</p>
            <SimTelecom />
          </div>

          {/* 6.4 Structural */}
          <div className="card app-card">
            <h3>🌉 Structural Engineering</h3>
            <p>Tacoma Narrows Bridge collapse (1940): resonance between wind-induced vortex shedding and bridge's natural mode.</p>
            <SimBridge />
            <p style={{ fontSize: '0.9rem', marginTop: '1rem', fontStyle: 'italic', background: 'rgba(255,215,0,0.1)', padding: '10px', borderLeft: '3px solid var(--accent-gold)' }}>
              "Designers compute natural frequencies using wave equation derivatives to ensure no external forcing matches them."
            </p>
          </div>

          {/* 6.5 Ultrasound */}
          <div className="card app-card">
            <h3>🏥 Medical Ultrasound</h3>
            <p>Acoustic wave equation: 3D extension. Wave speed in tissue: ~1540 m/s.</p>
            <SimUltrasound />
            <p style={{ fontSize: '0.9rem', marginTop: '1rem' }}>
              Elastography: stiffer tissue (e.g. tumour) = faster shear wave speed → non-invasive stiffness map.
            </p>
          </div>

        </div>

        {/* 6.6 Quantum - Full Width */}
        <div className="card app-card" style={{ marginTop: '2rem', width: '100%' }}>
          <h3 style={{ textAlign: 'center' }}>⚛️ Quantum Mechanics — The Deep Connection</h3>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', justifyContent: 'center', margin: '2rem 0' }}>
            <div style={{ flex: 1, minWidth: '300px', textAlign: 'center' }}>
              <h4>Schrödinger Equation (Free Particle)</h4>
              <MathDisplay block math="i\hbar \frac{\partial \psi}{\partial t} = -\frac{\hbar^2}{2m}\frac{\partial^2 \psi}{\partial x^2}" />
            </div>
            <div style={{ flex: 1, minWidth: '300px', textAlign: 'center' }}>
              <h4>Particle-in-a-box Energy Levels</h4>
              <MathDisplay block math="E_n = \frac{n^2 \pi^2 \hbar^2}{2mL^2}, \quad n = 1, 2, 3, \ldots" />
            </div>
          </div>
          <SimQuantum />
          <p style={{ fontSize: '1.2rem', textAlign: 'center', fontStyle: 'italic', color: 'var(--accent-gold)', marginTop: '2rem', padding: '0 2rem' }}>
            "The vibrating string was one of the key conceptual precursors to quantum mechanics — the quantisation of energy levels arises for exactly the same reason as the harmonic series."
          </p>
        </div>
      </div>
    </section>
  );
};

// Mini-simulations
const SimGuitar = () => {
  return (
    <div style={{ height: '150px', background: '#050810', borderRadius: '8px', display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative' }}>
      {[...Array(6)].map((_, i) => (
        <div key={i} style={{ height: `${1 + i*0.5}px`, background: 'rgba(255,255,255,0.6)', margin: '8px 0', cursor: 'pointer', transition: 'all 0.1s' }}
          onPointerEnter={(e) => {
            const target = e.target as HTMLElement;
            target.style.transform = 'scaleY(5)';
            target.style.background = 'var(--accent-gold)';
            setTimeout(() => { target.style.transform = 'scaleY(1)'; target.style.background = 'rgba(255,255,255,0.6)'; }, 150);
          }}
        />
      ))}
      <div style={{ position: 'absolute', right: '10px', bottom: '10px', fontSize: '0.8rem', opacity: 0.5 }}>Hover to pluck</div>
    </div>
  );
};

const SimSeismic = () => {
  return (
    <div style={{ height: '150px', background: '#050810', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
      <div style={{ width: '100px', height: '100px', borderRadius: '50%', border: '2px solid rgba(255,100,100,0.5)', position: 'relative' }}>
        <div style={{ position: 'absolute', top: '20px', left: '20px', width: '10px', height: '10px', background: 'red', borderRadius: '50%' }}>
          <div className="wave-ripple" style={{ position: 'absolute', top: '-25px', left: '-25px', width: '60px', height: '60px', border: '1px solid yellow', borderRadius: '50%', animation: 'ripple 2s infinite linear' }} />
        </div>
      </div>
      <style>{`
        @keyframes ripple { 0% { transform: scale(0.1); opacity: 1; } 100% { transform: scale(3); opacity: 0; } }
      `}</style>
    </div>
  );
};

const SimTelecom = () => {
  return (
    <div style={{ height: '150px', background: '#050810', borderRadius: '8px', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
      <div style={{ width: '100%', height: '4px', background: 'var(--accent-blue)' }} />
      <div style={{ position: 'absolute', width: '20px', height: '20px', background: 'var(--accent-gold)', borderRadius: '50%', left: '0', animation: 'pulseTravel 3s infinite alternate ease-in-out' }} />
      <style>{`
        @keyframes pulseTravel { 0% { left: 0%; transform: scale(1); } 50% { transform: scale(1.5); } 100% { left: calc(100% - 20px); transform: scale(1); } }
      `}</style>
    </div>
  );
};

const SimBridge = () => {
  const [freq, setFreq] = useState(50);
  const danger = Math.abs(freq - 80) < 10;
  return (
    <div style={{ background: '#050810', borderRadius: '8px', padding: '1rem', textAlign: 'center' }}>
      <input type="range" min="10" max="150" value={freq} onChange={(e)=>setFreq(Number(e.target.value))} />
      <div style={{ color: danger ? 'red' : 'white', fontWeight: 'bold', marginTop: '10px', transition: '0.3s' }}>
        {danger ? '⚠️ RESONANCE DANGER' : 'Stable'}
      </div>
      <div style={{ marginTop: '20px', height: '5px', background: 'gray', position: 'relative', animation: danger ? 'shake 0.1s infinite' : 'none' }} />
      <style>{`
        @keyframes shake { 0% { top: -10px; } 50% { top: 10px; } 100% { top: -10px; } }
      `}</style>
    </div>
  );
};

const SimUltrasound = () => {
  return (
    <div style={{ height: '150px', background: '#050810', borderRadius: '8px', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', right: 0, background: 'rgba(0, 229, 255, 0.2)' }} />
      <div style={{ position: 'absolute', top: '50%', left: '0', width: '5px', height: '20px', background: 'white', animation: 'echo 2s infinite' }} />
      <style>{`
        @keyframes echo { 
          0% { left: 0%; opacity: 1; } 
          50% { left: 50%; opacity: 1; height: 40px; background: var(--accent-gold); } 
          100% { left: 0%; opacity: 0; } 
        }
      `}</style>
      <div style={{ position: 'absolute', top: '10px', left: '10px', fontSize: '0.8rem' }}>Soft Tissue (v ~ 1540 m/s)</div>
      <div style={{ position: 'absolute', top: '10px', right: '10px', fontSize: '0.8rem' }}>Bone/Tumor (Faster v)</div>
    </div>
  );
};

const SimQuantum = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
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
      const w = canvas.width;
      const h = canvas.height;
      
      // Draw mid divider
      ctx.beginPath();
      ctx.moveTo(w/2, 0);
      ctx.lineTo(w/2, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.stroke();

      // String n=3
      ctx.beginPath();
      ctx.moveTo(0, h/2);
      for(let x=0; x<=w/2; x++) {
        const y = 40 * Math.sin(3 * Math.PI * x / (w/2)) * Math.cos(time);
        ctx.lineTo(x, h/2 - y);
      }
      ctx.strokeStyle = 'var(--accent-blue)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Quantum Wavefunction n=3 (probability density |psi|^2)
      ctx.beginPath();
      ctx.moveTo(w/2, h);
      for(let x=w/2; x<=w; x++) {
        // |psi|^2 = sin^2(n pi x / L)
        const psi = Math.sin(3 * Math.PI * (x - w/2) / (w/2));
        const y = 80 * (psi * psi); 
        ctx.lineTo(x, h - y);
      }
      ctx.fillStyle = 'rgba(255, 215, 0, 0.4)';
      ctx.fill();
      ctx.strokeStyle = 'var(--accent-gold)';
      ctx.stroke();

      animationId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationId);
  }, []);

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 2rem', color: 'var(--text-color)', opacity: 0.8, fontSize: '0.9rem' }}>
        <span>String Harmonic (Displacement u)</span>
        <span>Quantum Particle (Probability Density |ψ|²)</span>
      </div>
      <canvas ref={canvasRef} width={800} height={200} style={{ width: '100%', background: '#050810', borderRadius: '8px', marginTop: '0.5rem' }} />
    </div>
  );
};
