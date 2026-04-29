'use client';

import { motion } from 'framer-motion';
import type { Challenge } from '@/types/rctf';

interface ChallengeCardProps {
  challenge: Challenge;
  solved: boolean;
  onClick: () => void;
  index: number;
}

const CAT_COLORS: Record<string, string> = {
  web:       '#00d4ff',
  pwn:       '#ff6b35',
  reversing: '#ffaa00',
  crypto:    '#9b59ff',
  forensics: '#00b4a0',
  osint:     '#4a9eff',
  misc:      '#6b7c6e',
  jail:      '#6b7c6e',
};

const DIFF_META: Record<string, { bars: number; color: string; label: string }> = {
  easy:   { bars: 1, color: '#10B981', label: 'Easy'   },
  medium: { bars: 2, color: '#F59E0B', label: 'Medium' },
  hard:   { bars: 3, color: '#EF4444', label: 'Hard'   },
  insane: { bars: 4, color: '#8B5CF6', label: 'Insane' },
};

/** Rough difficulty derived from dynamic points score (fallback when no explicit difficulty). */
function pointsToDiff(pts: number): { bars: number; label: string; color: string } {
  if (pts < 150) return { bars: 1, label: 'Easy',   color: '#10B981' };
  if (pts < 300) return { bars: 2, label: 'Medium', color: '#F59E0B' };
  if (pts < 450) return { bars: 3, label: 'Hard',   color: '#EF4444' };
  return          { bars: 4, label: 'Insane', color: '#8B5CF6' };
}

export default function ChallengeCard({ challenge, solved, onClick, index }: ChallengeCardProps) {
  const catKey = challenge.category.toLowerCase();
  const catColor = CAT_COLORS[catKey] || '#6b7c6e';
  const diff = challenge.difficulty
    ? DIFF_META[challenge.difficulty] ?? pointsToDiff(challenge.points)
    : pointsToDiff(challenge.points);
  const { bars, label, color: diffColor } = diff;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04, ease: 'easeOut' }}
      onClick={onClick}
      style={{
        position: 'relative',
        background: 'var(--bg-surface)',
        border: `1px solid ${solved ? 'var(--green-primary)' : 'var(--border-default)'}`,
        borderRadius: 'var(--radius-md)',
        padding: 20,
        cursor: 'pointer',
        transition: 'all 0.15s ease',
        display: 'flex',
        flexDirection: 'column',
        minHeight: 160,
        overflow: 'hidden',
      }}
      onMouseEnter={e => {
        const el = e.currentTarget;
        if (!solved) el.style.borderColor = 'var(--green-dim)';
        el.style.boxShadow = `0 0 0 1px rgba(0,200,50,0.12) inset`;
      }}
      onMouseLeave={e => {
        const el = e.currentTarget;
        if (!solved) el.style.borderColor = 'var(--border-default)';
        el.style.boxShadow = 'none';
      }}
    >
      {/* Solved badge */}
      {solved && (
        <div style={{
          position: 'absolute', top: 12, right: 12,
          display: 'flex', alignItems: 'center', gap: 4,
          padding: '2px 8px',
          background: 'rgba(0,255,65,0.08)', border: '1px solid var(--green-primary)',
          borderRadius: 'var(--radius-sm)',
          fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700,
          letterSpacing: '0.1em', color: 'var(--green-primary)', textTransform: 'uppercase',
        }}>
          ✓ SOLVED
        </div>
      )}

      {/* Category badge */}
      <div style={{ marginBottom: 12 }}>
        <span className="category-badge" data-category={catKey}>
          {challenge.category}
        </span>
      </div>

      {/* Name */}
      <div style={{
        fontFamily: 'var(--font-sans)', fontSize: 15, fontWeight: 600,
        color: solved ? 'var(--green-primary)' : 'var(--text-primary)',
        lineHeight: 1.3, marginBottom: 8, flex: 1,
      }}>
        {challenge.name}
      </div>

      {/* Description (strip markdown) */}
      <p style={{
        fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5,
        display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
        overflow: 'hidden', marginBottom: 16, fontFamily: 'var(--font-sans)',
      }}>
        {challenge.description.replace(/[#*`\[\]]/g, '').substring(0, 120)}
      </p>

      {/* Bottom row */}
      <div style={{
        display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
        borderTop: '1px solid var(--border-default)', paddingTop: 12, marginTop: 'auto',
      }}>
        <div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 700, color: 'var(--green-primary)', letterSpacing: '-0.02em' }}>
            {challenge.points}
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', marginLeft: 3, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            PTS
          </span>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
            {challenge.solves} <span style={{ color: 'var(--text-dim)' }}>SOLVES</span>
          </div>
        </div>

        {/* Difficulty bars */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3 }}>
          {[6, 9, 12, 15].map((h, i) => (
            <div key={i} style={{
              width: 4, height: i < bars ? h : h - 3, borderRadius: 1,
              background: i < bars ? diffColor : 'var(--border-default)',
              opacity: i < bars ? 1 : 0.35, transition: 'all 0.15s ease',
            }} />
          ))}
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: 10, color: diffColor,
            marginLeft: 4, opacity: 0.9, textTransform: 'uppercase', letterSpacing: '0.05em',
          }}>
            {label}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
