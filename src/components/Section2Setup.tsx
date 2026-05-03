import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Ruler, Anchor, Waves, Weight, Wind } from 'lucide-react';
import { MathDisplay } from './MathDisplay';

gsap.registerPlugin(ScrollTrigger);

export const Section2Setup = () => {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    // Flip animation for assumption cards
    gsap.fromTo(
      ".assumption-card",
      { rotateY: 90, opacity: 0 },
      {
        rotateY: 0,
        opacity: 1,
        duration: 0.8,
        stagger: 0.15,
        ease: "back.out(1.7)",
        scrollTrigger: {
          trigger: ".assumptions-grid",
          start: "top bottom+=100px",
        }
      }
    );

    // Table rows animation
    gsap.fromTo(
      ".data-row",
      { x: -50, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 0.5,
        stagger: 0.1,
        scrollTrigger: {
          trigger: ".data-table",
          start: "top bottom+=100px",
        }
      }
    );
  }, []);

  const assumptions = [
    { icon: <Ruler size={32}/>, title: "Flexibility", desc: "No bending resistance" },
    { icon: <Anchor size={32}/>, title: "Constant Tension", desc: "Hooke's Law, T is constant" },
    { icon: <Waves size={32}/>, title: "Small Oscillations", desc: <MathDisplay math="|\\partial u/\\partial x| \\ll 1"/> },
    { icon: <Weight size={32}/>, title: "Uniform Density", desc: "Linear mass density μ in kg/m" },
    { icon: <Wind size={32}/>, title: "No External Forces", desc: "Gravity and air resistance neglected" },
  ];

  return (
    <section id="setup" ref={sectionRef}>
      <div className="container">
        <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>Physical Setup & Assumptions</h2>
        
        <div className="assumptions-grid" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '5rem' }}>
          {assumptions.map((item, i) => (
            <div key={i} className="assumption-card card" style={{ width: '200px', textAlign: 'center', perspective: '1000px' }}>
              <div style={{ color: 'var(--accent-blue)', marginBottom: '1rem' }}>{item.icon}</div>
              <h4 style={{ color: 'var(--accent-gold)' }}>{item.title}</h4>
              <p style={{ fontSize: '0.9rem' }}>{item.desc}</p>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '4rem', alignItems: 'flex-start', flexWrap: 'wrap', justifyContent: 'center' }}>
          
          {/* Interactive String Element Diagram */}
          <div className="card diagram-card" style={{ flex: '1', minWidth: '300px', textAlign: 'center' }}>
            <h3>Infinitesimal Segment <MathDisplay math="\Delta x" /></h3>
            <svg viewBox="0 0 400 300" style={{ width: '100%', maxWidth: '400px' }}>
              {/* Grid background */}
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1"/>
              </pattern>
              <rect width="400" height="300" fill="url(#grid)" />
              
              {/* String segment */}
              <path d="M 100 200 Q 200 100, 300 150" fill="none" stroke="var(--accent-blue)" strokeWidth="6" />
              
              {/* Tension Vectors */}
              <g className="tension-vector">
                <line x1="100" y1="200" x2="40" y2="260" stroke="var(--accent-gold)" strokeWidth="3" markerEnd="url(#arrowhead)"/>
                <text x="50" y="270" fill="var(--accent-gold)" fontFamily="var(--font-mono)">T</text>
                <text x="110" y="220" fill="white" fontFamily="var(--font-mono)">θ(x)</text>
              </g>

              <g className="tension-vector">
                <line x1="300" y1="150" x2="360" y2="120" stroke="var(--accent-gold)" strokeWidth="3" markerEnd="url(#arrowhead)"/>
                <text x="365" y="115" fill="var(--accent-gold)" fontFamily="var(--font-mono)">T</text>
                <text x="250" y="140" fill="white" fontFamily="var(--font-mono)">θ(x+Δx)</text>
              </g>

              {/* dx indicator */}
              <line x1="100" y1="250" x2="300" y2="250" stroke="white" strokeWidth="1" strokeDasharray="4,4"/>
              <line x1="100" y1="245" x2="100" y2="255" stroke="white" strokeWidth="2"/>
              <line x1="300" y1="245" x2="300" y2="255" stroke="white" strokeWidth="2"/>
              <text x="190" y="270" fill="white" fontFamily="var(--font-mono)">Δx</text>

              <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                  <polygon points="0 0, 10 3.5, 0 7" fill="var(--accent-gold)" />
                </marker>
              </defs>
            </svg>
          </div>

          {/* Table 1 */}
          <div className="card data-table" style={{ flex: '1', minWidth: '350px' }}>
            <h3>Physical Quantities</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--accent-gold)' }}>
                  <th style={{ padding: '10px' }}>Symbol</th>
                  <th style={{ padding: '10px' }}>Quantity</th>
                  <th style={{ padding: '10px' }}>Unit</th>
                  <th style={{ padding: '10px' }}>Typical Value</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { sym: 'T', q: 'Tension', u: 'N', val: '50–200 N' },
                  { sym: '\\mu', q: 'Linear mass density', u: 'kg/m', val: '0.001–0.01 kg/m' },
                  { sym: 'L', q: 'String length', u: 'm', val: '0.3–1.0 m' },
                  { sym: 'v', q: 'Wave speed', u: 'm/s', val: '100–500 m/s' },
                  { sym: 'f_1', q: 'Fundamental frequency', u: 'Hz', val: '82–880 Hz' },
                  { sym: 'u(x,t)', q: 'Transverse displacement', u: 'm', val: '< 0.01 m' },
                ].map((row, i) => (
                  <tr key={i} className="data-row" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <td style={{ padding: '10px', color: 'var(--accent-blue)' }}><MathDisplay math={row.sym} /></td>
                    <td style={{ padding: '10px' }}>{row.q}</td>
                    <td style={{ padding: '10px' }}>{row.u}</td>
                    <td style={{ padding: '10px', fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>{row.val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </section>
  );
};
