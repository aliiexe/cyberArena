'use client';

import Link from 'next/link';
import Navbar from '@/components/Navbar';
import MatrixRain from '@/components/MatrixRain';
import CountdownTimer from '@/components/CountdownTimer';
import { useAuthStore } from '@/store/authStore';

export default function LandingPage() {
  const { isAuthenticated, isLoading } = useAuthStore();
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-void)', position: 'relative', overflowX: 'hidden' }}>
      <Navbar />
      <MatrixRain />

      {/* Scanlines overlay */}
      <div className="scanlines" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 1 }} />

      {/* ── HERO ── */}
      <section className="hero-section">
        <div style={{ maxWidth: 1280, width: '100%', margin: '0 auto' }}>
          <div className="hero-grid">

            {/* LEFT — title + CTA */}
            <div className="hero-left" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

              {/* Status badge */}
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 14px',
                  background: 'rgba(0,255,65,0.05)',
                  border: '1px solid rgba(0,255,65,0.2)',
                  borderRadius: 'var(--radius-sm)',
                  width: 'fit-content',
                }}
              >
                <span className="status-dot" />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--green-primary)', letterSpacing: '0.1em' }}>
                  system.status: ONLINE
                </span>
              </div>

              {/* Title */}
              <div style={{ lineHeight: 1 }}>
                <div
                  className="animate-glitch hero-title"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    color: 'var(--green-primary)',
                    letterSpacing: '-0.02em',
                    textShadow: '0 0 40px rgba(0,255,65,0.22)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  &gt; CYBER_ARENA
                </div>
                <div
                  className="hero-subtitle-text"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    letterSpacing: '-0.02em',
                    marginTop: 6,
                  }}
                >
                  CTF_2026
                </div>
              </div>

              {/* Subtitle */}
              <p style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.75, maxWidth: 460, fontFamily: 'var(--font-sans)' }}>
                The ultimate Capture The Flag competition. Solve challenges across
                web, crypto, reversing, pwn, and more. Prove you&apos;re the best.
              </p>

              {/* CTA buttons */}
              <div className="cta-buttons">
                {!isLoading && isAuthenticated ? (
                  <>
                    {[
                      { href: '/challenges', label: 'CHALLENGES' },
                      { href: '/scoreboard', label: 'SCOREBOARD' },
                      { href: '/rules',      label: 'RULES'       },
                    ].map((btn, i) => (
                      <Link
                        key={btn.href}
                        href={btn.href}
                        className="cta-btn"
                        style={{
                          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                          height: 46, padding: '0 28px',
                          background: i === 0 ? 'var(--green-primary)' : 'transparent',
                          color: i === 0 ? 'var(--bg-void)' : 'var(--green-dim)',
                          fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: i === 0 ? 700 : 600,
                          letterSpacing: '0.1em', textTransform: 'uppercase', textDecoration: 'none',
                          border: i === 0 ? 'none' : '1px solid rgba(0,200,50,0.3)',
                          borderRadius: 'var(--radius-sm)',
                          transition: 'all 0.15s ease',
                          boxShadow: i === 0 ? '0 0 24px rgba(0,255,65,0.15)' : 'none',
                        }}
                        onMouseEnter={e => {
                          const el = e.currentTarget as HTMLAnchorElement;
                          if (i === 0) { el.style.background = 'var(--green-dim)'; el.style.boxShadow = '0 0 32px rgba(0,255,65,0.28)'; }
                          else { el.style.borderColor = 'var(--green-primary)'; el.style.color = 'var(--green-primary)'; el.style.background = 'rgba(0,255,65,0.04)'; }
                        }}
                        onMouseLeave={e => {
                          const el = e.currentTarget as HTMLAnchorElement;
                          if (i === 0) { el.style.background = 'var(--green-primary)'; el.style.boxShadow = '0 0 24px rgba(0,255,65,0.15)'; }
                          else { el.style.borderColor = 'rgba(0,200,50,0.3)'; el.style.color = 'var(--green-dim)'; el.style.background = 'transparent'; }
                        }}
                      >
                        &gt; {btn.label}
                      </Link>
                    ))}
                  </>
                ) : (
                  <>
                    <Link
                      href="/register"
                      className="cta-btn"
                      style={{
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                        height: 46, padding: '0 28px',
                        background: 'var(--green-primary)', color: 'var(--bg-void)',
                        fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700,
                        letterSpacing: '0.1em', textTransform: 'uppercase', textDecoration: 'none',
                        borderRadius: 'var(--radius-sm)', transition: 'background 0.15s ease, box-shadow 0.15s ease',
                        boxShadow: '0 0 24px rgba(0,255,65,0.15)',
                      }}
                      onMouseEnter={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.background = 'var(--green-dim)'; el.style.boxShadow = '0 0 32px rgba(0,255,65,0.28)'; }}
                      onMouseLeave={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.background = 'var(--green-primary)'; el.style.boxShadow = '0 0 24px rgba(0,255,65,0.15)'; }}
                    >
                      &gt; JOIN_THE_ARENA
                    </Link>
                    <Link
                      href="/login"
                      className="cta-btn"
                      style={{
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        height: 46, padding: '0 28px',
                        background: 'transparent', color: 'var(--green-dim)',
                        fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600,
                        letterSpacing: '0.1em', textTransform: 'uppercase', textDecoration: 'none',
                        border: '1px solid rgba(0,200,50,0.3)', borderRadius: 'var(--radius-sm)',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.borderColor = 'var(--green-primary)'; el.style.color = 'var(--green-primary)'; el.style.background = 'rgba(0,255,65,0.04)'; }}
                      onMouseLeave={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.borderColor = 'rgba(0,200,50,0.3)'; el.style.color = 'var(--green-dim)'; el.style.background = 'transparent'; }}
                    >
                      &gt; LOG_IN
                    </Link>
                  </>
                )}
              </div>

              {/* Meta chips */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[
                  { prefix: '$', label: 'flag_format:', value: 'CYBERARENA{...}', valueColor: 'var(--green-primary)' },
                  { prefix: '$', label: 'mode:', value: 'individual', valueColor: 'var(--text-primary)' },
                ].map(chip => (
                  <div
                    key={chip.label}
                    style={{
                      padding: '8px 14px',
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-default)',
                      borderRadius: 'var(--radius-sm)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 12,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <span style={{ color: 'var(--green-dim)', marginRight: 6 }}>{chip.prefix}</span>
                    {chip.label}{' '}
                    <span style={{ color: chip.valueColor, fontWeight: 700 }}>{chip.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT — countdown terminal */}
            <div className="hero-countdown" style={{ display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  maxWidth: 440,
                  background: 'var(--bg-surface)',
                  border: '1px solid rgba(0,200,50,0.18)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '28px 32px',
                  overflow: 'hidden',
                  boxShadow: '0 24px 64px rgba(0,0,0,0.45)',
                }}
              >
                {/* Top accent line */}
                <div style={{
                  position: 'absolute', top: 0, left: 0, right: 0, height: 1,
                  background: 'linear-gradient(90deg, transparent, rgba(0,255,65,0.4), transparent)',
                }} />

                <TerminalCorners />

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
                  <span className="status-dot" />
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.18em' }}>
                    EVENT_COUNTDOWN
                  </span>
                </div>

                <CountdownTimer />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: '1px solid var(--border-default)', padding: '18px 24px', position: 'relative', zIndex: 2 }}>
        <div
          style={{
            maxWidth: 1280,
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            color: 'var(--text-dim)',
          }}
        >
          <span>&gt;_ CYBER ARENA CTF 2026</span>
          <div style={{ display: 'flex', gap: 20 }}>
            {[
              { href: '/rules', label: 'RULES', authOnly: false },
              { href: '/scoreboard', label: 'SCOREBOARD', authOnly: true },
            ].filter(l => !l.authOnly || isAuthenticated).map(link => (
              <Link
                key={link.href}
                href={link.href}
                style={{ color: 'var(--text-dim)', textDecoration: 'none', transition: 'color 0.15s ease', letterSpacing: '0.08em' }}
                onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--green-primary)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-dim)'; }}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </footer>

      <style>{`
        /* ── Hero section ── */
        .hero-section {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 80px 24px 48px;
          position: relative;
          z-index: 2;
        }
        .hero-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 48px;
          align-items: center;
        }
        .hero-title      { font-size: clamp(36px, 6.5vw, 72px); }
        .hero-subtitle-text { font-size: clamp(26px, 4.5vw, 56px); }

        /* ── CTA buttons ── */
        .cta-buttons { display: flex; gap: 10px; flex-wrap: wrap; }
        .cta-btn     { flex-shrink: 0; }

        /* ── Mobile ── */
        @media (max-width: 768px) {
          .hero-section {
            min-height: unset;
            padding: 72px 20px 36px;
            justify-content: flex-start;
          }
          .hero-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }
          .hero-title         { font-size: clamp(28px, 8vw, 48px); white-space: normal; }
          .hero-subtitle-text { font-size: clamp(22px, 6vw, 40px); }

          .cta-buttons { flex-direction: column; }
          .cta-btn     { width: 100%; justify-content: center; }

          .hero-countdown { order: 2; }

          /* Tighten the left column gap on mobile */
          .hero-left { gap: 16px !important; }

          /* Compact countdown card */
          .hero-countdown > div { padding: 20px 20px !important; }
        }
      `}</style>
    </div>
  );
}


/** Terminal corner bracket decoration */
function TerminalCorners() {
  const corner: React.CSSProperties = {
    position: 'absolute',
    width: 12,
    height: 12,
    borderColor: 'rgba(0,200,50,0.4)',
    borderStyle: 'solid',
  };
  return (
    <>
      <div style={{ ...corner, top: 8, left: 8,   borderWidth: '1px 0 0 1px' }} />
      <div style={{ ...corner, top: 8, right: 8,  borderWidth: '1px 1px 0 0' }} />
      <div style={{ ...corner, bottom: 8, left: 8,  borderWidth: '0 0 1px 1px' }} />
      <div style={{ ...corner, bottom: 8, right: 8, borderWidth: '0 1px 1px 0' }} />
    </>
  );
}
