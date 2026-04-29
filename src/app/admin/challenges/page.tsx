'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
// uses built-in crypto.randomUUID

type Difficulty = 'easy' | 'medium' | 'hard' | 'insane';

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard', 'insane'];

const DIFF_COLORS: Record<Difficulty, string> = {
  easy:   '#10B981',
  medium: '#F59E0B',
  hard:   '#EF4444',
  insane: '#8B5CF6',
};

interface RCTFChallenge {
  id: string;
  name: string;
  description: string;
  category: string;
  author: string;
  flag: string;
  points: { min: number; max: number };
  files: { name: string; url: string }[];
  tiebreakEligible: boolean;
  enabled: boolean;
  difficulty?: Difficulty;
  solves?: number;
}

interface FormData {
  name: string;
  category: string;
  description: string;
  author: string;
  flag: string;
  pointsMax: number;
  pointsMin: number;
  tiebreakEligible: boolean;
  enabled: boolean;
  difficulty: Difficulty;
  files: { name: string; url: string }[];
}

const EMPTY_FORM: FormData = {
  name: '', category: 'web', description: '', author: '', flag: 'CYBERARENA{',
  pointsMax: 500, pointsMin: 50, tiebreakEligible: true, enabled: true, difficulty: 'medium', files: [],
};

const CATEGORIES = ['web','pwn','crypto','rev','misc','osint','forensics','jail'];

const CAT_COLORS: Record<string, string> = {
  web: 'var(--cat-web)', pwn: 'var(--cat-pwn)', crypto: 'var(--cat-crypto)',
  rev: 'var(--cat-rev)', misc: 'var(--cat-misc)', osint: 'var(--cat-osint)',
  forensics: 'var(--cat-forensics)', jail: 'var(--cat-jail)',
};

