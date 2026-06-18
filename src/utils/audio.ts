// Web Audio API synthesizer for playful, interactive sound effects without static assets.

let audioCtx: AudioContext | null = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Gentle synthetic realistic balloon "pop" sound
export function playPopSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    // Low pop impact
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.08);
    
    gainNode.gain.setValueAtTime(0.3, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.12);

    // High frequency rubber snap friction sound
    const noiseOsc = ctx.createOscillator();
    const noiseGain = ctx.createGain();
    noiseOsc.type = 'sine';
    noiseOsc.frequency.setValueAtTime(800, now);
    noiseOsc.frequency.exponentialRampToValueAtTime(200, now + 0.04);
    
    noiseGain.gain.setValueAtTime(0.15, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
    
    noiseOsc.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    
    noiseOsc.start(now);
    noiseOsc.stop(now + 0.06);
  } catch (e) {
    console.warn('Audio play blocked or unsupported by browser', e);
  }
}

// A beautiful warm, magical chime "tada" cascade when the card opens!
export function playChimeSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C major chord arpeggio
    
    notes.forEach((freq, idx) => {
      const delay = idx * 0.06;
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delay);
      
      gainNode.gain.setValueAtTime(0, now + delay);
      gainNode.gain.linearRampToValueAtTime(0.12, now + delay + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.4);
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start(now + delay);
      osc.stop(now + delay + 0.5);
    });
  } catch (e) {
    console.warn('Audio play blocked or unsupported', e);
  }
}

// Sparkle sound for popping stars or spawning entities
export function playSparkleSound() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(2400, now + 0.15);
    
    gainNode.gain.setValueAtTime(0.08, now);
    gainNode.gain.exponentialRampToValueAtTime(0.002, now + 0.18);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.2);
  } catch (e) {
    console.warn('Audio play blocked or unsupported', e);
  }
}

// IMMERSIVE MUSIC BOX HAPPY BIRTHDAY MELODY SYNTHESIZER
let activeOscs: { osc1: OscillatorNode; osc2: OscillatorNode; gainNode: GainNode }[] = [];
let loopTimeoutId: any = null;
let isMelodyPlaying = false;

const G4 = 392.00;
const A4 = 440.00;
const B4 = 493.88;
const C5 = 523.25;
const D5 = 587.33;
const E5 = 659.25;
const F5 = 698.46;
const G5 = 783.99;

const MELODY = [
  { freq: G4, dur: 0.35, delay: 0 },
  { freq: G4, dur: 0.15, delay: 0.35 },
  { freq: A4, dur: 0.5, delay: 0.5 },
  { freq: G4, dur: 0.5, delay: 1.0 },
  { freq: C5, dur: 0.5, delay: 1.5 },
  { freq: B4, dur: 1.0, delay: 2.0 },
  
  { freq: G4, dur: 0.35, delay: 3.2 },
  { freq: G4, dur: 0.15, delay: 3.55 },
  { freq: A4, dur: 0.5, delay: 3.7 },
  { freq: G4, dur: 0.5, delay: 4.2 },
  { freq: D5, dur: 0.5, delay: 4.7 },
  { freq: C5, dur: 1.0, delay: 5.2 },
  
  { freq: G4, dur: 0.35, delay: 6.4 },
  { freq: G4, dur: 0.15, delay: 6.75 },
  { freq: G5, dur: 0.5, delay: 6.9 },
  { freq: E5, dur: 0.5, delay: 7.4 },
  { freq: C5, dur: 0.5, delay: 7.9 },
  { freq: B4, dur: 0.5, delay: 8.4 },
  { freq: A4, dur: 1.0, delay: 8.9 },
  
  { freq: F5, dur: 0.35, delay: 10.1 },
  { freq: F5, dur: 0.15, delay: 10.45 },
  { freq: E5, dur: 0.5, delay: 10.6 },
  { freq: C5, dur: 0.5, delay: 11.1 },
  { freq: D5, dur: 0.5, delay: 11.6 },
  { freq: C5, dur: 1.5, delay: 12.1 }
];

export function isBirthdaySongPlaying() {
  return isMelodyPlaying;
}

export function stopBirthdaySong() {
  isMelodyPlaying = false;
  if (loopTimeoutId) {
    clearTimeout(loopTimeoutId);
    loopTimeoutId = null;
  }
  activeOscs.forEach(({ osc1, osc2, gainNode }) => {
    try {
      osc1.stop();
      osc2.stop();
      osc1.disconnect();
      osc2.disconnect();
      gainNode.disconnect();
    } catch (e) {}
  });
  activeOscs = [];
}

function playMelody(ctx: AudioContext) {
  isMelodyPlaying = true;
  activeOscs = [];
  
  const now = ctx.currentTime;
  
  MELODY.forEach(({ freq, dur, delay }) => {
    const startTime = now + delay;
    
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime); // Subtle octave chime
    
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(0.06, startTime + 0.015);
    gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + dur + 0.1);
    
    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc1.start(startTime);
    osc1.stop(startTime + dur + 0.2);
    
    osc2.start(startTime);
    osc2.stop(startTime + dur + 0.2);
    
    activeOscs.push({ osc1, osc2, gainNode });
  });
  
  // Loop the song after the full 14.5 seconds duration
  loopTimeoutId = setTimeout(() => {
    activeOscs = [];
    isMelodyPlaying = false;
    startBirthdaySong();
  }, 14500);
}

export function startBirthdaySong() {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        if (ctx.state === 'running' && !isMelodyPlaying) {
          playMelody(ctx);
        }
      }).catch(() => {
        // Expected if browser blocks auto-play before interaction
      });
      return;
    }
    
    if (isMelodyPlaying) return;
    playMelody(ctx);
    
  } catch (e) {
    console.warn('Audio Context error during birthday song play', e);
    isMelodyPlaying = false;
  }
}

