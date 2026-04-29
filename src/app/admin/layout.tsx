'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

const ADMIN_NAV = [
  { href: '/admin',               label: 'DASHBOARD',     icon: '▦' },
  { href: '/admin/challenges',    label: 'CHALLENGES',    icon: '⊞' },
  { href: '/admin/submissions',   label: 'SUBMISSIONS',   icon: '↯' },
  { href: '/admin/users',         label: 'PLAYERS',       icon: '◈' },
  { href: '/admin/announcements', label: 'ANNOUNCEMENTS', icon: '▣' },
  { href: '/admin/memes',          label: 'MEMES',         icon: '🎭' },
  { href: '/admin/settings',      label: 'SETTINGS',      icon: '⚙' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, fetchUser } = useAuthStore();
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => { fetchUser(); }, [fetchUser]);

  useEffect(() => {
    const update = () =>
      setCurrentTime(new Date().toLocaleTimeString('en-US', { hour12: false }));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  const renderNavItem = (item: typeof ADMIN_NAV[0], onClick?: () => void) => {
    const isActive =
      pathname === item.href ||
      (item.href !== '/admin' && pathname.startsWith(item.href));
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onClick}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '9px 16px',
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
          fontWeight: isActive ? 700 : 400,
          letterSpacing: '0.08em',
          color: isActive ? 'var(--green-primary)' : 'var(--text-secondary)',
          textDecoration: 'none',
          background: isActive ? 'rgba(0,255,65,0.06)' : 'transparent',
          borderLeft: `2px solid ${isActive ? 'var(--green-primary)' : 'transparent'}`,
          transition: 'all 0.12s ease',
        }}
        onMouseEnter={e => {
          if (!isActive) {
            (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-primary)';
            (e.currentTarget as HTMLAnchorElement).style.background = 'var(--bg-elevated)';
          }
        }}
        onMouseLeave={e => {
          if (!isActive) {
            (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-secondary)';
            (e.currentTarget as HTMLAnchorElement).style.background = 'transparent';
          }
        }}
      >
        <span style={{ fontSize: 11, opacity: isActive ? 1 : 0.45, width: 14, textAlign: 'center', flexShrink: 0 }}>
          {item.icon}
        </span>
        {item.label}
      </Link>
    );
  };

  const Sidebar = ({ onClick }: { onClick?: () => void }) => (
    <>
      {/* Sidebar header */}
      <div style={{ padding: '14px 16px 12px', borderBottom: '1px solid var(--border-default)' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)', letterSpacing: '0.18em', marginBottom: 4 }}>
          SYSTEM_CONSOLE
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 700, color: 'var(--green-primary)', letterSpacing: '0.06em' }}>
          ADMIN_PANEL
        </div>
      </div>

      <div style={{ padding: '10px 16px 4px', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)', letterSpacing: '0.15em' }}>
        NAVIGATION
      </div>

      <nav style={{ flex: 1, padding: '4px 0', overflowY: 'auto' }}>
        {ADMIN_NAV.map(item => renderNavItem(item, onClick))}
      </nav>

      {/* Sidebar footer */}
      <div style={{ padding: 14, borderTop: '1px solid var(--border-default)' }}>
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, padding: '8px 10px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)' }}>
            <div style={{ width: 24, height: 24, background: 'var(--cat-crypto)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--bg-void)', borderRadius: 'var(--radius-sm)', flexShrink: 0 }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', letterSpacing: '0.04em' }}>
                {user.name.toUpperCase()}
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--cat-crypto)', letterSpacing: '0.1em' }}>ADMIN</div>
            </div>
          </div>
        )}
        <Link
          href="/challenges"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 10px',
            fontFamily: 'var(--font-mono)',
            fontSize: 10,
            color: 'var(--text-dim)',
            textDecoration: 'none',
            letterSpacing: '0.06em',
            transition: 'color 0.15s ease, border-color 0.15s ease',
            border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-sm)',
          }}
          onMouseEnter={e => {
            const el = e.currentTarget as HTMLAnchorElement;
            el.style.color = 'var(--green-primary)';
            el.style.borderColor = 'var(--green-dim)';
          }}
          onMouseLeave={e => {
            const el = e.currentTarget as HTMLAnchorElement;
            el.style.color = 'var(--text-dim)';
            el.style.borderColor = 'var(--border-default)';
          }}
        >
          ← BACK_TO_PLATFORM
        </Link>
      </div>
    </>
  );

  const currentPage = ADMIN_NAV.find(
    n => n.href === pathname || (n.href !== '/admin' && pathname.startsWith(n.href))
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-void)', display: 'flex', flexDirection: 'column' }}>

      {/* ── ADMIN TOP BAR ── */}
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 48,
          background: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border-default)',
          zIndex: 40,
          display: 'flex',
          alignItems: 'center',
          padding: '0 20px',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        {/* Left — logo + breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', marginRight: 14 }}>
            <div style={{ width: 26, height: 26, border: '1px solid var(--green-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--green-primary)', fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>
              &gt;_
            </div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: 'var(--green-primary)', letterSpacing: '0.05em' }}>
              CYBER_ARENA
            </span>
          </Link>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--border-default)', marginRight: 10, userSelect: 'none' }}>/</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)', letterSpacing: '0.1em', fontWeight: 600 }}>
            ADMIN
          </span>
          {currentPage && currentPage.href !== '/admin' && (
            <>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--border-default)', margin: '0 8px', userSelect: 'none' }}>/</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green-primary)', letterSpacing: '0.1em', fontWeight: 700 }}>
                {currentPage.label}
              </span>
            </>
          )}
        </div>

        {/* Right — status + time + mobile toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '3px 10px', background: 'rgba(0,255,65,0.05)', border: '1px solid rgba(0,255,65,0.15)', borderRadius: 'var(--radius-sm)' }}>
            <span className="status-dot" style={{ width: 6, height: 6 }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--green-primary)', letterSpacing: '0.12em', fontWeight: 700 }}>
              SYSTEM LIVE
            </span>
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)', letterSpacing: '0.08em', fontVariantNumeric: 'tabular-nums' }}>
            {currentTime}
          </span>
        </div>
      </header>

      {/* ── SIDEBAR ── */}
      <aside
        style={{ width: 210, position: 'fixed', top: 48, left: 0, bottom: 0, background: 'var(--bg-surface)', borderRight: '1px solid var(--border-default)', zIndex: 30, display: 'flex', flexDirection: 'column' }}
      >
        <Sidebar />
      </aside>

{/* ── MAIN CONTENT ── */}
      <main style={{ marginLeft: 210, flex: 1, padding: '80px 28px 40px', minHeight: '100vh' }}>
        {children}
      </main>
    </div>
  );
}
