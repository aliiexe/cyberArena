'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';

const ERROR_MESSAGES: Record<string, string> = {
  badEmail:      'INVALID EMAIL: That address is not accepted.',
  badName:       'INVALID NAME: Username is taken or invalid.',
  badDivision:   'REGISTRATION ERROR: Please try again.',
  badKnownEmail: 'EMAIL TAKEN: That email is already registered.',
  badRateLimit:  'RATE LIMITED: Too many attempts — wait and retry.',
};

export default function RegisterPage() {
  const { register } = useAuthStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [agreedToRules, setAgreedToRules] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isValid = name.trim().length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && agreedToRules;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    setError('');
    setIsLoading(true);
    try {
      // division is hardcoded to 'open' — this is an individual CTF
      const result = await register({ name: name.trim(), email, division: 'open' });
      if (result.ok) {
        setSuccess(true);
      } else {
        setError(ERROR_MESSAGES[result.kind] ?? `REGISTRATION FAILED: ${result.message}`);
      }
    } catch {
      setError('SYSTEM ERROR: Connection failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-void)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '48px 24px', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: '30%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 500, height: 500,
        background: 'radial-gradient(circle, rgba(0,255,65,0.04) 0%, transparent 60%)',
        pointerEvents: 'none',
      }} />

      <div style={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 1, animation: 'authFadeIn 0.35s ease both' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{
              width: 32, height: 32,
              border: '1px solid var(--green-dim)',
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

        {/* Card */}
        <div style={{
          position: 'relative',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-lg)',
          padding: 40,
        }}>
          <CornerBrackets />

          {/* ── SUCCESS STATE ── */}
          {success ? (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <div style={{ fontSize: 36, marginBottom: 16 }}>✉</div>
              <h1 style={{
                fontFamily: 'var(--font-mono)', fontSize: 17, fontWeight: 700,
                color: 'var(--green-primary)', letterSpacing: '0.08em', marginBottom: 12,
              }}>
                CHECK_YOUR_EMAIL
              </h1>
              <p style={{
                fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)',
                lineHeight: 1.7, letterSpacing: '0.04em', marginBottom: 24,
              }}>
                A verification link has been sent to <span style={{ color: 'var(--text-primary)' }}>{email}</span>.
                Click the link to activate your account and receive your login token.
              </p>
              <Link
                href="/login"
                style={{
                  display: 'inline-block',
                  padding: '10px 24px',
                  background: 'var(--green-primary)',
                  color: 'var(--bg-void)',
                  fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700,
                  letterSpacing: '0.1em', textTransform: 'uppercase',
                  textDecoration: 'none', borderRadius: 'var(--radius-sm)',
                }}
              >
                &gt; GO_TO_LOGIN
              </Link>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 28, textAlign: 'center' }}>
                <h1 style={{
                  fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 700,
                  color: 'var(--text-primary)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6,
                }}>
                  INITIALIZE_REGISTRATION
                </h1>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
                  Register to join the competition
                </p>
              </div>

              {error && (
                <div
                  style={{
                    marginBottom: 20, padding: '10px 14px',
                    background: 'rgba(255,51,51,0.08)', border: '1px solid rgba(255,51,51,0.3)',
                    borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 12,
                    color: 'var(--red-accent)', letterSpacing: '0.04em',
                  }}
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* TEAM NAME */}
                <div style={{ marginBottom: 14 }}>
                  <label className="input-label">USERNAME</label>
                  <div style={{ position: 'relative' }}>
                    <span style={{
                      position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                      color: 'var(--text-dim)', fontFamily: 'var(--font-mono)', fontSize: 14, pointerEvents: 'none',
                    }}>@</span>
                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="username"
                      required
                      autoComplete="off"
                      className="input-field"
                      style={{ paddingLeft: 36, height: 44 }}
                    />
                  </div>
                </div>

                {/* EMAIL */}
                <div style={{ marginBottom: 14 }}>
                  <label className="input-label">EMAIL_ADDRESS</label>
                  <div style={{ position: 'relative' }}>
                    <span style={{
                      position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                      color: 'var(--text-dim)', fontFamily: 'var(--font-mono)', fontSize: 14, pointerEvents: 'none',
                    }}>✉</span>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="you@grid.net"
                      required
                      className="input-field"
                      style={{ paddingLeft: 36, height: 44 }}
                    />
                  </div>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', marginTop: 5, letterSpacing: '0.04em' }}>
                    A verification email will be sent here.
                  </p>
                </div>

                {/* RULES CHECKBOX */}
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', marginBottom: 24 }}>
                  <div style={{ position: 'relative', marginTop: 2, flexShrink: 0 }}>
                    <input
                      type="checkbox"
                      checked={agreedToRules}
                      onChange={e => setAgreedToRules(e.target.checked)}
                      style={{ opacity: 0, position: 'absolute', width: 0, height: 0 }}
                    />
                    <div style={{
                      width: 16, height: 16,
                      border: `1px solid ${agreedToRules ? 'var(--green-primary)' : 'var(--border-default)'}`,
                      borderRadius: 'var(--radius-sm)',
                      background: agreedToRules ? 'var(--green-primary)' : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'all 0.15s ease',
                    }}>
                      {agreedToRules && (
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--bg-void)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                      )}
                    </div>
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, letterSpacing: '0.03em' }}>
                    I agree to the{' '}
                    <Link href="/rules" style={{ color: 'var(--green-primary)', textDecoration: 'none', fontWeight: 700 }}>
                      Rules_of_Engagement
                    </Link>
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={!isValid || isLoading}
                  style={{
                    width: '100%', height: 48,
                    background: 'var(--green-primary)', color: 'var(--bg-void)',
                    border: 'none', borderRadius: 'var(--radius-sm)',
                    fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700,
                    letterSpacing: '0.1em', textTransform: 'uppercase',
                    cursor: !isValid || isLoading ? 'not-allowed' : 'pointer',
                    opacity: !isValid || isLoading ? 0.5 : 1,
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={e => {
                    if (isValid && !isLoading)
                      (e.currentTarget as HTMLButtonElement).style.background = 'var(--green-dim)';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLButtonElement).style.background = 'var(--green-primary)';
                  }}
                >
                  {isLoading ? 'PROCESSING...' : 'INITIALIZE_REGISTRATION'}
                </button>
              </form>

              <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--border-default)', textAlign: 'center' }}>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
                  Already registered?{' '}
                  <Link href="/login" style={{ color: 'var(--green-primary)', textDecoration: 'none', fontWeight: 700 }}>
                    &gt; SIGN_IN
                  </Link>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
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
