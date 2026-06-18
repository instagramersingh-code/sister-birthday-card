/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, MouseEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Volume2, VolumeX } from 'lucide-react';
import { THEMES, MESSAGES } from './data';
import FloatingBalloons from './components/FloatingBalloons';
import BirthdayCard from './components/BirthdayCard';
import ConfettiEffect from './components/ConfettiEffect';
import { playSparkleSound, startBirthdaySong, stopBirthdaySong } from './utils/audio';

export default function App() {
  // Use the gorgeous Dark Immersive Cosmic Glass Theme as default
  const [currentTheme] = useState(THEMES[0]);
  const [currentMessageIdx, setCurrentMessageIdx] = useState(0);
  const [sisterName] = useState('Sister');
  const [customText] = useState('');
  
  // Launch state
  const [isStarted, setIsStarted] = useState(false);

  // Background music state
  const [musicPlaying, setMusicPlaying] = useState(true);
  
  // Confetti trigger states
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [burstCoords, setBurstCoords] = useState<{ x: number; y: number } | undefined>(undefined);
  const [burstFocusColor, setBurstFocusColor] = useState<string | undefined>(undefined);

  // Auto-play attempt on mount
  useEffect(() => {
    return () => {
      stopBirthdaySong();
    };
  }, []);

  // Handle any screen touch/click to kick start the birthday tune (only once started)
  const handlePageInteractionTouch = () => {
    if (isStarted && musicPlaying) {
      startBirthdaySong();
    }
  };

  // Toggle audio sound
  const handleToggleMusic = (e: MouseEvent) => {
    e.stopPropagation();
    if (musicPlaying) {
      stopBirthdaySong();
      setMusicPlaying(false);
    } else {
      startBirthdaySong();
      setMusicPlaying(true);
    }
  };

  const handleStartApp = () => {
    setIsStarted(true);
    setMusicPlaying(true);
    startBirthdaySong();
    // Trigger initial celebration bursts
    setTimeout(() => {
      triggerManualBurst(0.5, 0.4);
      triggerManualBurst(0.3, 0.5);
      triggerManualBurst(0.7, 0.5);
    }, 400);
  };

  // Cycle message presets when requested inside the card
  const handleShuffleMessage = () => {
    const nextIdx = (currentMessageIdx + 1) % MESSAGES.length;
    setCurrentMessageIdx(nextIdx);
    playSparkleSound();
    triggerManualBurst();
    // Also assure music starts if they are interacting
    if (!musicPlaying) {
      startBirthdaySong();
      setMusicPlaying(true);
    }
  };

  // Trigger manual confetti explosions
  const triggerManualBurst = (xPercent?: number, yPercent?: number, color?: string) => {
    setBurstCoords(xPercent !== undefined && yPercent !== undefined 
      ? { x: xPercent, y: yPercent } 
      : { x: 0.1 + Math.random() * 0.8, y: 0.2 + Math.random() * 0.5 }
    );
    setBurstFocusColor(color);
    setConfettiTrigger((prev) => prev + 1);
  };

  // Handle balloon popping
  const handleBalloonPop = (color: string) => {
    triggerManualBurst(undefined, undefined, color);
  };

  const currentWishes = MESSAGES[currentMessageIdx];

  return (
    <div 
      onClick={handlePageInteractionTouch}
      className={`min-h-screen ${currentTheme.background} transition-all duration-1000 relative overflow-hidden flex flex-col justify-center items-center font-sans text-white p-4 cursor-pointer`}
    >
      
      {/* Dynamic Background elements active after start */}
      {isStarted && (
        <>
          <FloatingBalloons 
            colors={currentTheme.balloonColors} 
            onBalloonPop={handleBalloonPop}
            balloonCount={18}
          />
          <ConfettiEffect 
            burstTrigger={confettiTrigger} 
            triggerX={burstCoords?.x}
            triggerY={burstCoords?.y}
            burstColor={burstFocusColor}
          />
        </>
      )}

      {/* Atmospheric Immersive Aura light sources matching Design HTML */}
      <div className="absolute -top-24 -left-24 w-[600px] h-[600px] rounded-full bg-[#ff477e] opacity-[0.14] blur-[130px] pointer-events-none z-0 animate-pulse" style={{ animationDuration: '8s' }} />
      <div className="absolute -bottom-24 -right-24 w-[600px] h-[600px] rounded-full bg-[#70d6ff] opacity-[0.14] blur-[130px] pointer-events-none z-0 animate-pulse" style={{ animationDuration: '12s' }} />

      <AnimatePresence mode="wait">
        {!isStarted ? (
          <motion.div
            key="splash"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -40, transition: { duration: 0.6, ease: 'easeInOut' } }}
            className="flex flex-col items-center justify-center text-center z-30 select-none px-6"
          >
            {/* Atmospheric light glow behind ready */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-[#ff477e]/15 blur-[100px] pointer-events-none z-0 animate-pulse" />
            
            <motion.h2 
              className="font-serif text-5xl md:text-7xl font-extrabold tracking-wide text-glow-pink italic mb-8 text-[#ff477e] relative z-10"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.7 }}
            >
              ready?
            </motion.h2>

            <motion.button
              onClick={(e) => {
                e.stopPropagation();
                handleStartApp();
              }}
              className="relative group px-12 py-4 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white font-bold rounded-full shadow-[0_0_30px_rgba(244,63,94,0.3)] hover:shadow-[0_0_40px_rgba(244,63,94,0.5)] border border-pink-400/30 text-lg transition-all transform hover:scale-105 active:scale-95 outline-none select-none overflow-hidden duration-300 relative z-10"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.7 }}
            >
              <div className="absolute inset-0 w-full h-full bg-white/20 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
              <span className="flex items-center gap-2">
                Yes <Sparkles size={18} className="animate-pulse" />
              </span>
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="main"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="w-full max-w-4xl flex flex-col items-center justify-center z-20"
          >
            {/* Floating Music Status & Toggle Button */}
            <div className="absolute top-6 right-6 z-50 flex items-center gap-2">
              <motion.button
                onClick={handleToggleMusic}
                className={`px-4 py-2.5 rounded-full text-xs font-bold shadow-xl flex items-center gap-2 transition-all outline-none border focus:ring-2 select-none backdrop-blur-md ${
                  musicPlaying
                    ? 'bg-[#ff477e]/20 border-[#ff477e]/40 text-glow-pink text-[#ff477e] focus:ring-[#ff477e]/50'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 focus:ring-white/20'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                title={musicPlaying ? "Mute Birthday Song" : "Play Birthday Song"}
              >
                {musicPlaying ? (
                  <>
                    <Volume2 size={13} className="animate-bounce" style={{ animationDuration: '0.8s' }} />
                    <span>Music On</span>
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff477e] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#ff477e]"></span>
                    </span>
                  </>
                ) : (
                  <>
                    <VolumeX size={13} />
                    <span>Music Off</span>
                  </>
                )}
              </motion.button>
            </div>

            {/* Title above the card */}
            <div className="text-center mb-8 select-none">
              <div className="text-xs uppercase tracking-[6px] opacity-60 mb-2 font-semibold text-slate-300">
                Celebrating You
              </div>
              <h1 className="font-serif text-4xl md:text-6xl font-extrabold tracking-wide text-[#ffd700] text-glow-gold italic animate-pulse" style={{ animationDuration: '4s' }}>
                Happy Birthday, Sister
              </h1>
            </div>

            {/* Real centered interactive envelope/3D folding card */}
            <BirthdayCard
              theme={currentTheme}
              message={currentWishes}
              sisterName={sisterName}
              customText={customText}
              isCustomizing={false}
              onSetCustomText={() => {}}
              onShuffleMessage={handleShuffleMessage}
              onTriggerBalloonBurst={(count) => {
                // Trigger multiple explosions instantly/sequentially
                for (let i = 0; i < count; i++) {
                  setTimeout(() => {
                    triggerManualBurst();
                  }, i * 40);
                }
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
