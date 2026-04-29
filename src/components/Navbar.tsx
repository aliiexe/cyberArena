'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

const AUTH_NAV_LINKS = [
  { href: '/challenges', label: 'CHALLENGES' },
  { href: '/scoreboard', label: 'SCOREBOARD' },
  { href: '/rules',      label: 'RULES'       },
];

const PUBLIC_NAV_LINKS = [
  { href: '/rules', label: 'RULES' },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, isAdmin, isLoading, logout } = useAuthStore();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const navLinks = isAuthenticated ? AUTH_NAV_LINKS : PUBLIC_NAV_LINKS;

  return (
    <>
      <nav
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          background: 'var(--bg-void)',
          borderBottom: '1px solid var(--border-default)',
        }}
      >
        {/* 1px glow line */}
        <div style={{
          position: 'absolute',
          bottom: -1,
          left: 0,
          right: 0,
          height: 1,
          background: 'rgba(0,255,65,0.08)',
          pointerEvents: 'none',
        }} />

        {/* Main bar */}
        <div
          style={{
            width: '100%',
            maxWidth: 1280,
            margin: '0 auto',
            padding: '0 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 48,
          }}
        >
          {/* Logo */}
          <Link
            href="/"
            style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                border: '1px solid var(--green-dim)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--green-primary)',
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              &gt;_
            </div>
            <span
              className="animate-crt-flicker"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 15,
                fontWeight: 700,
                color: 'var(--green-primary)',
                letterSpacing: '0.05em',
              }}
            >
              CYBER_ARENA
            </span>
          </Link>

          {/* Center nav — desktop only */}
          <div
            className="hidden md:flex items-center"
            style={{ gap: 0 }}
          >
            {navLinks.map(link => {
              const isActive = pathname === link.href || pathname.startsWith(link.href + '/');
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  style={{
                    padding: '0 16px',
                    height: 48,
                    display: 'flex',
                    alignItems: 'center',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: '1.5px',
                    textTransform: 'uppercase',
                    color: isActive ? 'var(--green-primary)' : 'var(--text-secondary)',
                    textDecoration: 'none',
                    transition: 'color 0.15s ease',
                    borderBottom: isActive ? '2px solid var(--green-primary)' : '2px solid transparent',
                    position: 'relative',
                    top: 1,
                  }}
                >
                  {link.label}
                </Link>
              );
            })}

            {/* Admin link — only shown to admins */}
            {isAdmin && (() => {
              const isActive = pathname === '/admin' || pathname.startsWith('/admin/');
              return (
                <Link
                  href="/admin"
                  style={{
                    padding: '0 14px',
                    height: 44,
                    marginLeft: 8,
                    display: 'flex',
                    alignItems: 'center',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '1.5px',
                    textTransform: 'uppercase',
                    color: isActive ? 'var(--bg-void)' : 'var(--green-primary)',
                    textDecoration: 'none',
                    background: isActive ? 'var(--green-primary)' : 'rgba(0,255,65,0.07)',
                    border: '1px solid rgba(0,255,65,0.35)',
                    borderRadius: 'var(--radius-sm)',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={e => {
                    const el = e.currentTarget as HTMLAnchorElement;
                    el.style.background = 'var(--green-primary)';
                    el.style.color = 'var(--bg-void)';
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget as HTMLAnchorElement;
                    el.style.background = isActive ? 'var(--green-primary)' : 'rgba(0,255,65,0.07)';
                    el.style.color = isActive ? 'var(--bg-void)' : 'var(--green-primary)';
                  }}
                >
                  ⚙ ADMIN
                </Link>
              );
            })()}
          </div>

          {/* Right side */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* Profile dropdown — desktop (always visible when authenticated) */}
            {!isLoading && isAuthenticated && user ? (
              <div ref={profileRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '5px 12px',
                    background: 'transparent',
                    border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    color: 'var(--text-secondary)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: '0.05em',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--green-dim)';
                    (e.currentTarget as HTMLButtonElement).style.color = 'var(--green-primary)';
                  }}
                  onMouseLeave={e => {
                    if (!isProfileOpen) {
                      (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-default)';
                      (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)';
                    }
                  }}
                >
                  <span style={{
                    width: 18,
                    height: 18,
                    background: 'var(--green-primary)',
                    color: 'var(--bg-void)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 10,
                    fontWeight: 700,
                    flexShrink: 0,
                  }}>
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden sm:inline">{user.name}</span>
                  <svg
                    width="10" height="10" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" strokeWidth="2.5"
                    strokeLinecap="round" strokeLinejoin="round"
                    style={{
                      transition: 'transform 0.15s',
                      transform: isProfileOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      opacity: 0.6,
                    }}
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>

                {isProfileOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 8px)',
                      width: 180,
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-default)',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                      zIndex: 60,
                    }}
                  >
                    <Link
                      href="/profile"
                      onClick={() => setIsProfileOpen(false)}
                      style={{
                        display: 'block',
                        padding: '10px 14px',
                        fontFamily: 'var(--font-mono)',
                        fontSize: 11,
                        fontWeight: 600,
                        letterSpacing: '0.06em',
                        color: 'var(--text-secondary)',
                        textDecoration: 'none',
                        transition: 'all 0.15s ease',
                        borderBottom: '1px solid var(--border-default)',
                      }}
                      onMouseEnter={e => {
                        (e.currentTarget as HTMLAnchorElement).style.background = 'var(--bg-elevated)';
                        (e.currentTarget as HTMLAnchorElement).style.color = 'var(--green-primary)';
                      }}
                      onMouseLeave={e => {
                        (e.currentTarget as HTMLAnchorElement).style.background = 'transparent';
                        (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-secondary)';
                      }}
                    >
                      OPERATOR_PROFILE
                    </Link>
                    <button
                      onClick={() => { setIsProfileOpen(false); logout(); }}
                      style={{
                        display: 'block',
                        width: '100%',
                        textAlign: 'left',
                        padding: '10px 14px',
                        fontFamily: 'var(--font-mono)',
                        fontSize: 11,
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        color: 'var(--red-accent)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={e => {
                        (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,51,51,0.08)';
                      }}
                      onMouseLeave={e => {
                        (e.currentTarget as HTMLButtonElement).style.background = 'none';
                      }}
                    >
                      DISCONNECT
                    </button>
                  </div>
                )}
              </div>
            ) : null}

            {/* Login / Register — desktop only */}
            {!isLoading && !isAuthenticated ? (
              <div className="hidden md:flex items-center" style={{ gap: 8 }}>
                <Link
                  href="/login"
                  style={{
                    display: 'inline-flex', alignItems: 'center',
                    height: 32, padding: '0 14px',
                    background: 'transparent', border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-sm)',
                    fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 600,
                    letterSpacing: '0.08em', color: 'var(--text-secondary)',
                    textDecoration: 'none', textTransform: 'uppercase',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--border-accent)';
                    (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-primary)';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--border-default)';
                    (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-secondary)';
                  }}
                >
                  LOG_IN
                </Link>
                <Link
                  href="/register"
                  style={{
                    display: 'inline-flex', alignItems: 'center',
                    height: 32, padding: '0 14px',
                    background: 'var(--green-primary)', border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700,
                    letterSpacing: '0.08em', color: 'var(--bg-void)',
                    textDecoration: 'none', textTransform: 'uppercase',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.background = 'var(--green-dim)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.background = 'var(--green-primary)'; }}
                >
                  REGISTER
                </Link>
              </div>
            ) : null}

            {/* Hamburger — mobile only */}
            <button
              className="flex md:hidden"
              onClick={() => setIsMobileMenuOpen(v => !v)}
              aria-label="Toggle menu"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 36,
                height: 36,
                background: 'transparent',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
                color: 'var(--text-secondary)',
                flexShrink: 0,
              }}
            >
              {isMobileMenuOpen ? (
                /* X icon */
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              ) : (
                /* Hamburger icon */
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M3 12h18M3 6h18M3 18h18" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {isMobileMenuOpen && (
          <div
            className="flex md:hidden"
            style={{
              flexDirection: 'column',
              borderTop: '1px solid var(--border-default)',
              background: 'var(--bg-void)',
              padding: '8px 0 12px',
            }}
          >
            {/* Nav links */}
            {navLinks.map(link => {
              const isActive = pathname === link.href || pathname.startsWith(link.href + '/');
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{
                    display: 'block',
                    padding: '12px 20px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 13,
                    fontWeight: 600,
                    letterSpacing: '1.5px',
                    textTransform: 'uppercase',
                    color: isActive ? 'var(--green-primary)' : 'var(--text-secondary)',
                    textDecoration: 'none',
                    borderLeft: isActive ? '2px solid var(--green-primary)' : '2px solid transparent',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {isActive ? '▶ ' : '  '}{link.label}
                </Link>
              );
            })}

            {/* Auth actions */}
            {!isLoading && !isAuthenticated && (
              <div style={{ display: 'flex', gap: 8, padding: '10px 20px 4px' }}>
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{
                    flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    height: 40,
                    background: 'transparent', border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-sm)',
                    fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600,
                    letterSpacing: '0.08em', color: 'var(--text-secondary)',
                    textDecoration: 'none', textTransform: 'uppercase',
                  }}
                >
                  LOG_IN
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{
                    flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    height: 40,
                    background: 'var(--green-primary)', border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700,
                    letterSpacing: '0.08em', color: 'var(--bg-void)',
                    textDecoration: 'none', textTransform: 'uppercase',
                  }}
                >
                  REGISTER
                </Link>
              </div>
            )}

            {/* Authenticated: extra links */}
            {!isLoading && isAuthenticated && user && (
              <>
                <div style={{ margin: '8px 20px', height: 1, background: 'var(--border-default)' }} />

                {/* Admin panel link — mobile */}
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setIsMobileMenuOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      margin: '4px 16px',
                      padding: '10px 14px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 12,
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      color: 'var(--green-primary)',
                      textDecoration: 'none',
                      background: 'rgba(0,255,65,0.07)',
                      border: '1px solid rgba(0,255,65,0.3)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    ⚙ ADMIN_PANEL
                  </Link>
                )}

                <Link
                  href="/profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{
                    display: 'block',
                    padding: '12px 20px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: '0.08em',
                    color: 'var(--text-secondary)',
                    textDecoration: 'none',
                  }}
                >
                  OPERATOR_PROFILE
                </Link>
                <button
                  onClick={() => { setIsMobileMenuOpen(false); logout(); }}
                  style={{
                    display: 'block',
                    width: '100%',
                    textAlign: 'left',
                    padding: '12px 20px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    color: 'var(--red-accent)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  DISCONNECT
                </button>
              </>
            )}
          </div>
        )}
      </nav>
    </>
  );
}
