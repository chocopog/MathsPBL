import React from 'react';
import { MathDisplay } from './MathDisplay';

export const Section8Reference = () => {
  const equations = [
    { eq: "\\frac{\\partial^2 u}{\\partial t^2} = v^2\\frac{\\partial^2 u}{\\partial x^2}", name: "Wave Equation", desc: "Core PDE" },
    { eq: "v = \\sqrt{\\frac{T}{\\mu}}", name: "Wave Speed", desc: "From tension and density" },
    { eq: "u = f(x-vt) + g(x+vt)", name: "d'Alembert's Solution", desc: "General travelling waves" },
    { eq: "u_n = \\sin\\left(\\frac{n\\pi x}{L}\\right)\\cos(\\omega_n t)", name: "Standing Wave", desc: "nth normal mode" },
    { eq: "\\omega_n = \\frac{n\\pi v}{L}", name: "Natural Frequencies", desc: "Harmonic series" },
    { eq: "f_1 = \\frac{1}{2L}\\sqrt{\\frac{T}{\\mu}}", name: "Fundamental Frequency", desc: "Lowest mode" },
    { eq: "A_n = \\frac{2}{L}\\int_0^L u(x,0)\\sin\\left(\\frac{n\\pi x}{L}\\right)dx", name: "Fourier Coefficient", desc: "Initial displacement" },
    { eq: "E_n = \\frac{\\mu L\\omega_n^2 C_n^2}{4}", name: "Mode Energy", desc: "nth mode energy" },
    { eq: "\\frac{\\partial^2 u}{\\partial t^2} = v^2\\frac{\\partial^2 u}{\\partial x^2} - 2\\beta\\frac{\\partial u}{\\partial t}", name: "Damped Wave Equation", desc: "With energy loss" },
    { eq: "\\frac{\\partial^2 V}{\\partial t^2} = \\frac{1}{LC}\\frac{\\partial^2 V}{\\partial x^2}", name: "Transmission Line", desc: "Telecom analogue" },
    { eq: "i\\hbar\\frac{\\partial \\psi}{\\partial t} = -\\frac{\\hbar^2}{2m}\\frac{\\partial^2 \\psi}{\\partial x^2}", name: "Schrödinger Equation", desc: "Quantum wave" },
    { eq: "E_n = \\frac{n^2\\pi^2\\hbar^2}{2mL^2}", name: "Quantum Energy Levels", desc: "Particle in a box" },
    { eq: "\\frac{\\partial^2 u}{\\partial t^2} = v^2\\nabla^2 u", name: "General Wave Equation", desc: "n-dimensional" },
    { eq: "\\frac{\\partial u}{\\partial t} + 6u\\frac{\\partial u}{\\partial x} + \\frac{\\partial^3 u}{\\partial x^3} = 0", name: "KdV Equation", desc: "Soliton waves" },
  ];

  return (
    <section id="reference">
      <div className="container" style={{ maxWidth: '1000px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>Master Equation Reference Table</h2>
        
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--accent-gold)' }}>
                <th style={{ padding: '15px' }}>Equation</th>
                <th style={{ padding: '15px' }}>Name</th>
                <th style={{ padding: '15px' }}>Description</th>
              </tr>
            </thead>
            <tbody>
              {equations.map((r, i) => (
                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <td style={{ padding: '15px', color: 'var(--accent-blue)' }}>
                    <MathDisplay math={r.eq} />
                  </td>
                  <td style={{ padding: '15px', fontWeight: 'bold' }}>{r.name}</td>
                  <td style={{ padding: '15px', fontSize: '0.9rem', opacity: 0.8 }}>{r.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
