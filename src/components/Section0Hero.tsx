import React from 'react';
import { ChevronDown } from 'lucide-react';
import { InteractiveStringBg } from './InteractiveStringBg';

export const Section0Hero = () => {
  return (
    <section id="hero" style={{ padding: 0, overflow: 'hidden', height: '100vh', justifyContent: 'center', position: 'relative' }}>
      
      {/* Background Interactive String with Karplus-Strong Synthesis */}
      <InteractiveStringBg 
        tension={120} 
        density={0.015} 
        synthType="karplus" 
        color="#00e5ff" 
        damping={0.995} 
      />

      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', pointerEvents: 'none', background: 'var(--card-bg)', padding: '2rem', borderRadius: '20px' }}>
        <h1 style={{ fontSize: '4rem', letterSpacing: '2px', textShadow: '0 4px 20px rgba(0,0,0,0.5)', margin: 0 }}>
          VIBRATING STRINGS <br/>& THE WAVE EQUATION
        </h1>
        <p style={{ fontSize: '1.5rem', color: 'var(--accent-gold)', fontStyle: 'italic', marginTop: '1rem' }}>
          From Guitar Strings to Quantum Physics — The Mathematics of Waves
        </p>
      </div>
      <div className="scroll-cue" style={{ zIndex: 1 }}>
        <ChevronDown size={40} />
      </div>
    </section>
  );
};
