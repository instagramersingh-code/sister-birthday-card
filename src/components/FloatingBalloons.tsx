import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Balloon } from '../types';
import { playPopSound } from '../utils/audio';

interface FloatingBalloonsProps {
  colors: string[];
  onBalloonPop?: (color: string) => void;
  balloonCount?: number;
}

export default function FloatingBalloons({
  colors,
  onBalloonPop,
  balloonCount = 18,
}: FloatingBalloonsProps) {
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const idCounter = useRef(0);

  // Generate a random balloon
  const createRandomBalloon = (yStartRelative = false): Balloon => {
    idCounter.current += 1;
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    
    return {
      id: `balloon-${idCounter.current}-${Math.random().toString(36).substr(2, 4)}`,
      x: Math.random() * 90 + 5, // Range: 5% to 95%
      size: Math.random() * 28 + 45, // Size: 45px to 73px
      color: randomColor,
      // Randomizer so some float faster, some slower
      speed: Math.random() * 12 + 14, // 14 to 26 seconds
      swaySpeed: Math.random() * 4 + 3, // 3 to 7 seconds
      swayAmount: Math.random() * 5 + 3, // 3% to 8% sway
      shapeKey: Math.random() > 0.82 ? 1 : 0, // 18% chance of heart balloon!
    };
  };

  // Seed initial balloons
  useEffect(() => {
    const list: Balloon[] = [];
    for (let i = 0; i < balloonCount; i++) {
      list.push(createRandomBalloon());
    }
    setBalloons(list);
  }, [colors, balloonCount]);

  // Handle click on balloon (pop!)
  const handlePop = (id: string, color: string) => {
    playPopSound();
    
    // Notify parent for confetti trigger
    if (onBalloonPop) {
      onBalloonPop(color);
    }

    // Replace the popped balloon with a brand new one starting from below
    setBalloons((prev) =>
      prev.map((b) => (b.id === id ? createRandomBalloon() : b))
    );
  };

  // If a balloon finishes its animation cycle seamlessly, we let Framer Motion handle looping or manually recycle.
  // Using Framer Motion's repeat: Infinity is high performance. Let's make sure that if theme changes, we refresh colors safely.

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-10 select-none">
      <AnimatePresence>
        {balloons.map((balloon) => (
          <motion.div
            key={balloon.id}
            className="absolute cursor-pointer pointer-events-auto"
            style={{
              width: balloon.size,
              height: balloon.size * 1.5,
              bottom: -150, // start below screen
            }}
            initial={{ y: 200, x: `${balloon.x}%`, opacity: 0 }}
            animate={{
              y: -window.innerHeight - 300,
              x: [
                `${balloon.x}%`,
                `${balloon.x - balloon.swayAmount}%`,
                `${balloon.x + balloon.swayAmount}%`,
                `${balloon.x}%`,
              ],
              opacity: [0, 1, 1, 0.9, 0],
            }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{
              y: {
                duration: balloon.speed,
                ease: 'linear',
                repeat: Infinity,
                // Offset start to cascade current screens
                delay: Math.random() * -18, // tricks motion into starting mid-way
              },
              x: {
                duration: balloon.swaySpeed,
                ease: 'easeInOut',
                repeat: Infinity,
              },
              opacity: {
                duration: balloon.speed,
                ease: 'linear',
                repeat: Infinity,
                delay: Math.random() * -18,
              },
            }}
            whileHover={{ scale: 1.12, y: -5 }}
            onClick={() => handlePop(balloon.id, balloon.color)}
          >
            {/* SVG Balloon */}
            <svg
              viewBox="0 0 100 200"
              width="100%"
              height="100%"
              className="drop-shadow-md hover:drop-shadow-xl transition-all duration-300"
            >
              <defs>
                {/* Radial gradient for realistic glossy 3D lighting */}
                <radialGradient id={`grad-${balloon.id}`} cx="35%" cy="30%" r="60%" fx="30%" fy="30%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.6" />
                  <stop offset="25%" stopColor={balloon.color} stopOpacity="1" />
                  <stop offset="100%" stopColor={balloon.color} stopOpacity="0.85" />
                </radialGradient>
                
                {/* Dark shadowed gradient for string/base */}
                <linearGradient id={`string-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#d1d5db" />
                  <stop offset="100%" stopColor="#9ca3af" />
                </linearGradient>
              </defs>

              {/* Balloon Body: Standard Oval Balloon or Heart Balloon */}
              {balloon.shapeKey === 1 ? (
                // Heart shape balloon!
                <path
                  d="M 50, 90 
                     C 10, 50, 0, 10, 50, 0 
                     C 100, 10, 90, 50, 50, 90 Z"
                  fill={`url(#grad-${balloon.id})`}
                  className="transition-colors duration-500"
                />
              ) : (
                // Classic teardrop oval balloon
                <path
                  d="M 50, 5 C 18, 5, 5, 30, 5, 52 C 5, 75, 23, 90, 50, 90 C 77, 90, 95, 75, 95, 52 C 95, 30, 82, 5, 50, 5 Z"
                  fill={`url(#grad-${balloon.id})`}
                  className="transition-colors duration-500"
                />
              )}

              {/* Balloon tie / knot triangle at base */}
              <polygon
                points="45,90 55,90 50,97"
                fill={balloon.color}
                opacity="0.9"
                stroke={balloon.color}
                strokeWidth="1"
              />

              {/* Highlight flare on the top left */}
              <ellipse
                cx="35"
                cy="30"
                rx="8"
                ry="13"
                fill="#ffffff"
                opacity="0.35"
                transform="rotate(-15 35 30)"
              />

              {/* Curly balloon String */}
              <path
                d="M 50, 96 Q 42, 115 50, 132 Q 58, 149 48, 166 T 50, 198"
                fill="none"
                stroke="url(#string-grad)"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.75"
              />

              {/* Inside details overlay - "HBD" or a small white heart on heart balloons */}
              {balloon.shapeKey === 1 ? (
                <path
                  d="M 50, 48 C 42, 40, 36, 46, 50, 58 C 64, 46, 58, 40, 50, 48 Z"
                  fill="#ffffff"
                  opacity="0.4"
                />
              ) : (
                <text
                  x="50"
                  y="55"
                  fill="#ffffff"
                  fontSize="12"
                  fontWeight="bold"
                  textAnchor="middle"
                  opacity="0.25"
                  className="font-sans tracking-wide"
                >
                  HBD
                </text>
              )}
            </svg>
          </motion.div>
        ))}
      </AnimatePresence>
      
      {/* Floating Sparkle symbols or mini stars from bottom */}
      <div className="absolute inset-x-0 bottom-0 top-0 pointer-events-none overflow-hidden select-none">
        {[20, 40, 60, 80].map((leftVal, i) => (
          <motion.span
            key={`sparkly-${i}`}
            className="absolute text-yellow-300 font-bold opacity-30 text-xl"
            style={{ left: `${leftVal}%`, bottom: -40 }}
            animate={{
              y: -window.innerHeight - 200,
              rotate: [0, 180, 360],
              opacity: [0, 0.4, 0.4, 0],
            }}
            transition={{
              duration: 10 + i * 3,
              ease: 'linear',
              repeat: Infinity,
              delay: i * 2,
            }}
          >
            ✨
          </motion.span>
        ))}
      </div>
    </div>
  );
}
