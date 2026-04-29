'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import type { RCTFResponse } from '@/types/rctf';

type VerifyState = 'loading' | 'success' | 'error';

const ERROR_MESSAGES: Record<string, string> = {
  badToken:              'INVALID TOKEN: The verification link is invalid or has expired.',
  badTokenVerification:  'INVALID TOKEN: The verification link is invalid or has expired.',
  badAlreadyVerified:    'ALREADY VERIFIED: This account is already verified.',
  badRateLimit:          'RATE LIMITED: Too many attempts — wait and retry.',
};

export default function VerifyPage() {
  const { fetchUser } = useAuthStore();
  const [state, setState] = useState<VerifyState>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');

    if (!token) {
      setState('error');
      setMessage('No verification token found in URL.');
      return;
    }

    fetch(`/api/proxy/auth/verify?token=${encodeURIComponent(token)}`, { method: 'GET' })
      .then(r => r.json() as Promise<RCTFResponse<{ authToken?: string }>>)
      .then(async data => {
        if (data.kind?.startsWith('good')) {
          await fetchUser();
          setState('success');
        } else {
          setState('error');
          setMessage(ERROR_MESSAGES[data.kind] ?? data.message);
        }
      })
      .catch(() => {
        setState('error');
        setMessage('SYSTEM ERROR: Could not connect to the server.');
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg-void)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '0 24px', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: '30%', left: '50%', transform: 'translate(-50%, -50%)',
        width: 500, height: 500,
        background: 'radial-gradient(circle, rgba(0,255,65,0.04) 0%, transparent 60%)',
        pointerEvents: 'none',
      }} />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{
              width: 32, height: 32, border: '1px solid var(--green-dim)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--green-primary)', fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700,
            }}>
              &gt;_
            </div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 700, color: 'var(--green-primary)', letterSpacing: '0.05em' }}>
              CYBER_ARENA
            </span>
          </Link>
        </div>

        <div style={{
          position: 'relative', background: 'var(--bg-surface)',
          border: '1px solid var(--border-default)', borderRadius: 'var(--radius-lg)', padding: 40,
          textAlign: 'center',
        }}>
          <CornerBrackets />

          {/* LOADING */}
          {state === 'loading' && (
            <>
              <div style={{
                width: 40, height: 40, margin: '0 auto 20px',
                border: '2px solid var(--border-default)',
                borderTop: '2px solid var(--green-primary)',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
              }} />
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
              <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.08em', marginBottom: 8 }}>
                VERIFYING...
              </h1>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
                Processing your verification token
              </p>
            </>
          )}

          {/* SUCCESS */}
          {state === 'success' && (
            <>
              <div style={{ fontSize: 40, marginBottom: 16 }}>✓</div>
              <h1 style={{
                fontFamily: 'var(--font-mono)', fontSize: 17, fontWeight: 700,
                color: 'var(--green-primary)', letterSpacing: '0.08em', marginBottom: 12,
              }}>
                ACCOUNT_VERIFIED
              </h1>
              <p style={{
                fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)',
                lineHeight: 1.8, letterSpacing: '0.04em', marginBottom: 8,
              }}>
                You're in. Your profile page has your{' '}
                <span style={{ color: 'var(--green-primary)', fontWeight: 700 }}>login token</span>
                {' '}— copy and save it now. You'll need it every time you log back in.
              </p>
              <p style={{
                fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)',
                lineHeight: 1.7, letterSpacing: '0.04em', marginBottom: 24,
              }}>
                This token is never emailed — it only lives on your profile.
              </p>
              <Link
                href="/profile"
                style={{
                  display: 'inline-block', padding: '10px 24px',
                  background: 'var(--green-primary)', color: 'var(--bg-void)',
                  fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700,
                  letterSpacing: '0.1em', textTransform: 'uppercase',
                  textDecoration: 'none', borderRadius: 'var(--radius-sm)',
                }}
              >
                &gt; SAVE_MY_TOKEN
              </Link>
            </>
          )}

          {/* ERROR */}
          {state === 'error' && (
            <>
              <div style={{ fontSize: 36, marginBottom: 16 }}>✗</div>
              <h1 style={{
                fontFamily: 'var(--font-mono)', fontSize: 17, fontWeight: 700,
                color: 'var(--red-accent)', letterSpacing: '0.08em', marginBottom: 12,
              }}>
                VERIFICATION_FAILED
              </h1>
              <p style={{
                fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)',
                lineHeight: 1.7, letterSpacing: '0.04em', marginBottom: 24,
              }}>
                {message || 'An unknown error occurred.'}
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link
                  href="/register"
                  style={{
                    display: 'inline-block', padding: '10px 20px',
                    background: 'transparent', color: 'var(--text-secondary)',
                    fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700,
                    letterSpacing: '0.08em', textTransform: 'uppercase',
                    textDecoration: 'none', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-default)',
                  }}
                >
                  TRY_AGAIN
                </Link>
                <Link
                  href="/login"
                  style={{
                    display: 'inline-block', padding: '10px 20px',
                    background: 'var(--green-primary)', color: 'var(--bg-void)',
                    fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700,
                    letterSpacing: '0.08em', textTransform: 'uppercase',
                    textDecoration: 'none', borderRadius: 'var(--radius-sm)',
                  }}
                >
                  GO_TO_LOGIN
                </Link>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function CornerBrackets() {
  const c: React.CSSProperties = {
    position: 'absolute', width: 14, height: 14,
    borderColor: 'var(--green-dim)', borderStyle: 'solid', opacity: 0.5,
  };
  return (
    <>
      <div style={{ ...c, top: 8,    left: 8,  borderWidth: '1px 0 0 1px' }} />
      <div style={{ ...c, top: 8,   right: 8,  borderWidth: '1px 1px 0 0' }} />
      <div style={{ ...c, bottom: 8, left: 8,  borderWidth: '0 0 1px 1px' }} />
      <div style={{ ...c, bottom: 8, right: 8, borderWidth: '0 1px 1px 0' }} />
    </>
  );
}
