import type { Category, MemeAsset } from './types';

/* ===== Category Colors ===== */
export const CATEGORY_COLORS: Record<Category, string> = {
  Web: '#3B82F6',
  Pwn: '#EF4444',
  Reversing: '#8B5CF6',
  Crypto: '#F59E0B',
  Forensics: '#10B981',
  OSINT: '#06B6D4',
  Misc: '#6B7280',
};

export const CATEGORY_BG_COLORS: Record<Category, string> = {
  Web: 'rgba(59,130,246,0.15)',
  Pwn: 'rgba(239,68,68,0.15)',
  Reversing: 'rgba(139,92,246,0.15)',
  Crypto: 'rgba(245,158,11,0.15)',
  Forensics: 'rgba(16,185,129,0.15)',
  OSINT: 'rgba(6,182,212,0.15)',
  Misc: 'rgba(107,114,128,0.15)',
};

export const ALL_CATEGORIES: Category[] = ['Web', 'Pwn', 'Reversing', 'Crypto', 'Forensics', 'OSINT', 'Misc'];

/* ===== Difficulty Colors ===== */
export const DIFFICULTY_COLORS = ['#10B981', '#22C55E', '#F59E0B', '#F97316', '#EF4444'];

/* ===== Meme Captions ===== */
export const CORRECT_CAPTIONS = [
  'BASED. ABSOLUTELY BASED.',
  'FLAG ACQUIRED. SOCIETY FEARS YOU.',
  'YOU ARE THE 1%',
  'HACKERMAN ENERGY DETECTED',
  'THE HACKER KNOWN AS YOU',
  'MOM WOULD BE PROUD',
  'GIGACHAD MOVE RIGHT THERE',
  'BIG BRAIN TIME',
  "YOU DIDN'T JUST SOLVE IT, YOU OWNED IT",
  'LEET SKILLS CONFIRMED',
  'PWNED LIKE A BOSS',
  'THE MATRIX HAS YOU',
  "YOU'RE IN. WELCOME TO THE MAINFRAME.",
  'ABSOLUTELY LEGENDARY',
  'ROOT ACCESS GRANTED',
  'THEY SAID IT COULDN\'T BE DONE',
  'CERTIFIED CYBER WIZARD',
  'UNSTOPPABLE FORCE DETECTED',
  'THE FLAG NEVER STOOD A CHANCE',
  'YOU JUST SPEED-RAN THAT',
];

export const WRONG_CAPTIONS = [
  'SIR THIS IS A WENDY\'S',
  'SKILL ISSUE DETECTED',
  'HAVE YOU TRIED TURNING YOUR BRAIN OFF AND ON AGAIN?',
  'THE FLAG IS NOT THE FRIENDS WE MADE ALONG THE WAY',
  'SO CLOSE YET SO FAR... JK NOT EVEN CLOSE',
  'TASK FAILED SUCCESSFULLY',
  'THAT FLAG IS IN ANOTHER CASTLE',
  'BRUH.',
  'ERROR 404: SKILLS NOT FOUND',
  'MAYBE TRY HARDER?',
  'THIS AIN\'T IT CHIEF',
  'DID YOU JUST GUESS? BE HONEST.',
  'FLAG MACHINE BROKE',
  'WRONG FLAG SPEEDRUN ANY%',
  'COPIUM LEVELS CRITICAL',
  'NOT EVEN CLOSE, BUDDY',
  'L + RATIO + WRONG FLAG',
  'HAVE YOU CONSIDERED READING THE CHALLENGE?',
  'YOUR FLAG AND MY EX HAVE SOMETHING IN COMMON — BOTH WRONG',
  'NOPE. TRY AGAIN. OR DON\'T. I\'M NOT YOUR MOM.',
];

export const FIRST_BLOOD_CAPTIONS = [
  'FIRST BLOOD! YOU ARE A LEGEND!',
  'FIRST TO DRAW BLOOD! ABSOLUTE UNIT!',
  'THE PIONEER! FIRST BLOOD IS YOURS!',
  'HISTORY HAS BEEN MADE!',
  'THEY WILL WRITE SONGS ABOUT THIS MOMENT',
];

/* ===== Meme Assets ===== */
export const CORRECT_MEMES: MemeAsset[] = Array.from({ length: 6 }, (_, i) => ({
  src: `/memes/correct/meme_${i + 1}.webp`,
  caption: CORRECT_CAPTIONS[i % CORRECT_CAPTIONS.length],
  alt: `Victory meme ${i + 1}`,
}));

export const WRONG_MEMES: MemeAsset[] = Array.from({ length: 6 }, (_, i) => ({
  src: `/memes/wrong/meme_${i + 1}.webp`,
  caption: WRONG_CAPTIONS[i % WRONG_CAPTIONS.length],
  alt: `Fail meme ${i + 1}`,
}));

export const FIRST_BLOOD_MEMES: MemeAsset[] = Array.from({ length: 3 }, (_, i) => ({
  src: `/memes/firstblood/meme_${i + 1}.webp`,
  caption: FIRST_BLOOD_CAPTIONS[i % FIRST_BLOOD_CAPTIONS.length],
  alt: `First blood meme ${i + 1}`,
}));

/* ===== Sound Assets ===== */
export const CORRECT_SOUNDS = Array.from({ length: 3 }, (_, i) => ({
  src: `/sounds/correct/sound_${i + 1}.mp3`,
  name: `correct_${i + 1}`,
}));

export const WRONG_SOUNDS = Array.from({ length: 3 }, (_, i) => ({
  src: `/sounds/wrong/sound_${i + 1}.mp3`,
  name: `wrong_${i + 1}`,
}));

export const FIRST_BLOOD_SOUNDS = [{
  src: '/sounds/firstblood/sound_1.mp3',
  name: 'firstblood_1',
}];

/* ===== Event Config ===== */
export const EVENT_CONFIG = {
  name: 'CYBER ARENA',
  tagline: 'Capture The Flag',
  description: 'The ultimate cybersecurity competition',
  startTime: '2026-05-15T09:00:00Z',
  endTime: '2026-05-16T18:00:00Z',
  flagFormat: 'CYBERARENA{...}',
  teamSizeLimit: 4,
  maxSubmissionsPerMinute: 10,
  scoreboardPollInterval: 30000,
};
