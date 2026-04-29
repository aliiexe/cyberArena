'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';
import { useMemeStore } from '@/store/memeStore';
import type { Challenge, ChallengeHint, RCTFResponse, SubmitData, SubmitState, HintData } from '@/types/rctf';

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

interface ChallengeModalProps {
  challenge: Challenge | null;
  solved: boolean;
  onClose: () => void;
  onSolve: () => void;
}

// ── State machine labels ─────────────────────────────────────────────────────
const STATE_BUTTON: Record<SubmitState, string> = {
  idle:       'SUBMIT_FLAG',
  submitting: 'DECRYPTING...',
  correct:    'ACCESS_GRANTED ✓',
  firstblood: 'FIRST_BLOOD 🩸',
  wrong:      'ACCESS_DENIED ✗',
  ratelimited:'RATE_LIMITED',
  cooldown:   'COOLDOWN',
  ended:      'CTF_ENDED',
  notStarted: 'NOT_STARTED',
  solved:     'CHALLENGE_SOLVED',
};

const STATE_BUTTON_BG: Record<SubmitState, string> = {
  idle:       'var(--green-primary)',
  submitting: 'var(--green-dim)',
  correct:    'var(--green-primary)',
  firstblood: 'var(--green-primary)',
  wrong:      'var(--red-accent)',
  ratelimited:'var(--amber-accent)',
  cooldown:   'var(--amber-accent)',
  ended:      'var(--border-default)',
  notStarted: 'var(--border-default)',
  solved:     'var(--green-primary)',
};

function rctfKindToState(kind: string): SubmitState {
  switch (kind) {
    case 'goodFlag':                 return 'correct'; // firstblood handled separately
    case 'badFlag':                  return 'wrong';
    case 'badAlreadySolvedChallenge':return 'solved';
    case 'badRateLimit':             return 'ratelimited';
    case 'badNotStarted':            return 'notStarted';
    case 'badEnded':                 return 'ended';
    default:                         return 'wrong';
  }
}

