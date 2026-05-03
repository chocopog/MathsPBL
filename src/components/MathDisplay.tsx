import React, { useEffect, useRef } from 'react';
import katex from 'katex';

interface MathDisplayProps {
  math: string;
  block?: boolean;
  className?: string;
}

export const MathDisplay: React.FC<MathDisplayProps> = ({ math, block = false, className = '' }) => {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      katex.render(math, containerRef.current, {
        displayMode: block,
        throwOnError: false,
        strict: false,
        trust: true,
      });
    }
  }, [math, block]);

  return <span ref={containerRef} className={`math-display ${className}`} />;
};
