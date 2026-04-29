'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
// challsRead = 1 << 0 — minimum bit that indicates admin access
const isAdmin = (perms?: number) => !!((perms ?? 0) & 1);

const ERROR_MESSAGES: Record<string, string> = {
  badToken:             'ACCESS DENIED: Invalid team token',
  badTokenVerification: 'ACCESS DENIED: Token verification failed',
  badRateLimit:         'RATE LIMITED: Too many attempts — wait and retry',
};

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuthStore();
  const [teamToken, setTeamToken] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const result = await login(teamToken);
      if (result.ok) {
        const { user } = useAuthStore.getState();
        const dest = isAdmin(user?.perms)
          ? '/admin'
          : (searchParams.get('redirect') ?? '/challenges');
        router.push(dest);
      } else {
        setError(ERROR_MESSAGES[result.kind] ?? `ACCESS DENIED: ${result.message}`);
      }
    } catch {
      setError('SYSTEM ERROR: Connection failed');
    } finally {
      setIsLoading(false);
    }
  };

  const isValid = teamToken.trim().length >= 10;

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-void)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 24px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Ambient glow */}
      <div
        style={{
          position: 'absolute',
          top: '30%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 500,
          height: 500,
          background: 'radial-gradient(circle, rgba(0,255,65,0.04) 0%, transparent 60%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1, animation: 'authFadeIn 0.35s ease both' }}>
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

          <div style={{ marginBottom: 28, textAlign: 'center' }}>
            <h1 style={{
              fontFamily: 'var(--font-mono)', fontSize: 18, fontWeight: 700,
              color: 'var(--text-primary)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6,
            }}>
              TERMINAL_ACCESS
            </h1>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
              Enter your access token from your profile
            </p>
          </div>

          {/* Error */}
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
            <div style={{ marginBottom: 28 }}>
              <label className="input-label">ACCESS_TOKEN</label>
              <div style={{ position: 'relative' }}>
                <span style={{
                  position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                  color: 'var(--text-dim)', fontFamily: 'var(--font-mono)', fontSize: 14, pointerEvents: 'none',
                }}>
                  ⬡
                </span>
                <input
                  type="text"
                  value={teamToken}
                  onChange={e => setTeamToken(e.target.value.trim())}
                  placeholder="paste token from profile..."
                  required
                  autoComplete="off"
                  spellCheck={false}
                  className="input-field"
                  style={{
                    paddingLeft: 36,
                    height: 44,
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12,
                  }}
                />
              </div>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', marginTop: 6, letterSpacing: '0.04em' }}>
                Find your token on your profile page after first login.
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading || !isValid}
              suppressHydrationWarning
              style={{
                width: '100%', height: 48,
                background: 'var(--green-primary)', color: 'var(--bg-void)',
                border: 'none', borderRadius: 'var(--radius-sm)',
                fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700,
                letterSpacing: '0.1em', textTransform: 'uppercase',
                cursor: isLoading || !isValid ? 'not-allowed' : 'pointer',
                opacity: isLoading || !isValid ? 0.5 : 1,
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={e => {
                if (!isLoading && isValid)
                  (e.currentTarget as HTMLButtonElement).style.background = 'var(--green-dim)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.background = 'var(--green-primary)';
              }}
            >
              {isLoading ? 'AUTHENTICATING...' : 'INITIATE_SESSION'}
            </button>
          </form>

          <div style={{ marginTop: 28, paddingTop: 20, borderTop: '1px solid var(--border-default)', textAlign: 'center' }}>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
              No account yet?{' '}
              <Link href="/register" style={{ color: 'var(--green-primary)', textDecoration: 'none', fontWeight: 700 }}>
                &gt; REGISTER_HERE
              </Link>
            </p>
          </div>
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
