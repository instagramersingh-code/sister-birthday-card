export interface ColorTheme {
  id: string;
  name: string;
  emoji: string;
  background: string;
  badgeBg: string;
  badgeText: string;
  cardCoverBg: string;
  cardInsideBg: string;
  cardInsideText: string;
  ribbonColor: string;
  ribbonKnotColor: string;
  accentColor: string;
  emojiColors: string[];
  balloonColors: string[];
  sparkleColor: string;
  textColor: string;
  buttonClass: string;
}

export interface BirthdayMessage {
  id: string;
  category: string;
  emoji: string;
  title: string;
  originalEnglish: string;
  sweetHindiMix: string;
}

export interface Balloon {
  id: string;
  x: number; // percentage width
  size: number; // size in px
  color: string;
  speed: number; // delay or speed factor
  swaySpeed: number;
  swayAmount: number;
  shapeKey: number; // 0 for normal, 1 for heart, etc.
}

export interface ConfettiParticle {
  id: string;
  x: number;
  y: number;
  color: string;
  size: number;
  angle: number;
  velocity: number;
}
