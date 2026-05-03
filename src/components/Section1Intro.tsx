import React, { useEffect, useRef } from 'react';
import { MathDisplay } from './MathDisplay';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

import { InteractiveStringBg } from './InteractiveStringBg';

export const Section1Intro = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    
    // Animate timeline nodes
    gsap.fromTo(
      ".timeline-node",
      { opacity: 0, y: 50 },
      {
        opacity: 1, y: 0,
        duration: 0.8,
        stagger: 0.2,
        scrollTrigger: {
          trigger: timelineRef.current,
          start: "top bottom+=100px",
        }
      }
    );

    // Callout box draw
    gsap.fromTo(
      ".intro-callout",
      { width: 0, opacity: 0 },
      {
        width: '100%',
        opacity: 1,
        duration: 1.5,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".intro-callout",
          start: "top bottom+=100px",
        }
      }
    );
  }, []);

  return (
    <section id="intro" ref={sectionRef} style={{ position: 'relative' }}>
      <InteractiveStringBg tension={80} density={0.015} synthType="oscillator" opacity={0.2} color="#ffd700" />
      <div className="container" style={{ maxWidth: '800px', position: 'relative', zIndex: 1 }}>
        <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>Abstract & Introduction</h2>
        
        <div ref={timelineRef} className="timeline" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4rem', position: 'relative' }}>
          <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '2px', background: 'var(--accent-blue)', zIndex: 0 }} />
          {[
            { year: '500 BCE', name: 'Pythagoras', desc: 'Harmonics' },
            { year: '1747', name: "d'Alembert", desc: 'Wave Equation' },
            { year: '1750s', name: 'Euler, Bernoulli', desc: 'Modes' },
            { year: 'Modern', name: 'Quantum', desc: 'Wavefunctions' }
          ].map((item, i) => (
            <div key={i} className="timeline-node card" style={{ zIndex: 1, padding: '1rem', textAlign: 'center', width: '22%' }}>
              <div style={{ fontWeight: 'bold', color: 'var(--accent-gold)' }}>{item.year}</div>
              <div>{item.name}</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>{item.desc}</div>
            </div>
          ))}
        </div>

        <div className="intro-callout card" style={{ borderLeft: '4px solid var(--accent-gold)', marginBottom: '4rem', overflow: 'hidden' }}>
          <p style={{ fontSize: '1.2rem', fontStyle: 'italic' }}>
            "The wave equation derived from a vibrating string is the same equation that governs electromagnetic waves, sound waves, quantum wavefunctions, and gravitational waves. Understanding one unlocks them all."
          </p>
        </div>

        <div className="card" style={{ textAlign: 'center' }}>
          <h3>The Transverse Displacement</h3>
          <p>
            We define the vertical position of the string at horizontal position <MathDisplay math="x" /> and time <MathDisplay math="t" /> as <MathDisplay math="u(x, t)" />.
          </p>
          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
            {/* Animated SVG representation of u(x,t) */}
            <svg width="400" height="200" viewBox="0 0 400 200">
              <path 
                d="M 50 100 Q 150 100, 200 50 T 350 100" 
                fill="none" 
                stroke="var(--accent-blue)" 
                strokeWidth="4" 
              >
                <animate attributeName="d" 
                  values="M 50 100 Q 150 100, 200 50 T 350 100; M 50 100 Q 150 100, 200 150 T 350 100; M 50 100 Q 150 100, 200 50 T 350 100" 
                  dur="4s" 
                  repeatCount="indefinite" 
                />
              </path>
              {/* x-axis */}
              <line x1="30" y1="100" x2="370" y2="100" stroke="white" strokeOpacity="0.3" strokeDasharray="5,5" />
              {/* Point on string */}
              <circle cx="125" cy="85" r="6" fill="var(--accent-gold)">
                <animate attributeName="cy" values="85;115;85" dur="4s" repeatCount="indefinite" />
              </circle>
              {/* u(x,t) label */}
              <text x="135" y="75" fill="var(--accent-gold)" fontFamily="var(--font-mono)">
                <animate attributeName="y" values="75;135;75" dur="4s" repeatCount="indefinite" />
                u(x,t)
              </text>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};
