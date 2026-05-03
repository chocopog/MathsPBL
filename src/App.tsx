import { useEffect, useState } from 'react';
import { Section0Hero } from './components/Section0Hero';
import { Section1Intro } from './components/Section1Intro';
import { Section2Setup } from './components/Section2Setup';
import { Section3Derivation } from './components/Section3Derivation';
import { Section4Solution } from './components/Section4Solution';
import { Section5Modes } from './components/Section5Modes';
import { Section6Applications } from './components/Section6Applications';
import { Section7Advanced } from './components/Section7Advanced';
import { Section8Reference } from './components/Section8Reference';
import { Section9Conclusion } from './components/Section9Conclusion';

function App() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setScrollProgress((totalScroll / windowHeight) * 100);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <>
      <div className="progress-bar" style={{ width: `${scrollProgress}%` }} />
      
      <nav className="sticky-nav">
        <div style={{ fontWeight: 'bold', fontFamily: 'var(--font-heading)' }}>
          The Wave Equation
        </div>
        <ul className="nav-links">
          <li><a href="#hero">Start</a></li>
          <li><a href="#intro">Abstract</a></li>
          <li><a href="#derivation">Derivation</a></li>
          <li><a href="#solutions">Solutions</a></li>
          <li><a href="#modes">Modes</a></li>
          <li><a href="#applications">Applications</a></li>
          <li><a href="#reference">Reference</a></li>
        </ul>
        <button 
          className="btn-primary" 
          style={{ padding: '5px 10px', fontSize: '0.8rem' }}
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
      </nav>

      <main>
        <Section0Hero />
        <Section1Intro />
        <Section2Setup />
        <Section3Derivation />
        <Section4Solution />
        <Section5Modes />
        <Section6Applications />
        <Section7Advanced />
        <Section8Reference />
        <Section9Conclusion />
      </main>
    </>
  );
}

export default App;
