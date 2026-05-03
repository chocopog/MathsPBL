import React from 'react';

import { InteractiveStringBg } from './InteractiveStringBg';

export const Section9Conclusion = () => {
  return (
    <section id="conclusion" style={{ position: 'relative', minHeight: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <InteractiveStringBg tension={60} density={0.01} synthType="oscillator" opacity={0.3} color="#ffffff" />
      <div className="container" style={{ maxWidth: '800px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
        
        {/* Animated thread graphic */}
        <div style={{ height: '150px', position: 'relative', marginBottom: '2rem' }}>
          <svg viewBox="0 0 800 150" style={{ width: '100%', height: '100%' }}>
            <path 
              d="M 100 75 Q 400 150, 700 75" 
              fill="none" stroke="var(--accent-blue)" strokeWidth="2" strokeDasharray="5,5" 
            />
            <path 
              d="M 100 75 Q 400 0, 700 75" 
              fill="none" stroke="var(--accent-gold)" strokeWidth="2" strokeDasharray="5,5" 
            />
            <circle cx="400" cy="75" r="8" fill="var(--text-color)" />
            <text x="400" y="55" fill="var(--text-color)" textAnchor="middle" fontSize="12" letterSpacing="2">THE VIBRATING STRING</text>
            <text x="100" y="95" fill="var(--accent-blue)" textAnchor="middle" fontSize="10">MUSIC & SEISMOLOGY</text>
            <text x="700" y="95" fill="var(--accent-gold)" textAnchor="middle" fontSize="10">QUANTUM & TELECOM</text>
          </svg>
        </div>

        <blockquote style={{ fontSize: '1.8rem', fontFamily: 'var(--font-heading)', fontStyle: 'italic', color: 'var(--accent-gold)', lineHeight: '1.6', marginBottom: '3rem' }}>
          "Every time you hear music, feel the Earth tremble, use your phone, or undergo an ultrasound scan, the wave equation is at work. The humble vibrating string has given us a window into the mathematical heart of reality."
        </blockquote>
        
        <div style={{ marginTop: '2rem' }}>
          <button className="btn-primary" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            Return to Top
          </button>
        </div>
        
        <div style={{ marginTop: '4rem', opacity: 0.5, fontSize: '0.8rem' }}>
          Created for interactive educational purposes.
        </div>
      </div>
    </section>
  );
};
