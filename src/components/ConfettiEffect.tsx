import { useEffect, useRef } from 'react';
import { ConfettiParticle } from '../types';

interface ConfettiEffectProps {
  burstTrigger: number; // Increment this to trigger a burst
  triggerX?: number; // Origin X (0 to 1 percentage or pixel)
  triggerY?: number; // Origin Y (0 to 1 percentage or pixel)
  burstColor?: string; // Optional custom color focus
}

export default function ConfettiEffect({
  burstTrigger,
  triggerX,
  triggerY,
  burstColor,
}: ConfettiEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);
  const animationFrameRef = useRef<number | null>(null);

  const colors = [
    '#f43f5e', '#fb7185', '#ec4899', '#d946ef', '#a855f7', '#8b5cf6',
    '#6366f1', '#3b82f6', '#0ea5e9', '#06b6d4', '#14b8a6', '#10b981',
    '#22c55e', '#84cc16', '#eab308', '#f97316', '#ff2e63', '#00adb5'
  ];

  // Spawn confetti particles at a specific position
  const spawnConfetti = (centerX: number, centerY: number, count = 25) => {
    const list: ConfettiParticle[] = [];
    const colorOptions = burstColor ? [burstColor, '#ffffff', '#ffffff'] : colors;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = Math.random() * 6 + 4; // Velocity magnitude
      
      list.push({
        id: `${Date.now()}-${Math.random()}`,
        x: centerX,
        y: centerY,
        color: colorOptions[Math.floor(Math.random() * colorOptions.length)],
        size: Math.random() * 5 + 6, // 6px to 11px
        angle: angle,
        velocity: velocity,
      });
    }

    particlesRef.current = [...particlesRef.current, ...list].slice(0, 180); // limit count for CPU
  };

  // Spark burst whenever trigger changes
  useEffect(() => {
    if (burstTrigger === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    
    // Determine origin coordinates
    let spawnX = rect.width / 2;
    let spawnY = rect.height / 2;

    if (triggerX !== undefined && triggerY !== undefined) {
      if (triggerX <= 1.1 && triggerY <= 1.1) {
        // Percentage coordinates
        spawnX = triggerX * rect.width;
        spawnY = triggerY * rect.height;
      } else {
        // Absolute pixel coordinates
        spawnX = triggerX;
        spawnY = triggerY;
      }
    }

    // Spawn 32 particles for standard burst
    spawnConfetti(spawnX, spawnY, 32);

  }, [burstTrigger]);

  // High performance Canvas Draw and update Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set dimensions with device pixel ratio
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const updateAndRender = () => {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      const activeParticles = particlesRef.current;
      const remaining: ConfettiParticle[] = [];

      for (let i = 0; i < activeParticles.length; i++) {
        const p = activeParticles[i];
        
        // Physics logic: update x, y with gravity
        const dx = Math.cos(p.angle) * p.velocity;
        const dy = Math.sin(p.angle) * p.velocity + 0.18; // 0.18 is gravity fall factor

        p.x += dx;
        p.y += dy;
        p.velocity *= 0.96; // air drag resistance
        p.angle += 0.05; // tiny spin

        // Draw particle (squares or rotated triangles)
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        
        // Randomly draw square or small diamond
        if (i % 2 === 0) {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -p.size / 2);
          ctx.lineTo(p.size / 2, 0);
          ctx.lineTo(0, p.size / 2);
          ctx.lineTo(-p.size / 2, 0);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Keep particle if it's within bounds and has some velocity or isn't completely static
        if (p.y < rect.height + 20 && p.x > -20 && p.x < rect.width + 20) {
          remaining.push(p);
        }
      }

      particlesRef.current = remaining;
      animationFrameRef.current = requestAnimationFrame(updateAndRender);
    };

    updateAndRender();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-30 opacity-90"
      style={{ mixBlendMode: 'screen' }}
    />
  );
}
