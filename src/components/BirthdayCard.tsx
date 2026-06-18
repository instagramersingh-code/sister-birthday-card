import { useState, MouseEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gift, Sparkles, Heart, RefreshCw, Edit3, Volume2, Check } from 'lucide-react';
import { ColorTheme, BirthdayMessage } from '../types';
import { playChimeSound, playSparkleSound } from '../utils/audio';

interface BirthdayCardProps {
  theme: ColorTheme;
  message: BirthdayMessage;
  sisterName: string;
  customText: string;
  isCustomizing: boolean;
  onSetCustomText: (txt: string) => void;
  onShuffleMessage: () => void;
  onTriggerBalloonBurst: (count: number) => void;
}

export default function BirthdayCard({
  theme,
  message,
  sisterName,
  customText,
  isCustomizing,
  onSetCustomText,
  onShuffleMessage,
  onTriggerBalloonBurst,
}: BirthdayCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [candleBlown, setCandleBlown] = useState([false, false, false]);
  const [isWiggleCover, setIsWiggleCover] = useState(false);

  const toggleCard = () => {
    if (!isOpen) {
      setIsOpen(true);
      playChimeSound();
      onTriggerBalloonBurst(20); // burst extra celebratory balloons on opening!
    } else {
      setIsOpen(false);
      // Reset candles so they can blow them again next time they open
      setCandleBlown([false, false, false]);
    }
  };

  const handleBlowCandle = (idx: number, event: MouseEvent) => {
    event.stopPropagation();
    if (!candleBlown[idx]) {
      const newList = [...candleBlown];
      newList[idx] = true;
      setCandleBlown(newList);
      playSparkleSound();
      
      // Trigger instant bursts on blowing
      onTriggerBalloonBurst(4);

      // Check if all are blown
      if (newList.every((v) => v === true)) {
        setTimeout(() => {
          onTriggerBalloonBurst(15);
        }, 150);
      }
    }
  };

  const areAllCandlesBlown = candleBlown.every((v) => v === true);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-4xl px-4 py-8 z-20">
      
      {/* Subtitle / Helper Instruction */}
      <div className="text-center mb-5 select-none">
        <motion.p
          className="text-xs tracking-widest font-sans font-semibold uppercase opacity-60 text-current"
          animate={{ opacity: [0.6, 0.9, 0.6] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        >
          {isOpen ? '🎈 Make a wish and click the candles! 🎂' : '🎁 Click the gift card to open your surprise ✨'}
        </motion.p>
      </div>

      {/* Folding Card Container */}
      <div className="perspective-container relative flex items-center justify-center w-full min-h-[460px]">
        
        {/* Main Card Element */}
        <motion.div
          id="birthday-card"
          className={`relative rounded-3xl shadow-2xl overflow-hidden transition-all duration-700 select-none ${
            isOpen 
              ? 'w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 min-h-[440px] border border-white/10 md:divide-x md:divide-black/5' 
              : 'w-full max-w-[370px] min-h-[440px] cursor-pointer border-2 border-white/30'
          }`}
          style={{ transformStyle: 'preserve-3d' }}
          animate={
            isOpen 
              ? { scale: 1, rotateY: 0 } 
              : isWiggleCover 
                ? { rotate: [-1, 2, -2, 1, 0], scale: 1.02 } 
                : { y: [0, -4, 0] }
          }
          transition={
            isOpen 
              ? { type: 'spring', damping: 20, stiffness: 80 }
              : isWiggleCover 
                ? { duration: 0.4 } 
                : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
          }
          onHoverStart={() => !isOpen && setIsWiggleCover(true)}
          onHoverEnd={() => setIsWiggleCover(false)}
          onClick={() => !isOpen && toggleCard()}
        >
          
          {/* ======================================= */}
          {/*           CLOSED CARD COVER             */}
          {/* ======================================= */}
          <AnimatePresence mode="wait">
            {!isOpen && (
              <motion.div
                key="cover"
                className={`absolute inset-0 flex flex-col justify-between p-7 select-none text-white ${theme.cardCoverBg}`}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4 }}
              >
                {/* Decorative heart pattern columns */}
                <div className="absolute inset-x-0 top-0 h-44 opacity-20 flex justify-around pointer-events-none p-3">
                  {[...Array(5)].map((_, col) => (
                    <div key={`col-${col}`} className="flex flex-col gap-3">
                      {[...Array(5)].map((_, row) => (
                        <Heart key={`row-${row}`} size={12} fill="white" className="text-white" />
                      ))}
                    </div>
                  ))}
                </div>

                {/* Subtitle or Header */}
                <div className="text-center z-10 pt-4">
                  <motion.div
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] uppercase tracking-widest font-bold bg-white/20 backdrop-blur-sm shadow-sm"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Sparkles size={11} className="text-amber-300" />
                    Interactive Card
                  </motion.div>
                </div>

                {/* Cover Main Content Frame: Gift Icon & Heart Accent */}
                <div className="flex flex-col items-center justify-center text-center z-10 py-6">
                  {/* Decorative wrapping ribbon */}
                  <div className="absolute inset-0 flex justify-center items-center pointer-events-none opacity-40">
                    <div className="w-1.5 h-full bg-white/30" />
                    <div className="absolute h-1.5 w-full bg-white/30" />
                  </div>

                  {/* Circular Gift Icon badge matching screenshot */}
                  <motion.div
                    className="relative w-24 h-24 rounded-full flex items-center justify-center bg-white/10 border border-white/20 backdrop-blur-md shadow-xl z-10"
                    whileHover={{ scale: 1.15, rotate: 5 }}
                  >
                    {/* Glowing outer aura */}
                    <span className="absolute animate-ping inline-flex h-full w-full rounded-full bg-white/10 opacity-75" />
                    <Gift size={44} className="text-white drop-shadow-md" />
                  </motion.div>

                  <h3 className="mt-6 font-serif text-3xl font-bold tracking-wide drop-shadow-md">
                    TO MY SISTER
                  </h3>
                  
                  <div className="w-24 h-0.5 bg-white/50 my-3 rounded-full" />
                  
                  <p className="font-sans text-xs tracking-widest uppercase text-white/90 font-medium">
                    A GIFT OF LOVE FOR YOU
                  </p>
                </div>

                {/* Bottom Bar: Action Helper */}
                <div className="flex flex-col items-center gap-1 z-10 pb-2">
                  <div className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-rose-600 text-xs font-bold shadow-lg shadow-black/10">
                    <span>Unwrap Card</span>
                    <Heart size={13} fill="currentColor" className="animate-pulse" />
                  </div>
                  <span className="text-[10px] text-white/60">Press to fold open</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ======================================= */}
          {/*            OPENED CARD PANELS           */}
          {/* ======================================= */}
          {isOpen && (
            <>
              {/* LEFT FOLDED-OUT SURFACE (Cute illustrations, cake, game) */}
              <motion.div
                key="left-panel"
                className={`flex flex-col justify-between p-6 text-white min-h-[440px] relative ${theme.cardCoverBg}`}
                initial={{ rotateY: -90, opacity: 0 }}
                animate={{ rotateY: 0, opacity: 1 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              >
                {/* Visual sparkles */}
                <div className="absolute top-5 left-5 text-white/30 animate-pulse">
                  <Sparkles size={28} />
                </div>
                <div className="absolute bottom-5 right-5 text-white/20 animate-spin" style={{ animationDuration: '8s' }}>
                  <Sparkles size={40} />
                </div>

                {/* Top Label */}
                <div className="text-center pt-2">
                  <h4 className="font-serif text-xl tracking-wide font-semibold opacity-90 drop-shadow">
                    For {sisterName || 'Sister'} ❤️
                  </h4>
                  <div className="h-0.5 w-12 bg-white/30 mx-auto mt-1" />
                </div>

                {/* Dynamic Interactive SVG Cake & Candle blowing game */}
                <div className="flex flex-col items-center justify-center my-auto pt-4 relative">
                  
                  {/* Glowing text banner for candles */}
                  <div className="mb-4 text-center">
                    <p className="text-[10px] uppercase tracking-wider bg-white/10 px-3 py-1 rounded-full inline-block backdrop-blur-sm">
                      {areAllCandlesBlown 
                        ? '🎉 Wishes sent! Double Click card to close' 
                        : '🔥 Tap all 3 candles to blow!'}
                    </p>
                  </div>

                  {/* SVG Multi-Tier Birthday Cake with Candlesticks */}
                  <svg viewBox="0 0 200 220" className="w-56 h-56 drop-shadow-lg pointer-events-auto">
                    <defs>
                      <linearGradient id="cake-base" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#fff1f2" />
                        <stop offset="100%" stopColor="#fca5a5" />
                      </linearGradient>
                      <linearGradient id="cake-topping" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#f3e8ff" />
                        <stop offset="100%" stopColor="#d8b4fe" />
                      </linearGradient>
                    </defs>

                    {/* Stand */}
                    <path d="M 40,195 L 160,195 Q 160,205 150,205 L 50,205 Q 40,205 40,195 Z" fill="#ffffff" opacity="0.8" />
                    <rect x="90" y="195" width="20" height="10" fill="#e2e8f0" />

                    {/* Bottom tier (Rose Pink frosting) */}
                    <rect x="52" y="145" width="96" height="50" rx="6" fill="#fb7185" />
                    <path d="M 52,145 Q 64,155 76,145 T 100,145 T 124,145 T 148,145" fill="none" stroke="#ffe4e6" strokeWidth="6" strokeLinecap="round" />
                    <circle cx="65" cy="170" r="4" fill="#fbbf24" />
                    <circle cx="85" cy="170" r="4" fill="#60a5fa" />
                    <circle cx="105" cy="170" r="4" fill="#34d399" />
                    <circle cx="125" cy="170" r="4" fill="#f472b6" />

                    {/* Top tier (Cream Purple frosting) */}
                    <rect x="68" y="100" width="64" height="45" rx="5" fill="#c084fc" />
                    <path d="M 68,100 Q 76,108 84,100 T 100,100 T 116,100 T 132,100" fill="none" stroke="#fae8ff" strokeWidth="5" strokeLinecap="round" />
                    <circle cx="80" cy="122" r="3.5" fill="#f43f5e" />
                    <circle cx="100" cy="122" r="3.5" fill="#fcd34d" />
                    <circle cx="120" cy="122" r="3.5" fill="#5eedcd" />

                    {/* Cream dollops */}
                    <circle cx="85" cy="138" r="4" fill="#ffffff" />
                    <circle cx="115" cy="138" r="4" fill="#ffffff" />

                    {/* Strawberries on top of tiers */}
                    <path d="M 100, 92 C 96, 92, 94, 98, 100, 101 C 106, 98, 104, 92, 100, 92 Z" fill="#f43f5e" />

                    {/* Three Candle Stands & Flames (clickable/blowable) */}
                    {[
                      { cx: 78, cy: 92, h: 25, idx: 0, color: '#fcd34d' },
                      { cx: 100, cy: 84, h: 28, idx: 1, color: '#60a5fa' },
                      { cx: 122, cy: 92, h: 25, idx: 2, color: '#f472b6' }
                    ].map((c) => (
                      <g 
                        key={`candle-${c.idx}`} 
                        className="cursor-pointer group select-none pointer-events-auto"
                        onClick={(e) => handleBlowCandle(c.idx, e)}
                      >
                        {/* Interactive glow aura hover */}
                        <circle 
                          cx={c.cx} 
                          cy={c.cy - c.h + 5} 
                          r={candleBlown[c.idx] ? 0 : 16} 
                          fill="#fef08a" 
                          opacity="0.15" 
                          className="animate-pulse group-hover:scale-125 transition-all duration-300 pointer-events-none" 
                        />
                        
                        {/* Wax Stick */}
                        <rect 
                          x={c.cx - 2.5} 
                          y={c.cy - c.h} 
                          width="5" 
                          height={c.h} 
                          rx="1.5" 
                          fill={c.color} 
                          stroke="#ffffff"
                          strokeWidth="0.5"
                        />
                        
                        {/* Wick */}
                        <line 
                          x1={c.cx} 
                          y1={c.cy - c.h} 
                          x2={c.cx} 
                          y2={c.cy - c.h - 4} 
                          stroke="#374151" 
                          strokeWidth="1.2" 
                        />

                        {/* Animated Flame */}
                        {!candleBlown[c.idx] ? (
                          <motion.path
                            d={`M ${c.cx}, ${c.cy - c.h - 4} 
                               C ${c.cx - 5}, ${c.cy - c.h - 10}, ${c.cx - 5}, ${c.cy - c.h - 18}, ${c.cx}, ${c.cy - c.h - 22} 
                               C ${c.cx + 5}, ${c.cy - c.h - 18}, ${c.cx + 5}, ${c.cy - c.h - 10}, ${c.cx}, ${c.cy - c.h - 4} Z`}
                            fill="#f59e0b"
                            animate={{
                              scaleY: [1, 1.15, 0.9, 1.05, 1],
                              scaleX: [1, 0.9, 1.1, 0.95, 1],
                              skewX: [-2, 2, -3, 3, -1],
                            }}
                            transition={{
                              duration: 0.8 + c.idx * 0.2,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }}
                            style={{ originY: 1 }}
                          />
                        ) : (
                          // Soft smoke trace when blown
                          <motion.path
                            d={`M ${c.cx}, ${c.cy - c.h - 4} Q ${c.cx - 3}, ${c.cy - c.h - 12} ${c.cx}, ${c.cy - c.h - 20}`}
                            fill="none"
                            stroke="#e5e7eb"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            initial={{ opacity: 1, pathLength: 1 }}
                            animate={{ opacity: 0, pathLength: 0, y: -10 }}
                            transition={{ duration: 1 }}
                          />
                        )}
                      </g>
                    ))}
                  </svg>
                </div>

                {/* Card Action footer hint */}
                <div className="text-center pb-2">
                  <span className="text-[10px] text-white/50 tracking-wider">
                    Double-click anytime to fold shut
                  </span>
                </div>
              </motion.div>

              {/* RIGHT INSIDE MESSAGE PANEL (Elegant warm aesthetic handwritten content) */}
              <motion.div
                key="right-panel"
                className={`flex flex-col justify-between p-6 md:p-8 min-h-[440px] relative ${theme.cardInsideBg}`}
                initial={{ rotateY: 90, opacity: 0 }}
                animate={{ rotateY: 0, opacity: 1 }}
                transition={{ duration: 0.6, ease: 'easeOut', delay: 0.15 }}
              >
                {/* Subtle graphic crown / birthday stamp on top right */}
                <div className="absolute top-4 right-4 opacity-15">
                  <Volume2 size={44} className={theme.textColor} />
                </div>

                {/* Top Section: Main Greetings Header */}
                <div className="text-center pt-2">
                  <span className={`text-[10px] tracking-widest font-sans font-bold uppercase ${theme.textColor} opacity-60`}>
                    Happiest Birthday Wishes
                  </span>
                  
                  {/* Decorative flower outline */}
                  <div className="flex justify-center my-1.5 text-rose-400">
                    <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                      <path d="M12,2A3,3,0,0,0,9,5a3,3,0,0,0-.56,1.75,3,3,0,0,0-4,4A3,3,0,0,0,5,12a3,3,0,0,0-.25.56,3,3,0,0,0,4,4A3,3,0,0,0,12,22a3,3,0,0,0,3-3,3,0,0,0,.56-1.75,3,3,0,0,0,4-4A3,3,0,0,0,19,12a3,3,0,0,0,.25-.56,3,3,0,0,0-4-4A3,3,0,0,0,12,2Z" opacity="0.6" />
                      <circle cx="12" cy="12" r="35%" fill="#e11d48" />
                    </svg>
                  </div>

                  {/* Main Header in Playfair Serif */}
                  <h2 className={`font-serif text-2xl md:text-3xl font-extrabold tracking-wide mt-2 ${theme.cardInsideText}`}>
                    Happy Birthday, <span className="text-rose-600 underline decoration-wavy decoration-rose-300 underline-offset-4">{sisterName || 'Sister'}</span>!
                  </h2>
                </div>

                {/* Middle Paragraph Frame: Card Message */}
                <div className="my-auto px-2 md:px-4 text-center py-4">

                  {/* Cursive Hinglish / Hindi Sweet message section - mirroring screenshot */}
                  <div className="mt-2">
                    <p className={`font-hand text-2xl md:text-3.5xl leading-relaxed font-semibold text-center select-text ${
                      theme.id === 'immersive_cosmic' ? 'text-[#ff7eb3] text-glow-pink' : 'text-rose-700'
                    }`}>
                      {customText || message.sweetHindiMix}
                    </p>
                  </div>
                </div>

                {/* Bottom Signature Wrap & Customization Helpers */}
                <div className="flex flex-col items-center gap-3">
                  <div className={`text-center font-hand text-xl mt-1 ${
                    theme.id === 'immersive_cosmic' ? 'text-slate-300' : 'text-slate-700'
                  }`}>
                    Love always, Your Family ❤️
                  </div>

                  {/* Message Tools bar for user inside the card */}
                  <div className="flex items-center gap-2 mt-1">
                    <button
                      onClick={onShuffleMessage}
                      className="p-1 px-2.5 rounded-full bg-black/5 hover:bg-black/10 active:scale-95 transition text-[11px] font-medium flex items-center gap-1 text-slate-600"
                      title="Shuffle wishes preset"
                    >
                      <RefreshCw size={11} />
                      <span>Change message preset</span>
                    </button>
                    
                    {isWiggleCover && (
                      <span className="text-[9px] text-slate-400">Customisable wishes</span>
                    )}
                  </div>
                </div>
              </motion.div>
            </>
          )}

        </motion.div>
      </div>

      {/* Main Switcher / Control Buttons under the Card */}
      <div className="mt-7 flex flex-wrap items-center justify-center gap-4 select-none">
        <button
          onClick={toggleCard}
          className={`flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 active:scale-98 ${theme.buttonClass}`}
        >
          {isOpen ? (
            <>
              <span>Close Card</span>
              <Heart size={14} fill="currentColor" />
            </>
          ) : (
            <>
              <span>Open Your Gift</span>
              <Heart size={14} />
            </>
          )}
        </button>

        {/* Instantly spawn more balloons manually to enjoy popping */}
        <button
          onClick={() => {
            onTriggerBalloonBurst(10);
            playSparkleSound();
          }}
          className="px-5 py-3 rounded-full bg-white/70 hover:bg-white text-slate-700 border border-slate-200 text-xs font-semibold shadow-md flex items-center gap-1.5 active:scale-95 transition-all"
        >
          <span>🎈 Spawn 10 Balloons</span>
        </button>
      </div>

    </div>
  );
}
