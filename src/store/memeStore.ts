'use client';

import { create } from 'zustand';
import type { MemePair, MemeManifest } from '@/types/rctf';

// Howler is browser-only — lazy-load the class to avoid SSR errors
type HowlClass = new (opts: { src: string[]; preload: boolean }) => { play(): void };
let HowlCtor: HowlClass | null = null;
async function getHowl(): Promise<HowlClass> {
  if (HowlCtor) return HowlCtor;
  const mod = await import('howler');
  HowlCtor = mod.Howl as unknown as HowlClass;
  return HowlCtor;
}

// Cache loaded Howl instances by sound path
const soundRegistry = new Map<string, InstanceType<HowlClass>>();

async function preloadSound(src: string): Promise<void> {
  if (soundRegistry.has(src)) return;
  const Howl = await getHowl();
  soundRegistry.set(src, new Howl({ src: [src], preload: true }));
}

async function playSound(src: string): Promise<void> {
  if (!soundRegistry.has(src)) await preloadSound(src);
  soundRegistry.get(src)?.play();
}

interface MemeState {
  /** Pairs loaded from manifest */
  pairs: MemePair[];
  manifestLoaded: boolean;

  /** Currently shown pair (null = overlay hidden) */
  activePair: MemePair | null;
  triggerType: 'correct' | 'firstblood' | 'wrong' | null;
  points: number;

  /** History of recently shown pair IDs (anti-repeat, max 3) */
  recentIds: string[];

  /** User preferences */
  soundEnabled: boolean;
  memeEnabled: boolean;

  /** Load the manifest once on app boot */
  loadPreferences: () => void;
  loadManifest: () => Promise<void>;

  showCorrect: (points: number) => void;
  showWrong: () => void;
  showFirstBlood: (points: number) => void;
  dismiss: () => void;
  toggleSound: () => void;
  toggleMeme: () => void;
}

function pickPair(pairs: MemePair[], trigger: 'correct' | 'firstblood' | 'wrong', recentIds: string[]): MemePair | null {
  const candidates = pairs.filter(p => p.trigger === trigger);
  if (candidates.length === 0) return null;
  // Try to exclude recently shown (up to 3 IDs); if all excluded fall back to full pool
  const fresh = candidates.filter(p => !recentIds.includes(p.id));
  const pool = fresh.length > 0 ? fresh : candidates;
  return pool[Math.floor(Math.random() * pool.length)];
}

function updateRecentIds(ids: string[], newId: string): string[] {
  const next = [...ids.filter(i => i !== newId), newId];
  return next.slice(-3); // keep only last 3
}

export const useMemeStore = create<MemeState>((set, get) => ({
  pairs: [],
  manifestLoaded: false,
  activePair: null,
  triggerType: null,
  points: 0,
  recentIds: [],
  soundEnabled: true,
  memeEnabled: true,

  loadPreferences: () => {
    if (typeof window === 'undefined') return;
    const sound = localStorage.getItem('cyber-arena-sound');
    const meme  = localStorage.getItem('cyber-arena-meme');
    set({
      soundEnabled: sound !== 'false',
      memeEnabled:  meme  !== 'false',
    });
  },

  loadManifest: async () => {
    if (get().manifestLoaded) return;
    try {
      const res = await fetch('/memes/manifest.json');
      if (!res.ok) return;
      const manifest: MemeManifest = await res.json();
      const pairs = manifest.pairs ?? [];
      set({ pairs, manifestLoaded: true });
      // Preload all sounds eagerly (best-effort)
      pairs.forEach(p => {
        preloadSound(p.sound).catch(() => null);
      });
    } catch {
      // Manifest missing / malformed — proceed without memes
      set({ manifestLoaded: true });
    }
  },

  showCorrect: (pts: number) => {
    const { pairs, recentIds, memeEnabled, soundEnabled } = get();
    if (!memeEnabled) return;
    const pair = pickPair(pairs, 'correct', recentIds);
    set({
      activePair: pair,
      triggerType: 'correct',
      points: pts,
      recentIds: pair ? updateRecentIds(recentIds, pair.id) : recentIds,
    });
    if (pair && soundEnabled) playSound(pair.sound).catch(() => null);
  },

  showFirstBlood: (pts: number) => {
    const { pairs, recentIds, memeEnabled, soundEnabled } = get();
    if (!memeEnabled) return;
    const pair = pickPair(pairs, 'firstblood', recentIds) ?? pickPair(pairs, 'correct', recentIds);
    set({
      activePair: pair,
      triggerType: 'firstblood',
      points: pts,
      recentIds: pair ? updateRecentIds(recentIds, pair.id) : recentIds,
    });
    if (pair && soundEnabled) playSound(pair.sound).catch(() => null);
  },

  showWrong: () => {
    const { pairs, recentIds, memeEnabled, soundEnabled } = get();
    if (!memeEnabled) return;
    const pair = pickPair(pairs, 'wrong', recentIds);
    set({
      activePair: pair,
      triggerType: 'wrong',
      points: 0,
      recentIds: pair ? updateRecentIds(recentIds, pair.id) : recentIds,
    });
    if (pair && soundEnabled) playSound(pair.sound).catch(() => null);
  },

  dismiss: () => {
    set({ activePair: null, triggerType: null });
  },

  toggleSound: () => {
    const val = !get().soundEnabled;
    set({ soundEnabled: val });
    if (typeof window !== 'undefined') localStorage.setItem('cyber-arena-sound', String(val));
  },

  toggleMeme: () => {
    const val = !get().memeEnabled;
    set({ memeEnabled: val });
    if (typeof window !== 'undefined') localStorage.setItem('cyber-arena-meme', String(val));
  },
}));
