'use client';

import { useState, useEffect, useCallback } from 'react';

interface AdminUser {
  id: string;
  name: string;
  email: string | null;
  division: string;
  perms: number;
  created_at: string;
  solve_count: string;
  score: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | 'admin' | 'player'>('all');
  const [actionPending, setActionPending] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/admin/users');
      if (!res.ok) { setError('Failed to load users'); return; }
      const data = await res.json() as { users: AdminUser[] };
      setUsers(data.users ?? []);
    } catch { setError('Network error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const isAdmin = (u: AdminUser) => (u.perms & 1) === 1;

  const setPerms = async (u: AdminUser, perms: number) => {
    setActionPending(u.id);
    await fetch('/api/admin/users', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: u.id, perms }) });
    await load();
    setActionPending(null);
  };

  const deleteUser = async (u: AdminUser) => {
    if (!confirm(`DELETE user "${u.name}"? This removes all their solves too.`)) return;
    setActionPending(u.id);
    await fetch(`/api/admin/users?id=${u.id}`, { method: 'DELETE' });
    setUsers(prev => prev.filter(x => x.id !== u.id));
    setActionPending(null);
  };

  const filtered = users.filter(u => {
    if (filterRole === 'admin' && !isAdmin(u)) return false;
    if (filterRole === 'player' && isAdmin(u)) return false;
    if (search) { const q = search.toLowerCase(); return u.name.toLowerCase().includes(q) || (u.email ?? '').toLowerCase().includes(q); }
    return true;
  });

  const fBtn = (active: boolean) => ({
    padding: '5px 10px', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.08em', fontWeight: active ? 700 : 400,
    background: active ? 'var(--green-primary)' : 'transparent', color: active ? 'var(--bg-void)' : 'var(--text-secondary)',
    border: 'none', cursor: 'pointer', borderRadius: 'var(--radius-sm)',
  });

  return (
    <div style={{ maxWidth: 1000 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.04em', marginBottom: 4 }}>USER_MANAGEMENT</h2>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)' }}>&gt; {users.length} registered users</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 2, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', padding: 2 }}>
            {(['all','admin','player'] as const).map(r => <button key={r} onClick={() => setFilterRole(r)} style={fBtn(filterRole===r)}>{r.toUpperCase()}</button>)}
          </div>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="> SEARCH..." className="input-field" style={{ height: 30, fontSize: 11, width: 180 }} />
          <button onClick={load} style={{ padding: '5px 10px', background: 'transparent', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', cursor: 'pointer' }}>↻</button>
        </div>
      </div>

      {error && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--red-accent)', marginBottom: 12, padding: '8px 14px', background: 'rgba(255,51,51,0.06)', border: '1px solid rgba(255,51,51,0.2)', borderRadius: 'var(--radius-sm)' }}>{error}</div>}

      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>LOADING...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead><tr>
                <th>USER</th><th style={{ textAlign: 'center' }}>ROLE</th>
                <th style={{ textAlign: 'center' }}>SOLVES</th><th style={{ textAlign: 'center' }}>SCORE</th>
                <th className="hidden md:table-cell">JOINED</th><th style={{ textAlign: 'right' }}>ACTIONS</th>
              </tr></thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: '32px', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>NO USERS FOUND</td></tr>
                ) : filtered.map(u => {
                  const admin = isAdmin(u);
                  const pending = actionPending === u.id;
                  return (
                    <tr key={u.id} style={{ opacity: pending ? 0.5 : 1 }}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 30, height: 30, background: admin ? 'var(--cat-crypto)' : 'var(--cat-pwn)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, color: 'var(--bg-void)', borderRadius: 'var(--radius-sm)', flexShrink: 0 }}>
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{u.name}</div>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', marginTop: 1 }}>{u.email ?? '—'}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', padding: '2px 8px', borderRadius: 'var(--radius-sm)', color: admin ? 'var(--cat-crypto)' : 'var(--text-dim)', background: admin ? 'rgba(155,89,255,0.1)' : 'var(--bg-elevated)', border: `1px solid ${admin ? 'rgba(155,89,255,0.3)' : 'var(--border-default)'}` }}>
                          {admin ? 'ADMIN' : 'PLAYER'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>{u.solve_count}</td>
                      <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', color: 'var(--green-primary)', fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}>{parseInt(u.score).toLocaleString()}</td>
                      <td className="hidden md:table-cell" style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
                          <button onClick={() => setPerms(u, admin ? 0 : 3)} disabled={pending}
                            style={{ padding: '4px 8px', background: 'transparent', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-secondary)', cursor: 'pointer' }}
                            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--cat-crypto)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--cat-crypto)'; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-default)'; }}>
                            {admin ? 'DEMOTE' : 'PROMOTE'}
                          </button>
                          <button onClick={() => deleteUser(u)} disabled={pending}
                            style={{ padding: '4px 8px', background: 'transparent', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-secondary)', cursor: 'pointer' }}
                            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--red-accent)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-danger)'; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-default)'; }}>
                            DELETE
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
