'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';

interface Solve {
  id: string;
  userid: string;
  username: string;
  challengeid: string;
  challengename: string;
  category: string;
  createdat: string;
}

export default function AdminSubmissionsPage() {
  const [solves, setSolves] = useState<Solve[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterUser, setFilterUser] = useState('all');
  const [filterCat, setFilterCat] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 25;

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/admin/solves');
      if (!res.ok) { setError('Failed to load solves'); return; }
      const data = await res.json() as { solves: Solve[] };
      setSolves(data.solves ?? []);
    } catch { setError('Network error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const users = useMemo(() => [...new Set(solves.map(s => s.username))].sort(), [solves]);
  const cats = useMemo(() => [...new Set(solves.map(s => s.category))].sort(), [solves]);

  const filtered = useMemo(() => solves.filter(s => {
    if (filterUser !== 'all' && s.username !== filterUser) return false;
    if (filterCat !== 'all' && s.category !== filterCat) return false;
    if (search) { const q = search.toLowerCase(); return s.username.toLowerCase().includes(q) || s.challengename.toLowerCase().includes(q); }
    return true;
  }), [solves, filterUser, filterCat, search]);

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const exportCSV = () => {
    const csv = ['Time,Player,Challenge,Category', ...filtered.map(s => `${s.createdat},"${s.username}","${s.challengename}",${s.category}`)].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `solves_${new Date().toISOString().split('T')[0]}.csv`; a.click();
  };

  return (
    <div style={{ maxWidth: 1100 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.04em', marginBottom: 4 }}>SUBMISSION_LOG</h2>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)' }}>
            &gt; <span style={{ color: 'var(--green-primary)' }}>{solves.length} solves</span> total
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={load} style={{ padding: '7px 12px', background: 'transparent', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', cursor: 'pointer' }}>↻ RELOAD</button>
          <button onClick={exportCSV} className="btn-primary" style={{ padding: '7px 14px', fontSize: 10 }}>↓ EXPORT_CSV</button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <select value={filterUser} onChange={e => { setFilterUser(e.target.value); setPage(1); }} className="input-field" style={{ height: 30, fontSize: 11, appearance: 'none' }}>
          <option value="all">ALL_PLAYERS</option>
          {users.map(u => <option key={u} value={u}>{u}</option>)}
        </select>
        <select value={filterCat} onChange={e => { setFilterCat(e.target.value); setPage(1); }} className="input-field" style={{ height: 30, fontSize: 11, appearance: 'none' }}>
          <option value="all">ALL_CATEGORIES</option>
          {cats.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="> SEARCH PLAYER / CHALLENGE..." className="input-field" style={{ height: 30, fontSize: 11, flex: 1, minWidth: 200 }} />
      </div>

      {error && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--red-accent)', marginBottom: 12, padding: '8px 14px', background: 'rgba(255,51,51,0.06)', border: '1px solid rgba(255,51,51,0.2)', borderRadius: 'var(--radius-sm)' }}>{error}</div>}

      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>LOADING...</div>
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead><tr><th>TIME</th><th>PLAYER</th><th>CHALLENGE</th><th style={{ textAlign: 'center' }}>CATEGORY</th></tr></thead>
                <tbody>
                  {paginated.length === 0 ? (
                    <tr><td colSpan={4} style={{ textAlign: 'center', padding: '32px', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>NO SOLVES YET</td></tr>
                  ) : paginated.map(s => (
                    <tr key={s.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)', whiteSpace: 'nowrap' }}>
                        {new Date(s.createdat).toLocaleString('en-US', { hour12: false, month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{s.username}</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)' }}>{s.challengename}</td>
                      <td style={{ textAlign: 'center' }}><span className="category-badge" data-category={s.category.toLowerCase()} style={{ fontSize: 9 }}>{s.category.toUpperCase()}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', borderTop: '1px solid var(--border-default)' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)' }}>{(page-1)*perPage+1}–{Math.min(page*perPage,filtered.length)} OF {filtered.length}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1} style={{ padding: '4px 10px', background: 'transparent', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-secondary)', cursor: page===1?'not-allowed':'pointer', opacity: page===1?0.4:1 }}>PREV</button>
                  <button onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages} style={{ padding: '4px 10px', background: 'transparent', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-secondary)', cursor: page===totalPages?'not-allowed':'pointer', opacity: page===totalPages?0.4:1 }}>NEXT</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
