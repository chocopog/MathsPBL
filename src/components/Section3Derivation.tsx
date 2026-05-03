import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MathDisplay } from './MathDisplay';

gsap.registerPlugin(ScrollTrigger);

import { InteractiveStringBg } from './InteractiveStringBg';

export const Section3Derivation = () => {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const steps = gsap.utils.toArray('.derivation-step');
    
    steps.forEach((step: any, i) => {
      gsap.fromTo(step, 
        { opacity: 0, y: 30 },
        {
          opacity: 1, 
          y: 0,
          duration: 0.6,
          scrollTrigger: {
            trigger: step,
            start: "top bottom+=100px",
            onEnter: () => {
              // Dim previous steps
              steps.forEach((s: any, j) => {
                if (j < i) gsap.to(s, { opacity: 0.4, duration: 0.3 });
              });
            },
            onLeaveBack: () => {
              // Highlight previous steps when scrolling back
              steps.forEach((s: any, j) => {
                if (j < i) gsap.to(s, { opacity: 1, duration: 0.3 });
              });
            }
          }
        }
      );
    });
  }, []);

  return (
    <section id="derivation" ref={sectionRef} style={{ position: 'relative' }}>
      <InteractiveStringBg tension={200} density={0.02} synthType="karplus" opacity={0.15} color="#00e5ff" />
      <div className="container" style={{ maxWidth: '900px', position: 'relative', zIndex: 1 }}>
        <h2 style={{ textAlign: 'center', marginBottom: '3rem', color: 'var(--accent-gold)' }}>
          Derivation of the Wave Equation ⚡
        </h2>

        <div className="derivation-container">
          <DerivationStep 
            stepNum={1}
            math="F_{\text{net}} = T \sin\theta(x+\Delta x) - T\sin\theta(x) \approx T\left[\frac{\partial u}{\partial x}(x+\Delta x) - \frac{\partial u}{\partial x}(x)\right]"
            meaning="The net vertical force on our small string segment comes from the difference in tension angles at either end. Because the oscillations are small, sin(θ) ≈ tan(θ) = ∂u/∂x."
          />
          
          <DerivationStep 
            stepNum={2}
            math="F_{\text{net}} = T \cdot \frac{\partial^2 u}{\partial x^2} \cdot \Delta x"
            meaning="By the definition of the derivative, the difference in the first derivatives over a small distance Δx gives us the second derivative times Δx."
          />
          
          <DerivationStep 
            stepNum={3}
            math="\mu \Delta x \cdot \frac{\partial^2 u}{\partial t^2} = T \cdot \frac{\partial^2 u}{\partial x^2} \cdot \Delta x"
            meaning="Applying Newton's Second Law (F = ma). The mass is μΔx, and the vertical acceleration is ∂²u/∂t²."
          />
          
          <DerivationStep 
            stepNum={4}
            math="\mu \frac{\partial^2 u}{\partial t^2} = T \frac{\partial^2 u}{\partial x^2}"
            meaning="The length Δx cancels out from both sides, leaving a continuous equation that holds at every point on the string."
          />

          <div className="derivation-step card" style={{ 
            marginTop: '3rem', 
            border: '2px solid var(--accent-gold)', 
            boxShadow: '0 0 20px rgba(255, 215, 0, 0.3)',
            textAlign: 'center' 
          }}>
            <h3 style={{ color: 'var(--accent-gold)', letterSpacing: '2px' }}>THE WAVE EQUATION</h3>
            <div style={{ fontSize: '1.5rem', margin: '2rem 0' }}>
              <MathDisplay block math="\frac{\partial^2 u}{\partial t^2} = v^2 \frac{\partial^2 u}{\partial x^2} \qquad \text{where} \quad v = \sqrt{\frac{T}{\mu}}" />
            </div>
            <p style={{ fontSize: '1.1rem', fontStyle: 'italic' }}>
              Physical meaning: The speed of the wave <MathDisplay math="v = \sqrt{T/\mu}" /> is a competition between the restoring force (Tension, makes it faster) and inertia (Mass density, makes it slower).
            </p>
          </div>
        </div>

        <Simulation1WaveSpeed />

      </div>
    </section>
  );
};

