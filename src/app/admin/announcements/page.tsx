'use client';

import { useState, useEffect, useCallback } from 'react';

interface Announcement {
  id: string; title: string; body: string;
  type: 'info' | 'warning' | 'update' | 'urgent';
  pinned: boolean; created_at: string;
}

const TYPE_CFG = {
  info:    { label: 'INFO',    color: '#00d4ff', border: 'rgba(0,212,255,0.4)'  },
  warning: { label: 'WARN',   color: '#f5a623', border: 'rgba(245,166,35,0.4)' },
  update:  { label: 'UPDATE', color: '#00ff41', border: 'rgba(0,255,65,0.4)'   },
  urgent:  { label: 'URGENT', color: '#ff3333', border: 'rgba(255,51,51,0.4)'  },
};

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', body: '', type: 'info' as Announcement['type'] });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/admin/announcements');
    const data = await res.json() as { announcements: Announcement[] };
    setItems(data.announcements ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const submit = async () => {
    if (!form.title.trim() || !form.body.trim()) return;
    setSaving(true);
    if (editId) {
      await fetch('/api/admin/announcements', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editId, ...form }) });
    } else {
      await fetch('/api/admin/announcements', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    }
    setSaving(false);
    setForm({ title: '', body: '', type: 'info' }); setShowForm(false); setEditId(null);
    await load();
  };

  const togglePin = async (a: Announcement) => {
    await fetch('/api/admin/announcements', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: a.id, pinned: !a.pinned }) });
    await load();
  };

  const del = async (id: string) => {
    await fetch(`/api/admin/announcements?id=${id}`, { method: 'DELETE' });
    setItems(p => p.filter(x => x.id !== id));
  };

  const inp: React.CSSProperties = { width: '100%', height: 36, padding: '0 10px', background: 'var(--bg-void)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-primary)', outline: 'none', boxSizing: 'border-box' };
  const lbl: React.CSSProperties = { display: 'block', fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 };

  return (
    <div style={{ maxWidth: 800 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.04em', marginBottom: 4 }}>ANNOUNCEMENTS</h2>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)' }}>&gt; Broadcast messages to all participants</p>
        </div>
        <button onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ title: '', body: '', type: 'info' }); }}
          className={showForm ? 'btn-ghost' : 'btn-primary'} style={{ padding: '7px 14px', fontSize: 10 }}>
          {showForm ? 'CANCEL' : '+ NEW_ANNOUNCEMENT'}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', padding: 20, marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12, alignItems: 'end' }}>
            <div><label style={lbl}>TITLE</label><input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} style={inp} placeholder="Announcement title..." /></div>
            <div><label style={lbl}>TYPE</label>
              <select value={form.type} onChange={e => setForm({...form, type: e.target.value as Announcement['type']})} style={{ ...inp, appearance: 'none', width: 120 }}>
                {Object.keys(TYPE_CFG).map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
              </select>
            </div>
          </div>
          <div><label style={lbl}>MESSAGE</label>
            <textarea value={form.body} onChange={e => setForm({...form, body: e.target.value})} rows={3} style={{ ...inp, height: 'auto', padding: 10, resize: 'vertical', lineHeight: 1.5 }} placeholder="Announcement content..." />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button onClick={() => { setShowForm(false); setEditId(null); }} style={{ padding: '7px 12px', background: 'transparent', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-secondary)', cursor: 'pointer' }}>CANCEL</button>
            <button onClick={submit} disabled={saving || !form.title || !form.body} className="btn-primary" style={{ padding: '7px 14px', fontSize: 10 }}>
              {saving ? 'SAVING...' : editId ? 'SAVE_CHANGES' : 'PUBLISH'}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>LOADING...</div>
      ) : items.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>NO ANNOUNCEMENTS YET</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {items.map(a => {
            const cfg = TYPE_CFG[a.type] ?? TYPE_CFG.info;
            return (
              <div key={a.id} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderLeft: `3px solid ${cfg.border}`, borderRadius: 'var(--radius-md)', padding: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 'var(--radius-sm)', color: cfg.color, background: 'var(--bg-elevated)', border: `1px solid ${cfg.border}`, flexShrink: 0 }}>{cfg.label}</span>
                    <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.title}</h3>
                    {a.pinned && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--amber-accent)', flexShrink: 0 }}>📌 PINNED</span>}
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                    <button onClick={() => togglePin(a)} style={{ padding: '4px 8px', background: 'transparent', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 9, color: a.pinned ? 'var(--amber-accent)' : 'var(--text-dim)', cursor: 'pointer' }}>PIN</button>
                    <button onClick={() => { setForm({ title: a.title, body: a.body, type: a.type }); setEditId(a.id); setShowForm(true); }} style={{ padding: '4px 8px', background: 'transparent', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)', cursor: 'pointer' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--green-primary)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--green-primary)'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-dim)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-default)'; }}>EDIT</button>
                    <button onClick={() => del(a.id)} style={{ padding: '4px 8px', background: 'transparent', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)', cursor: 'pointer' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--red-accent)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-danger)'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-dim)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-default)'; }}>DEL</button>
                  </div>
                </div>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 8 }}>{a.body}</p>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)' }}>{new Date(a.created_at).toLocaleString()}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
