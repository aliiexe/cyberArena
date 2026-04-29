'use client';

import { Howl } from 'howler';
import { CORRECT_SOUNDS, WRONG_SOUNDS, FIRST_BLOOD_SOUNDS } from '@/lib/constants';

class SoundManager {
  private sounds: Map<string, Howl> = new Map();
  private loaded = false;
  private enabled = true;

  preload() {
    if (this.loaded) return;
    
    const allSounds = [...CORRECT_SOUNDS, ...WRONG_SOUNDS, ...FIRST_BLOOD_SOUNDS];
    
    allSounds.forEach(({ src, name }) => {
      const howl = new Howl({
        src: [src],
        preload: true,
        volume: 0.5,
        onloaderror: () => {
          console.warn(`Failed to load sound: ${name}`);
        },
      });
      this.sounds.set(name, howl);
    });
    
    this.loaded = true;
  }

  playCorrect() {
    if (!this.enabled) return;
    const sound = CORRECT_SOUNDS[Math.floor(Math.random() * CORRECT_SOUNDS.length)];
    this.play(sound.name);
  }

  playWrong() {
    if (!this.enabled) return;
    const sound = WRONG_SOUNDS[Math.floor(Math.random() * WRONG_SOUNDS.length)];
    this.play(sound.name);
  }

  playFirstBlood() {
    if (!this.enabled) return;
    const sound = FIRST_BLOOD_SOUNDS[0];
    this.play(sound.name);
  }

  private play(name: string) {
    const howl = this.sounds.get(name);
    if (howl) {
      howl.play();
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) {
      this.sounds.forEach(howl => howl.stop());
    }
  }

  isEnabled() {
    return this.enabled;
  }
}

// Singleton
let instance: SoundManager | null = null;

export function getSoundManager(): SoundManager {
  if (!instance) {
    instance = new SoundManager();
  }
  return instance;
}