// ── FlagInput (inline) ───────────────────────────────────────────────────────
function FlagInput({ challengeId, solved, onSolve }: { challengeId: string; solved: boolean; onSolve: () => void }) {
  const [flag, setFlag] = useState('');
  const [submitState, setSubmitState] = useState<SubmitState>(solved ? 'solved' : 'idle');
  const [cooldown, setCooldown] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { showCorrect, showWrong, showFirstBlood } = useMemeStore();

  useEffect(() => {
    if (solved) setSubmitState('solved');
  }, [solved]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => {
      setCooldown(prev => {
        if (prev <= 1) { setSubmitState('idle'); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  const handleSubmit = useCallback(async () => {
    const trimmed = flag.trim();
    if (!trimmed || submitState === 'submitting' || submitState === 'solved') return;

    setSubmitState('submitting');

    try {
      const res = await fetch(`/api/proxy/challs/${challengeId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ flag: trimmed }),
      });
      const data = (await res.json()) as RCTFResponse<SubmitData>;
      const kind = data.kind;

      if (kind === 'goodFlag') {
        const isFirstBlood = data.data?.isFirstBlood ?? false;
        const pts = data.data?.points ?? 0;
        if (isFirstBlood) {
          setSubmitState('firstblood');
          showFirstBlood(pts);
        } else {
          setSubmitState('correct');
          showCorrect(pts);
        }
        onSolve();
      } else if (kind === 'badRateLimit') {
        setSubmitState('ratelimited');
        setCooldown(30);
      } else if (kind === 'badAlreadySolvedChallenge') {
        setSubmitState('solved');
      } else {
        const nextState = rctfKindToState(kind);
        setSubmitState(nextState);
        if (nextState === 'wrong') {
          showWrong();
          if (inputRef.current) {
            inputRef.current.style.animation = 'none';
            inputRef.current.offsetHeight; // reflow
            inputRef.current.style.animation = '';
          }
          setTimeout(() => { setSubmitState('idle'); setFlag(''); inputRef.current?.focus(); }, 2500);
        }
      }
    } catch {
      setSubmitState('wrong');
      setTimeout(() => setSubmitState('idle'), 2000);
    }
  }, [flag, submitState, challengeId, onSolve, showCorrect, showWrong, showFirstBlood]);

  if (submitState === 'solved') {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '14px 16px',
        background: 'rgba(0,255,65,0.05)', border: '1px solid var(--green-primary)',
        borderRadius: 'var(--radius-sm)',
      }}>
        <div style={{
          width: 24, height: 24, background: 'var(--green-primary)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--bg-void)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>
        <span style={{
          fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700,
          color: 'var(--green-primary)', letterSpacing: '0.05em', textTransform: 'uppercase',
        }}>
          CHALLENGE_SOLVED
        </span>
      </div>
    );
  }

  const isDisabled = submitState !== 'idle' || !flag.trim();
  const borderColor =
    submitState === 'wrong'   ? 'var(--red-accent)' :
    submitState === 'correct' || submitState === 'firstblood' ? 'var(--green-primary)' :
    flag.trim() ? 'var(--green-dim)' : 'var(--border-default)';

  return (
    <div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)', marginBottom: 10, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
        FLAG_FORMAT:{' '}
        <span style={{
          color: 'var(--green-primary)', fontWeight: 700,
          background: 'rgba(0,255,65,0.07)', padding: '1px 6px',
          border: '1px solid rgba(0,255,65,0.15)', borderRadius: 'var(--radius-sm)',
        }}>
          CYBERARENA{'{...}'}
        </span>
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <div style={{
          flex: 1, display: 'flex', alignItems: 'center',
          background: 'var(--bg-void)', border: `1px solid ${borderColor}`,
          borderRadius: 'var(--radius-sm)', transition: 'border-color 0.15s ease',
        }}>
          <span style={{
            paddingLeft: 12, fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 700,
            color: flag.trim() ? 'var(--green-primary)' : 'var(--text-dim)',
            flexShrink: 0, transition: 'color 0.15s ease',
          }}>&gt;_</span>
          <input
            ref={inputRef}
            type="text"
            value={flag}
            onChange={e => setFlag(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleSubmit(); } }}
            onPaste={e => { e.preventDefault(); setFlag(e.clipboardData.getData('text').trim()); }}
            placeholder="CYBERARENA{...}"
            disabled={submitState === 'submitting' || submitState === 'ratelimited' || submitState === 'ended' || submitState === 'notStarted'}
            autoComplete="off"
            spellCheck={false}
            style={{
              flex: 1, height: 44, background: 'transparent', border: 'none', outline: 'none',
              color: submitState === 'wrong' ? 'var(--red-accent)' : 'var(--text-primary)',
              fontFamily: 'var(--font-mono)', fontSize: 13, padding: '0 12px',
            }}
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={isDisabled}
          style={{
            height: 44, padding: '0 16px',
            background: STATE_BUTTON_BG[submitState],
            color: ['wrong','ratelimited','cooldown'].includes(submitState) ? '#000' : 'var(--bg-void)',
            border: 'none', borderRadius: 'var(--radius-sm)',
            fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700,
            letterSpacing: '0.08em', textTransform: 'uppercase',
            cursor: isDisabled ? 'not-allowed' : 'pointer',
            opacity: isDisabled && submitState === 'idle' ? 0.35 : 1,
            flexShrink: 0, whiteSpace: 'nowrap', transition: 'all 0.15s ease',
          }}
        >
          {submitState === 'cooldown' || submitState === 'ratelimited' ? `COOLDOWN [${cooldown}s]` : STATE_BUTTON[submitState]}
        </button>
      </div>

      {(submitState === 'ratelimited' || submitState === 'cooldown') && cooldown > 0 && (
        <div style={{ height: 2, background: 'var(--border-default)', marginTop: 10, borderRadius: 1, overflow: 'hidden' }}>
          <div style={{
            height: '100%', background: 'var(--amber-accent)',
            width: `${(cooldown / 30) * 100}%`, transition: 'width 1s linear',
          }} />
        </div>
      )}

      {submitState === 'ended' && (
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--red-accent)', marginTop: 8, letterSpacing: '0.05em' }}>
          The competition has ended. Flag submission is closed.
        </p>
      )}
      {submitState === 'notStarted' && (
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--amber-accent)', marginTop: 8, letterSpacing: '0.05em' }}>
          The competition has not started yet.
        </p>
      )}
    </div>
  );
}

// ── HintItem ─────────────────────────────────────────────────────────────────
function HintItem({ hint, challengeId, index }: { hint: ChallengeHint; challengeId: string; index: number }) {
  const [body, setBody] = useState(hint.body ?? null);
  const [state, setState] = useState<'locked' | 'confirming' | 'loading' | 'error'>('locked');
  const [errMsg, setErrMsg] = useState('');

  const purchased = hint.purchased || body !== null;

  const handlePurchase = async () => {
    if (state === 'confirming') {
      setState('loading');
      try {
        const res = await fetch(`/api/proxy/challs/${challengeId}/hints/${hint.id}`, {
          method: 'POST',
        });
        const data = (await res.json()) as RCTFResponse<HintData>;
        if (data.kind === 'goodHint' && data.data) {
          setBody(data.data.body);
          setState('locked'); // doesn't matter, purchased check will hide button
        } else if (data.kind === 'badInsufficientPoints') {
          setErrMsg('Not enough points to unlock this hint.');
          setState('error');
        } else if (data.kind === 'badAlreadyPurchased') {
          setErrMsg('Already purchased.');
          setState('locked');
        } else {
          setErrMsg(data.message);
          setState('error');
        }
      } catch {
        setErrMsg('Failed to connect.');
        setState('error');
      }
    } else {
      setState('confirming');
    }
  };

  return (
    <div style={{
      background: 'var(--bg-elevated)', border: '1px solid var(--border-default)',
      borderRadius: 'var(--radius-sm)', overflow: 'hidden',
    }}>
      {purchased && body ? (
        <div style={{ padding: '12px 14px', fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          <span style={{
            fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700,
            color: 'var(--amber-accent)', marginRight: 8, textTransform: 'uppercase', letterSpacing: '0.1em',
          }}>
            HINT_{index + 1}
          </span>
          {body}
        </div>
      ) : (
        <div>
          <button
            onClick={handlePurchase}
            disabled={state === 'loading'}
            style={{
              width: '100%', textAlign: 'left', padding: '10px 14px',
              background: state === 'confirming' ? 'rgba(255,170,0,0.06)' : 'transparent',
              border: 'none', cursor: state === 'loading' ? 'wait' : 'pointer',
              fontFamily: 'var(--font-mono)', fontSize: 12,
              color: state === 'confirming' ? 'var(--amber-accent)' : 'var(--text-secondary)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              transition: 'all 0.15s ease', letterSpacing: '0.05em',
            }}
          >
            <span>
              {state === 'confirming'
                ? `CONFIRM: SPEND ${hint.cost} PTS TO UNLOCK HINT_${index + 1}`
                : state === 'loading' ? 'UNLOCKING...'
                : `HINT_${index + 1}`}
            </span>
            {state === 'locked' && (
              <span style={{ color: 'var(--text-dim)', fontSize: 11 }}>COST: {hint.cost} PTS</span>
            )}
            {state === 'confirming' && (
              <span style={{ color: 'var(--amber-accent)', fontSize: 11, fontWeight: 700 }}>CLICK TO CONFIRM</span>
            )}
          </button>
          {state === 'error' && (
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--red-accent)', padding: '0 14px 10px', letterSpacing: '0.04em' }}>
              {errMsg}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// ── ChallengeModal ────────────────────────────────────────────────────────────
export default function ChallengeModal({ challenge, solved, onClose, onSolve }: ChallengeModalProps) {
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  }, [onClose]);

  useEffect(() => {
    if (challenge) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [challenge, handleKeyDown]);

  const catKey = challenge?.category.toLowerCase() ?? 'misc';
  const catColor = CAT_COLORS[catKey] || '#6b7c6e';

  return (
    <AnimatePresence>
      {challenge && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(5,5,8,0.88)' }}
            onClick={onClose}
          />

          {/* Modal */}
          <div style={{ position: 'fixed', inset: 0, zIndex: 101, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 16 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              style={{
                position: 'relative', width: '100%', maxWidth: 700, maxHeight: '88vh',
                display: 'flex', flexDirection: 'column',
                background: 'var(--bg-surface)', border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-lg)', overflow: 'hidden',
              }}
              onClick={e => e.stopPropagation()}
            >
              {/* Color accent line */}
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: catColor, opacity: 0.8 }} />

              {/* Close button */}
              <button
                onClick={onClose}
                style={{
                  position: 'absolute', top: 16, right: 16, zIndex: 10,
                  width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'var(--bg-elevated)', border: '1px solid var(--border-default)',
                  borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                  color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 700,
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-accent)';
                  (e.currentTarget as HTMLButtonElement).style.color = 'var(--green-primary)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-default)';
                  (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)';
                }}
              >
                [×]
              </button>

              {/* Scrollable content */}
              <div style={{ overflow: 'auto', flex: 1 }} className="scrollbar-none">
                {/* Header */}
                <div style={{ padding: '32px 32px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
                    <span className="category-badge" data-category={catKey}>
                      {challenge.category}
                    </span>
                    <div style={{ flex: 1 }} />
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 700, color: 'var(--green-primary)', letterSpacing: '-0.02em' }}>
                        {challenge.points}
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                        PTS
                      </span>
                    </div>
                  </div>

                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.08em', marginBottom: 8, textTransform: 'uppercase' }}>
                    [{challenge.category.toUpperCase()}]
                  </div>
                  <h2 style={{
                    fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 700,
                    color: solved ? 'var(--green-primary)' : 'var(--text-primary)',
                    lineHeight: 1.2, marginBottom: 12, letterSpacing: '-0.01em', textTransform: 'uppercase',
                  }}>
                    {challenge.name}
                  </h2>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)' }}>
                    <span>{challenge.solves} SOLVES</span>
                    <span style={{ color: 'var(--border-default)' }}>│</span>
                    <span>BY {challenge.author.toUpperCase()}</span>
                    {challenge.difficulty && (
                      <>
                        <span style={{ color: 'var(--border-default)' }}>│</span>
                        <span style={{
                          fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
                          color: ({ easy: '#10B981', medium: '#F59E0B', hard: '#EF4444', insane: '#8B5CF6' } as Record<string, string>)[challenge.difficulty] ?? 'var(--text-secondary)',
                        }}>
                          {challenge.difficulty}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div className="markdown-content" style={{ padding: '0 32px 24px', fontSize: 14 }}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                    {challenge.description}
                  </ReactMarkdown>
                </div>

                {/* Files + Hints */}
                <div style={{ padding: '0 32px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {(challenge.files ?? []).length > 0 && (
                    <div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 10 }}>
                        ATTACHMENTS
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {(challenge.files ?? []).map(file => (
                          <a
                            key={file.name}
                            href={file.url}
                            download
                            style={{
                              display: 'inline-flex', alignItems: 'center', gap: 6,
                              padding: '6px 12px', borderRadius: 'var(--radius-sm)',
                              background: 'var(--bg-elevated)', border: '1px solid var(--border-default)',
                              fontFamily: 'var(--font-mono)', fontSize: 12,
                              color: 'var(--text-secondary)', textDecoration: 'none',
                              transition: 'all 0.15s ease',
                            }}
                            onMouseEnter={e => {
                              (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--green-dim)';
                              (e.currentTarget as HTMLAnchorElement).style.color = 'var(--green-primary)';
                            }}
                            onMouseLeave={e => {
                              (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--border-default)';
                              (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-secondary)';
                            }}
                          >
                            ↓ {file.name}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {(challenge.hints ?? []).length > 0 && (
                    <div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 10 }}>
                        HINTS
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {(challenge.hints ?? []).map((hint, i) => (
                          <HintItem key={hint.id} hint={hint} challengeId={challenge.id} index={i} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Flag submission */}
                <div style={{ background: 'var(--bg-elevated)', borderTop: '1px solid var(--border-default)', padding: '24px 32px' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12 }}>
                    SUBMIT_FLAG
                  </div>
                  <FlagInput challengeId={challenge.id} solved={solved} onSolve={onSolve} />
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
