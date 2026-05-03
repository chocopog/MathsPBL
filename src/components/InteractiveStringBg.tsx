import React, { useRef, useEffect } from 'react';

interface InteractiveStringBgProps {
  tension?: number;
  density?: number;
  synthType?: string; 
  color?: string;
  damping?: number;
  opacity?: number;
  height?: string;
}

let audioCtx: AudioContext | null = null;
let workletLoaded = false;

const initAudioAndWorklet = async () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    await audioCtx.resume();
  }
  if (!workletLoaded) {
    try {
      await audioCtx.audioWorklet.addModule(import.meta.env.BASE_URL + 'string-worklet.js');
      workletLoaded = true;
    } catch (e) {
      console.error("Failed to load audio worklet", e);
    }
  }
  return audioCtx;
};

export const InteractiveStringBg: React.FC<InteractiveStringBgProps> = ({
  tension = 100,
  density = 0.01,
  color = '#00e5ff',
  damping = 0.995,
  opacity = 1.0,
  height = '100%'
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const workletNodeRef = useRef<AudioWorkletNode | null>(null);
  
  // This stores the visual state received from the audio thread
  const stringStateRef = useRef<number[]>(new Array(100).fill(0));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
    let canvasHeight = canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;

    let animationFrameId: number;

    const render = () => {
      ctx.clearRect(0, 0, width, canvasHeight);

      const u = stringStateRef.current;
      const numPoints = u.length;
      const spacing = width / (numPoints - 1);

      ctx.beginPath();
      ctx.moveTo(0, canvasHeight / 2 + u[0]);
      for (let i = 1; i < numPoints; i++) {
        ctx.lineTo(i * spacing, canvasHeight / 2 + u[i]);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.globalAlpha = opacity;
      ctx.shadowBlur = 15;
      ctx.shadowColor = color;
      ctx.stroke();
      ctx.globalAlpha = 1.0;

      animationFrameId = requestAnimationFrame(render);
    };

    const handleResize = () => {
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      canvasHeight = canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
    };

    const pluck = async (x: number, y: number, isMoveEvent: boolean) => {
      const ac = await initAudioAndWorklet();
      
      if (!workletNodeRef.current && workletLoaded) {
        const node = new AudioWorkletNode(ac, 'string-worklet');
        node.connect(ac.destination);
        
        node.port.onmessage = (event) => {
          if (event.data.type === 'state') {
            stringStateRef.current = event.data.u;
          }
        };
        
        node.port.postMessage({
          type: 'init',
          tension,
          density,
          damping: 0.99998 // strictly audio-rate damping
        });
        
        workletNodeRef.current = node;
      }

      if (workletNodeRef.current) {
        const pluckRatio = x / width;
        const amplitude = y - canvasHeight / 2;
        workletNodeRef.current.port.postMessage({
          type: 'pluck',
          pluckRatio,
          amplitude
        });
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pluck(e.clientX - rect.left, e.clientY - rect.top, false);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.buttons > 0) {
        const rect = canvas.getBoundingClientRect();
        pluck(e.clientX - rect.left, e.clientY - rect.top, true);
      }
    };

    window.addEventListener('resize', handleResize);
    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      if (workletNodeRef.current) {
        workletNodeRef.current.disconnect();
      }
    };
  }, [tension, density, color, opacity]);

  return (
    <canvas 
      ref={canvasRef} 
      style={{ 
        position: 'absolute', 
        top: 0, 
        left: 0, 
        width: '100%', 
        height: height, 
        cursor: 'pointer', 
        zIndex: 0 
      }}
    />
  );
};