export default function AdminChallengesPage() {
  const [challenges, setChallenges] = useState<RCTFChallenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [newFileRow, setNewFileRow] = useState({ name: '', url: '' });
  const [uploadingIdx, setUploadingIdx] = useState<number | 'new' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetRef = useRef<number | 'new' | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/proxy/admin/challs');
      const data = await res.json() as { kind: string; data: RCTFChallenge[] | RCTFChallenge };
      if (data.kind === 'goodChallenges') {
        setChallenges(Array.isArray(data.data) ? data.data : [data.data]);
      } else {
        setError(data.kind);
      }
    } catch { setError('Network error'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const filtered = challenges.filter(c => {
    if (filterCat !== 'all' && c.category !== filterCat) return false;
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const openCreate = () => { setForm(EMPTY_FORM); setEditId(null); setShowModal(true); };
  const openEdit = (ch: RCTFChallenge) => {
    setForm({ name: ch.name, category: ch.category, description: ch.description, author: ch.author, flag: ch.flag, pointsMax: ch.points.max, pointsMin: ch.points.min, tiebreakEligible: ch.tiebreakEligible, enabled: ch.enabled ?? true, difficulty: ch.difficulty ?? 'medium', files: ch.files ?? [] });
    setEditId(ch.id); setShowModal(true);
  };

  const save = async () => {
    if (!form.name || !form.flag || !form.author) return;
    setSaving(true); setError('');
    const id = editId ?? crypto.randomUUID();
    const body = { data: { id, name: form.name, category: form.category, description: form.description, author: form.author, flag: form.flag, points: { max: form.pointsMax, min: form.pointsMin }, tiebreakEligible: form.tiebreakEligible, enabled: form.enabled, difficulty: form.difficulty, files: form.files } };
    try {
      const res = await fetch(`/api/proxy/admin/challs/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json() as { kind: string };
      if (data.kind === 'goodChallengeUpdate') {
        setShowModal(false); setEditId(null);
        await load();
      } else { setError(data.kind); }
    } catch { setError('Save failed'); }
    finally { setSaving(false); }
  };

  const del = async (id: string) => {
    if (!confirm('Delete this challenge? All solves will be lost.')) return;
    try {
      await fetch(`/api/proxy/admin/challs/${id}`, { method: 'DELETE' });
      setChallenges(prev => prev.filter(c => c.id !== id));
    } catch { setError('Delete failed'); }
  };

  const triggerUpload = (idx: number | 'new') => {
    uploadTargetRef.current = idx;
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const idx = uploadTargetRef.current;
    if (idx === null) return;

    setUploadingIdx(idx);
    // Reset input so the same file can be re-selected
    e.target.value = '';

    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/challenges/upload', { method: 'POST', body: fd });
      const data = await res.json() as { ok: boolean; url?: string; name?: string; message?: string };
      if (!data.ok) { setError(data.message ?? 'Upload failed'); return; }
      const url  = data.url  ?? '';
      const name = data.name ?? file.name;
      if (idx === 'new') {
        setNewFileRow({ name, url });
      } else {
        const fl = [...form.files];
        fl[idx] = { name: fl[idx].name || name, url };
        setForm({ ...form, files: fl });
      }
    } catch {
      setError('Upload failed');
    } finally {
      setUploadingIdx(null);
      uploadTargetRef.current = null;
    }
  };

  const inp: React.CSSProperties = { height: 36, padding: '0 10px', background: 'var(--bg-void)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-primary)', outline: 'none', width: '100%', boxSizing: 'border-box' };
  const lbl: React.CSSProperties = { display: 'block', fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 };

  return (
    <div style={{ maxWidth: 1100 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.04em', marginBottom: 4 }}>CHALLENGE_MANAGEMENT</h2>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)' }}>&gt; {challenges.length} challenges in rCTF</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={load} style={{ padding: '7px 12px', background: 'transparent', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', cursor: 'pointer' }}>↻ RELOAD</button>
          <button onClick={openCreate} className="btn-primary" style={{ padding: '7px 14px', fontSize: 10 }}>+ NEW_CHALLENGE</button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        {['all', ...CATEGORIES].map(cat => {
          const active = filterCat === cat;
          const color = cat === 'all' ? 'var(--green-primary)' : (CAT_COLORS[cat] ?? 'var(--text-secondary)');
          return (
            <button key={cat} onClick={() => setFilterCat(cat)} style={{ padding: '5px 10px', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.08em', fontWeight: 700, background: active ? color : 'transparent', color: active ? 'var(--bg-void)' : color, border: `1px solid ${active ? color : 'var(--border-default)'}`, borderRadius: 'var(--radius-sm)', cursor: 'pointer', whiteSpace: 'nowrap' }}>
              {cat.toUpperCase()} {cat !== 'all' && `(${challenges.filter(c => c.category === cat).length})`}
            </button>
          );
        })}
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="> SEARCH..." className="input-field" style={{ height: 30, fontSize: 11, marginLeft: 'auto', width: 200 }} />
      </div>

      {error && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--red-accent)', marginBottom: 12, padding: '8px 14px', background: 'rgba(255,51,51,0.06)', border: '1px solid rgba(255,51,51,0.2)', borderRadius: 'var(--radius-sm)' }}>ERROR: {error}</div>}

      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>LOADING...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead><tr>
                <th>CHALLENGE</th><th>CATEGORY</th><th style={{ textAlign: 'center' }}>DIFFICULTY</th><th style={{ textAlign: 'center' }}>POINTS (MIN/MAX)</th>
                <th style={{ textAlign: 'center' }}>SOLVES</th><th style={{ textAlign: 'center' }}>STATUS</th><th style={{ textAlign: 'right' }}>ACTIONS</th>
              </tr></thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: '32px', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>NO CHALLENGES — CREATE ONE ABOVE</td></tr>
                ) : filtered.map(ch => (
                  <tr key={ch.id}>
                    <td>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{ch.name}</div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', marginTop: 1 }}>by {ch.author}</div>
                    </td>
                    <td><span className="category-badge" data-category={ch.category.toLowerCase()}>{ch.category.toUpperCase()}</span></td>
                    <td style={{ textAlign: 'center' }}>
                      {ch.difficulty ? (
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: DIFF_COLORS[ch.difficulty], background: `${DIFF_COLORS[ch.difficulty]}18`, border: `1px solid ${DIFF_COLORS[ch.difficulty]}50`, borderRadius: 3, padding: '2px 6px' }}>
                          {ch.difficulty}
                        </span>
                      ) : (
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)' }}>—</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                      {ch.points.min} / {ch.points.max}
                    </td>
                    <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>{ch.solves ?? 0}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, letterSpacing: '0.05em', color: ch.enabled ? 'var(--green-primary)' : 'var(--red-accent)', background: ch.enabled ? 'rgba(0,255,65,0.07)' : 'rgba(255,51,51,0.07)', border: `1px solid ${ch.enabled ? 'rgba(0,255,65,0.3)' : 'rgba(255,51,51,0.3)'}`, borderRadius: 3, padding: '2px 6px' }}>
                        {ch.enabled ? 'ON' : 'OFF'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
                        <button onClick={() => openEdit(ch)} style={{ padding: '4px 8px', background: 'transparent', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-secondary)', cursor: 'pointer' }}
                          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--green-primary)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--green-primary)'; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-default)'; }}>EDIT</button>
                        <button onClick={() => del(ch.id)} style={{ padding: '4px 8px', background: 'transparent', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-secondary)', cursor: 'pointer' }}
                          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--red-accent)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-danger)'; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-default)'; }}>DEL</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <>
          <div onClick={() => setShowModal(false)} style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(5,5,8,0.85)' }} />
          <div style={{ position: 'fixed', inset: 0, zIndex: 101, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '32px 16px', overflowY: 'auto' }}>
            <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 620, background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border-default)' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{editId ? 'EDIT_CHALLENGE' : 'CREATE_CHALLENGE'}</span>
                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--text-secondary)' }}>[×]</button>
              </div>
              <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16, maxHeight: '65vh', overflowY: 'auto' }}>
                <div><label style={lbl}>NAME *</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} style={inp} placeholder="Challenge name" /></div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12 }}>
                  <div><label style={lbl}>CATEGORY</label>
                    <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} style={{ ...inp, appearance: 'none' }}>
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={lbl}>DIFFICULTY</label>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {DIFFICULTIES.map(d => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setForm({...form, difficulty: d})}
                          style={{
                            flex: 1, padding: '7px 0', border: `1px solid ${form.difficulty === d ? DIFF_COLORS[d] : 'var(--border-default)'}`,
                            borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700,
                            letterSpacing: '0.06em', textTransform: 'uppercase', cursor: 'pointer',
                            background: form.difficulty === d ? `${DIFF_COLORS[d]}18` : 'var(--bg-void)',
                            color: form.difficulty === d ? DIFF_COLORS[d] : 'var(--text-dim)',
                            transition: 'all 0.12s ease',
                          }}
                        >{d}</button>
                      ))}
                    </div>
                  </div>
                  <div><label style={lbl}>POINTS MAX</label><input type="number" value={form.pointsMax} onChange={e => setForm({...form, pointsMax: parseInt(e.target.value)||0})} style={inp} /></div>
                  <div><label style={lbl}>POINTS MIN</label><input type="number" value={form.pointsMin} onChange={e => setForm({...form, pointsMin: parseInt(e.target.value)||0})} style={inp} /></div>
                </div>
                <div><label style={lbl}>DESCRIPTION (MARKDOWN)</label>
                  <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={6} style={{ ...inp, height: 'auto', padding: 10, resize: 'vertical', lineHeight: 1.5 }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div><label style={lbl}>AUTHOR *</label><input value={form.author} onChange={e => setForm({...form, author: e.target.value})} style={inp} /></div>
                  <div><label style={lbl}>FLAG *</label><input value={form.flag} onChange={e => setForm({...form, flag: e.target.value})} style={inp} placeholder="CYBERARENA{...}" /></div>
                </div>
                {/* Files */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
                    <label style={{ ...lbl, marginBottom: 0 }}>FILES</label>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-dim)', letterSpacing: '0.06em' }}>URL or ↑ UPLOAD</span>
                  </div>
                  {/* hidden file input shared by all rows */}
                  <input ref={fileInputRef} type="file" style={{ display: 'none' }} onChange={handleFileUpload} />

                  {form.files.map((f, i) => (
                    <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 6, alignItems: 'center' }}>
                      <input
                        value={f.name}
                        onChange={e => { const fl = [...form.files]; fl[i] = {...fl[i], name: e.target.value}; setForm({...form, files: fl}); }}
                        style={{ ...inp, flex: '0 0 150px' }}
                        placeholder="filename.zip"
                      />
                      <input
                        value={f.url}
                        onChange={e => { const fl = [...form.files]; fl[i] = {...fl[i], url: e.target.value}; setForm({...form, files: fl}); }}
                        style={{ ...inp, flex: 1, color: f.url.startsWith('/uploads/') ? 'var(--green-dim)' : 'var(--text-primary)' }}
                        placeholder="https://... or upload →"
                      />
                      <button
                        onClick={() => triggerUpload(i)}
                        disabled={uploadingIdx === i}
                        title="Upload file"
                        style={{ background: 'transparent', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', color: uploadingIdx === i ? 'var(--text-dim)' : 'var(--text-secondary)', cursor: uploadingIdx === i ? 'wait' : 'pointer', padding: '4px 8px', fontFamily: 'var(--font-mono)', fontSize: 11, flexShrink: 0, transition: 'all 0.15s' }}
                        onMouseEnter={e => { if (uploadingIdx !== i) (e.currentTarget as HTMLButtonElement).style.color = 'var(--green-primary)'; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)'; }}
                      >
                        {uploadingIdx === i ? '…' : '↑'}
                      </button>
                      <button
                        onClick={() => setForm({...form, files: form.files.filter((_,j) => j!==i)})}
                        style={{ background: 'none', border: '1px solid var(--border-danger)', borderRadius: 'var(--radius-sm)', color: 'var(--red-accent)', cursor: 'pointer', padding: '4px 8px', fontFamily: 'var(--font-mono)', fontSize: 10, flexShrink: 0 }}
                      >✕</button>
                    </div>
                  ))}

                  {/* Add-new row */}
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', paddingTop: 4, borderTop: '1px dashed var(--border-default)' }}>
                    <input
                      value={newFileRow.name}
                      onChange={e => setNewFileRow({...newFileRow, name: e.target.value})}
                      style={{ ...inp, flex: '0 0 150px', borderStyle: 'dashed' }}
                      placeholder="display name"
                    />
                    <input
                      value={newFileRow.url}
                      onChange={e => setNewFileRow({...newFileRow, url: e.target.value})}
                      style={{ ...inp, flex: 1, borderStyle: 'dashed', color: newFileRow.url.startsWith('/uploads/') ? 'var(--green-dim)' : 'var(--text-primary)' }}
                      placeholder="https://... or upload →"
                    />
                    <button
                      onClick={() => triggerUpload('new')}
                      disabled={uploadingIdx === 'new'}
                      title="Upload file"
                      style={{ background: 'transparent', border: '1px dashed var(--border-default)', borderRadius: 'var(--radius-sm)', color: uploadingIdx === 'new' ? 'var(--text-dim)' : 'var(--text-secondary)', cursor: uploadingIdx === 'new' ? 'wait' : 'pointer', padding: '4px 8px', fontFamily: 'var(--font-mono)', fontSize: 11, flexShrink: 0 }}
                    >
                      {uploadingIdx === 'new' ? '…' : '↑'}
                    </button>
                    <button
                      onClick={() => { if (newFileRow.name && newFileRow.url) { setForm({...form, files: [...form.files, newFileRow]}); setNewFileRow({name:'',url:''}); } }}
                      disabled={!newFileRow.name || !newFileRow.url}
                      style={{ background: 'transparent', border: '1px dashed var(--border-default)', borderRadius: 'var(--radius-sm)', color: newFileRow.name && newFileRow.url ? 'var(--green-primary)' : 'var(--text-dim)', cursor: newFileRow.name && newFileRow.url ? 'pointer' : 'default', padding: '4px 10px', fontFamily: 'var(--font-mono)', fontSize: 10, flexShrink: 0 }}
                    >
                      ADD
                    </button>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 20 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                    <button onClick={() => setForm({...form, enabled: !form.enabled})} style={{ width: 36, height: 18, background: form.enabled ? 'var(--green-primary)' : 'var(--bg-elevated)', border: `1px solid ${form.enabled ? 'var(--green-primary)' : 'var(--border-default)'}`, borderRadius: 9, cursor: 'pointer', position: 'relative', transition: 'all 0.2s' }}>
                      <span style={{ position: 'absolute', top: 2, left: form.enabled ? 18 : 2, width: 12, height: 12, borderRadius: 6, background: form.enabled ? 'var(--bg-void)' : 'var(--text-dim)', transition: 'left 0.2s' }} />
                    </button>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: form.enabled ? 'var(--green-primary)' : 'var(--text-secondary)' }}>ENABLED</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                    <button onClick={() => setForm({...form, tiebreakEligible: !form.tiebreakEligible})} style={{ width: 36, height: 18, background: form.tiebreakEligible ? 'var(--green-primary)' : 'var(--bg-elevated)', border: `1px solid ${form.tiebreakEligible ? 'var(--green-primary)' : 'var(--border-default)'}`, borderRadius: 9, cursor: 'pointer', position: 'relative', transition: 'all 0.2s' }}>
                      <span style={{ position: 'absolute', top: 2, left: form.tiebreakEligible ? 18 : 2, width: 12, height: 12, borderRadius: 6, background: form.tiebreakEligible ? 'var(--bg-void)' : 'var(--text-dim)', transition: 'left 0.2s' }} />
                    </button>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)' }}>TIEBREAK_ELIGIBLE</span>
                  </label>
                </div>
                {error && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--red-accent)', padding: '6px 10px', background: 'rgba(255,51,51,0.06)', border: '1px solid rgba(255,51,51,0.2)', borderRadius: 'var(--radius-sm)' }}>ERROR: {error}</div>}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '14px 20px', borderTop: '1px solid var(--border-default)' }}>
                <button onClick={() => setShowModal(false)} style={{ padding: '7px 14px', background: 'transparent', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-secondary)', cursor: 'pointer' }}>CANCEL</button>
                <button onClick={save} disabled={saving || !form.name || !form.flag || !form.author} className="btn-primary" style={{ padding: '7px 16px', fontSize: 10 }}>
                  {saving ? 'SAVING...' : editId ? 'SAVE_CHANGES' : 'CREATE_CHALLENGE'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