const DerivationStep = ({ stepNum, math, meaning }: { stepNum: number, math: string, meaning: string }) => {
  const [expanded, setExpanded] = useState(false);
  
  return (
    <div className="derivation-step" style={{ marginBottom: '2rem', transition: 'opacity 0.3s' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
        <div style={{ 
          background: 'var(--accent-blue)', color: 'var(--bg-color)', 
          width: '30px', height: '30px', borderRadius: '50%', 
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          fontWeight: 'bold'
        }}>
          {stepNum}
        </div>
        <div style={{ flex: 1, padding: '1rem', background: 'var(--card-bg)', borderRadius: '8px' }}>
          <MathDisplay block math={math} />
        </div>
      </div>
      <div style={{ marginLeft: '45px' }}>
        <button 
          onClick={() => setExpanded(!expanded)} 
          style={{ background: 'none', border: 'none', color: 'var(--text-color)', opacity: 0.6, cursor: 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
        >
          {expanded ? '▼' : '▶'} What does this mean?
        </button>
        {expanded && (
          <div style={{ marginTop: '0.5rem', padding: '1rem', borderLeft: '2px solid var(--accent-blue)', fontSize: '0.95rem' }}>
            {meaning}
          </div>
        )}
      </div>
    </div>
  );
};

const Simulation1WaveSpeed = () => {
  const [tension, setTension] = useState(71); // N
  const [density, setDensity] = useState(0.0046); // kg/m
  const [audioOn, setAudioOn] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);

  const v = Math.sqrt(tension / density);

  useEffect(() => {
    if (audioOn) {
      if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.value = v * (110 / 124.3);
      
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
      const newF = v * (110 / 124.3);
      oscRef.current.frequency.setTargetAtTime(newF, audioCtxRef.current.currentTime, 0.05);
    }
  }, [v, audioOn]);

  // Determine color based on speed (100 to 500 range mapping to Red->Blue)
  // Let's use HSL mapping: slow (red ~0deg), fast (blue ~240deg)
  const speedNormalized = Math.max(0, Math.min(1, (v - 50) / 450));
  const hue = 240 * speedNormalized; // 0 to 240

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

      // We animate a simple standing wave whose frequency depends on wave speed v
      const L = 1; // 1 meter string
      // f = v / 2L
      const f = v / (2 * L);
      // angular freq
      const omega = 2 * Math.PI * f;
      // time step scaled down for visual purposes
      time += 0.002;

      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      
      const amplitude = 30;
      for (let x = 0; x <= width; x++) {
        // u(x,t) = A * sin(pi * x / width) * cos(omega * t)
        const y = amplitude * Math.sin(Math.PI * x / width) * Math.cos(omega * time);
        ctx.lineTo(x, height / 2 - y);
      }
      
      ctx.strokeStyle = `hsl(${hue}, 100%, 60%)`;
      ctx.lineWidth = 4;
      ctx.shadowBlur = 10;
      ctx.shadowColor = `hsl(${hue}, 100%, 60%)`;
      ctx.stroke();

      animationId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationId);
  }, [v, hue]);

  return (
    <div className="card" style={{ marginTop: '4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3 style={{ margin: 0 }}>🎛️ Simulation 1: Wave Speed Lab</h3>
        <button 
          className="btn-primary" 
          onClick={() => setAudioOn(!audioOn)}
          style={{ background: audioOn ? 'var(--accent-gold)' : 'var(--accent-blue)', color: audioOn ? '#000' : '#fff' }}
        >
          {audioOn ? '🔊 Sound On' : '🔈 Sound Off'}
        </button>
      </div>
      
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
        <div style={{ flex: '1', minWidth: '250px' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>
              Tension (T) = {tension} N
            </label>
            <input 
              type="range" min="10" max="300" step="1" 
              value={tension} onChange={(e) => setTension(Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>
              Linear Mass Density (μ) = {density.toFixed(4)} kg/m
            </label>
            <input 
              type="range" min="0.001" max="0.02" step="0.0001" 
              value={density} onChange={(e) => setDensity(Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>

          <div style={{ padding: '1rem', background: 'rgba(0,0,0,0.3)', borderRadius: '8px', borderLeft: `4px solid hsl(${hue}, 100%, 60%)` }}>
            <div style={{ fontSize: '1.2rem', fontFamily: 'var(--font-mono)' }}>
              v = {v.toFixed(1)} m/s
            </div>
            <div style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
              Speed Gauge:
              <div style={{ width: '100%', height: '10px', background: 'linear-gradient(to right, red, yellow, green, cyan, blue)', borderRadius: '5px', position: 'relative', marginTop: '5px' }}>
                <div style={{ 
                  position: 'absolute', top: '-5px', width: '4px', height: '20px', background: 'white', 
                  left: `${speedNormalized * 100}%`, transition: 'left 0.1s' 
                }} />
              </div>
            </div>
          </div>
        </div>

        <div style={{ flex: '2', minWidth: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <canvas ref={canvasRef} width={500} height={150} style={{ width: '100%', background: 'var(--bg-color)', borderRadius: '8px' }} />
          <div style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--accent-gold)' }}>
            <strong>Guitar String Callout:</strong><br/>
            T = 71 N, μ = 0.0046 kg/m → v ≈ 124.3 m/s → f = 110 Hz (Open A string)
          </div>
        </div>
      </div>
    </div>
  );
}
