'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

interface Stats {
  totalUsers: number;
  totalSolves: number;
  totalChallenges: number;
  challengesSolveDistribution: { id: string; name: string; category: string; solves: string }[];
}

interface RecentSolve {
  id: string;
  username: string;
  challengename: string;
  category: string;
  createdat: string;
}

const QUICK_ACTIONS = [
  { href: '/admin/challenges',    label: 'MANAGE_CHALLENGES' },
  { href: '/admin/announcements', label: 'POST_ANNOUNCEMENT' },
  { href: '/admin/submissions',   label: 'VIEW_SUBMISSIONS'  },
  { href: '/admin/users',         label: 'MANAGE_USERS'      },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentSolves, setRecentSolves] = useState<RecentSolve[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const upd = () => setCurrentTime(new Date().toLocaleTimeString('en-US', { hour12: false }));
    upd(); const id = setInterval(upd, 1000); return () => clearInterval(id);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, solRes] = await Promise.all([
        fetch('/api/admin/stats'), fetch('/api/admin/solves'),
      ]);
      setStats(await sRes.json() as Stats);
      const solData = await solRes.json() as { solves: RecentSolve[] };
      setRecentSolves((solData.solves ?? []).slice(0, 10));
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const statCards = stats ? [
    { label: 'PLAYERS',    value: stats.totalUsers,      color: 'var(--green-primary)', bg: 'rgba(0,255,65,0.05)',    border: 'rgba(0,255,65,0.15)'   },
    { label: 'CHALLENGES', value: stats.totalChallenges, color: 'var(--cat-crypto)',    bg: 'rgba(155,89,255,0.05)', border: 'rgba(155,89,255,0.15)' },
    { label: 'SOLVES',     value: stats.totalSolves,     color: 'var(--cat-web)',       bg: 'rgba(0,212,255,0.05)',  border: 'rgba(0,212,255,0.15)'  },
  ] : [];

  return (
    <div style={{ maxWidth: 980 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.04em', marginBottom: 4 }}>ADMIN_DASHBOARD</h2>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>&gt; Live system overview</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ padding: '4px 12px', background: 'rgba(0,255,65,0.06)', border: '1px solid rgba(0,255,65,0.2)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="status-dot" style={{ width: 6, height: 6 }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--green-primary)', letterSpacing: '0.12em', fontWeight: 700 }}>SYSTEM LIVE</span>
          </div>
          <code style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)', letterSpacing: '0.06em', fontVariantNumeric: 'tabular-nums' }}>{currentTime}</code>
          <button onClick={load} style={{ padding: '4px 10px', background: 'transparent', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', cursor: 'pointer' }}>↻ REFRESH</button>
        </div>
      </div>

      {loading ? (
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-dim)', padding: '60px 0', textAlign: 'center', letterSpacing: '0.1em' }}>LOADING_DATA...</div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 12 }}>
            {statCards.map(s => (
              <div key={s.label} style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: 'var(--radius-md)', padding: '14px 18px' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 32, fontWeight: 700, color: s.color, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{s.value.toLocaleString()}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)', letterSpacing: '0.12em', textTransform: 'uppercase', marginTop: 6 }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 12, marginBottom: 12 }}>
            <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
              <div style={{ padding: '9px 16px', borderBottom: '1px solid var(--border-default)', background: 'var(--bg-elevated)' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.12em' }}>QUICK_ACTIONS</span>
              </div>
              {QUICK_ACTIONS.map(a => (
                <Link key={a.href} href={a.href}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 16px', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)', textDecoration: 'none', transition: 'all 0.1s ease' }}
                  onMouseEnter={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.color = 'var(--green-primary)'; el.style.background = 'var(--bg-elevated)'; }}
                  onMouseLeave={e => { const el = e.currentTarget as HTMLAnchorElement; el.style.color = 'var(--text-secondary)'; el.style.background = 'transparent'; }}>
                  <span style={{ color: 'var(--green-dim)', fontSize: 10 }}>&gt;</span>{a.label}
                </Link>
              ))}
            </div>

            <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 16px', borderBottom: '1px solid var(--border-default)', background: 'var(--bg-elevated)' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.12em' }}>RECENT_SOLVES</span>
                <Link href="/admin/submissions" style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', textDecoration: 'none' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--green-primary)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-dim)'; }}>VIEW_ALL →</Link>
              </div>
              {recentSolves.length === 0 ? (
                <div style={{ padding: '24px 16px', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)', textAlign: 'center' }}>NO_SOLVES_YET</div>
              ) : recentSolves.map((s, i) => (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 16px', borderBottom: i < recentSolves.length - 1 ? '1px solid var(--border-default)' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', flexShrink: 0, background: 'var(--green-primary)', boxShadow: '0 0 6px rgba(0,255,65,0.5)', display: 'inline-block' }} />
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', minWidth: 100 }}>{s.username}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>→ {s.challengename}</span>
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', flexShrink: 0, marginLeft: 12 }}>
                    {new Date(s.createdat).toLocaleTimeString('en-US', { hour12: false })}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {stats && stats.challengesSolveDistribution.length > 0 && (
            <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 20px', borderBottom: '1px solid var(--border-default)', background: 'var(--bg-elevated)' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.12em' }}>SOLVE_DISTRIBUTION</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)' }}>all challenges</span>
              </div>
              <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {stats.challengesSolveDistribution.slice(0, 10).map(ch => {
                  const solves = parseInt(ch.solves);
                  const max = parseInt(stats.challengesSolveDistribution[0]?.solves ?? '1') || 1;
                  const pct = max > 0 ? Math.min(100, (solves / max) * 100) : 0;
                  const barColor = pct > 60 ? 'var(--green-primary)' : pct > 30 ? 'var(--cat-web)' : 'var(--cat-pwn)';
                  return (
                    <div key={ch.id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-secondary)', width: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flexShrink: 0 }}>{ch.name}</span>
                      <div style={{ flex: 1, height: 3, background: 'var(--bg-elevated)', borderRadius: 1, overflow: 'hidden', position: 'relative' }}>
                        <div style={{ position: 'absolute', inset: 0, right: 'auto', width: `${pct}%`, background: barColor }} />
                      </div>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: pct > 0 ? barColor : 'var(--text-dim)', fontVariantNumeric: 'tabular-nums', width: 20, textAlign: 'right', flexShrink: 0 }}>{solves}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
