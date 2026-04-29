'use client';

import { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useMemeStore } from '@/store/memeStore';

// Auto-dismiss delays (ms) per trigger type
const DISMISS_DELAY: Record<string, number> = {
  correct:    6000,
  firstblood: 8000,
  wrong:      4000,
};

export default function MemeOverlay() {
  const { activePair, triggerType, points, dismiss, loadManifest } = useMemeStore();
  const isVisible = activePair !== null || false;

  // Load manifest on first mount
  useEffect(() => { loadManifest(); }, [loadManifest]);

  // Fire confetti
  const fireConfetti = useCallback(() => {
    if (triggerType === 'correct') {
      confetti({
        particleCount: 500,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#00FF41', '#FFD700', '#FFFFFF', '#9b59ff'],
        ticks: 150,
      });
    } else if (triggerType === 'firstblood') {
      confetti({
        particleCount: 600,
        spread: 120,
        origin: { y: 0.5 },
        colors: ['#FF4444', '#FF0000', '#FFD700', '#FFFFFF'],
        ticks: 200,
      });
      setTimeout(() => {
        confetti({ particleCount: 300, angle: 60,  spread: 80, origin: { x: 0 }, colors: ['#FF4444', '#FF0000', '#FFD700'] });
        confetti({ particleCount: 300, angle: 120, spread: 80, origin: { x: 1 }, colors: ['#FF4444', '#FF0000', '#FFD700'] });
      }, 250);
    }
  }, [triggerType]);

  useEffect(() => {
    if (isVisible && (triggerType === 'correct' || triggerType === 'firstblood')) {
      fireConfetti();
    }
  }, [isVisible, triggerType, fireConfetti]);

  // Auto-dismiss
  useEffect(() => {
    if (!isVisible || !triggerType) return;
    const delay = DISMISS_DELAY[triggerType] ?? 5000;
    const timer = setTimeout(dismiss, delay);
    return () => clearTimeout(timer);
  }, [isVisible, triggerType, dismiss]);

  // Escape key
  useEffect(() => {
    if (!isVisible) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') dismiss(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isVisible, dismiss]);

  const borderColor =
    triggerType === 'wrong' ? 'rgba(255,51,51,0.6)' :
    triggerType === 'firstblood' ? 'rgba(255,68,68,0.6)' :
    'rgba(0,255,65,0.4)';

  const glowColor =
    triggerType === 'wrong' ? 'rgba(255,51,51,0.25)' :
    triggerType === 'firstblood' ? 'rgba(255,68,68,0.25)' :
    'rgba(0,255,65,0.2)';

  return (
    <AnimatePresence>
      {isVisible && triggerType && (
        <>
          {/* Screen vignette */}
          <div style={{
            position: 'fixed', inset: 0, zIndex: 9997, pointerEvents: 'none',
            background: triggerType === 'wrong'
              ? 'radial-gradient(ellipse at center, transparent 30%, rgba(255,51,51,0.12) 100%)'
              : 'radial-gradient(ellipse at center, transparent 30%, rgba(0,255,65,0.07) 100%)',
          }} />

          {/* Overlay backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={dismiss}
            style={{
              position: 'fixed', inset: 0, zIndex: 9998,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer',
              background: 'rgba(5,5,8,0.88)',
            }}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 10 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              style={{ position: 'relative', width: '100%', maxWidth: 520, margin: '0 16px' }}
              onClick={e => e.stopPropagation()}
            >
              {/* First blood banner */}
              {triggerType === 'firstblood' && (
                <motion.div
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.15 }}
                  style={{ textAlign: 'center', marginBottom: 12 }}
                >
                  <span style={{
                    display: 'inline-block',
                    padding: '6px 24px',
                    background: 'rgba(255,51,51,0.15)',
                    border: '1px solid rgba(255,51,51,0.6)',
                    borderRadius: 'var(--radius-sm)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 14, fontWeight: 700,
                    color: '#ff4444', letterSpacing: '0.15em', textTransform: 'uppercase',
                  }}>
                    🩸 FIRST_BLOOD 🩸
                  </span>
                </motion.div>
              )}

              {/* Meme card */}
              <div style={{
                overflow: 'hidden',
                border: `1px solid ${borderColor}`,
                borderRadius: 'var(--radius-lg)',
                boxShadow: `0 0 60px ${glowColor}`,
                background: 'var(--bg-surface)',
              }}>
                {/* Image area */}
                <div style={{
                  position: 'relative',
                  width: '100%', aspectRatio: '16/10',
                  overflow: 'hidden',
                  background: triggerType === 'wrong'
                    ? 'linear-gradient(135deg, #1a0505, #0d0808)'
                    : 'linear-gradient(135deg, #051a0a, #080d08)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {activePair ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={activePair.image}
                      alt={activePair.label ?? triggerType}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  ) : (
                    /* Fallback emoji when no manifest */
                    <div style={{ fontSize: 80 }}>
                      {triggerType === 'wrong' ? '💀' : triggerType === 'firstblood' ? '⚔️' : '🏆'}
                    </div>
                  )}
                </div>

                {/* Bottom bar */}
                <div style={{
                  padding: '16px 24px',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  background: triggerType === 'wrong' ? 'rgba(255,51,51,0.06)' : 'rgba(0,255,65,0.04)',
                  borderTop: `1px solid ${borderColor}`,
                }}>
                  <div>
                    {triggerType !== 'wrong' ? (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', delay: 0.3 }}
                        style={{
                          fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 700,
                          color: 'var(--green-primary)', letterSpacing: '-0.01em',
                        }}
                      >
                        +{points} PTS
                      </motion.span>
                    ) : (
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--red-accent)', fontWeight: 700, letterSpacing: '0.05em' }}>
                        ACCESS_DENIED
                      </span>
                    )}
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', letterSpacing: '0.06em' }}>
                    ESC or CLICK to dismiss
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
