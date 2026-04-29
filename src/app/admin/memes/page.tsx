'use client';

import { useState, useRef, useEffect } from 'react';
import type { MemePair, MemeManifest } from '@/types/rctf';

type Tab = 'browse' | 'upload' | 'manage';
type Trigger = 'correct' | 'firstblood' | 'wrong';

const TRIGGER_COLORS: Record<Trigger, string> = {
  correct:    'var(--green-primary)',
  firstblood: '#ff4444',
  wrong:      'var(--red-accent)',
};

const TRIGGER_LABELS: Record<Trigger, string> = {
  correct:    'CORRECT',
  firstblood: 'FIRST_BLOOD',
  wrong:      'WRONG',
};

// ── Types ────────────────────────────────────────────────────────────────────
interface UploadResult {
  ok: boolean;
  message: string;
  pair?: MemePair;
}

export default function AdminMemesPage() {
  const [tab, setTab] = useState<Tab>('browse');
  const [pairs, setPairs] = useState<MemePair[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterTrigger, setFilterTrigger] = useState<Trigger | 'all'>('all');

  useEffect(() => {
    fetch('/memes/manifest.json')
      .then(r => r.json())
      .then((m: MemeManifest) => { setPairs(m.pairs ?? []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const displayed = filterTrigger === 'all' ? pairs : pairs.filter(p => p.trigger === filterTrigger);

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.04em', marginBottom: 4 }}>
          MEME_MANAGER
        </h1>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
          Manage image+sound pairs shown on flag submission events.
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border-default)', paddingBottom: 0 }}>
        {(['browse', 'upload', 'manage'] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: '9px 18px',
              background: 'none', border: 'none',
              borderBottom: `2px solid ${tab === t ? 'var(--green-primary)' : 'transparent'}`,
              fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700,
              letterSpacing: '0.08em', textTransform: 'uppercase',
              color: tab === t ? 'var(--green-primary)' : 'var(--text-secondary)',
              cursor: 'pointer', transition: 'all 0.15s ease',
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* ── BROWSE TAB ── */}
      {tab === 'browse' && (
        <div>
          {/* Filter */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {(['all', 'correct', 'firstblood', 'wrong'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilterTrigger(f)}
                style={{
                  padding: '5px 12px',
                  background: filterTrigger === f ? 'rgba(0,255,65,0.08)' : 'transparent',
                  border: `1px solid ${filterTrigger === f ? 'var(--green-primary)' : 'var(--border-default)'}`,
                  borderRadius: 'var(--radius-sm)',
                  fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700,
                  letterSpacing: '0.08em', textTransform: 'uppercase',
                  color: filterTrigger === f ? 'var(--green-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer', transition: 'all 0.15s ease',
                }}
              >
                {f === 'all' ? 'ALL' : TRIGGER_LABELS[f]}
              </button>
            ))}
          </div>

          {loading ? (
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-dim)' }}>Loading manifest...</div>
          ) : displayed.length === 0 ? (
            <div style={{
              textAlign: 'center', padding: '60px 20px',
              border: '1px dashed var(--border-default)', borderRadius: 'var(--radius-md)',
            }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>
                NO_MEMES_FOUND
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>
                Upload meme pairs using the UPLOAD tab.
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
              {displayed.map(pair => (
                <div key={pair.id} style={{
                  background: 'var(--bg-surface)', border: '1px solid var(--border-default)',
                  borderRadius: 'var(--radius-md)', overflow: 'hidden',
                }}>
                  <div style={{
                    position: 'relative', width: '100%', aspectRatio: '16/10',
                    background: 'var(--bg-elevated)', overflow: 'hidden',
                  }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={pair.image} alt={pair.label ?? pair.id} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <span style={{
                      position: 'absolute', top: 8, right: 8,
                      padding: '2px 7px',
                      background: 'rgba(5,5,8,0.75)',
                      border: `1px solid ${TRIGGER_COLORS[pair.trigger]}`,
                      borderRadius: 'var(--radius-sm)',
                      fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700,
                      color: TRIGGER_COLORS[pair.trigger], letterSpacing: '0.1em',
                    }}>
                      {TRIGGER_LABELS[pair.trigger]}
                    </span>
                  </div>
                  <div style={{ padding: '10px 12px' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-primary)', fontWeight: 600, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {pair.label ?? pair.id}
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      ♫ {pair.sound.split('/').pop()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── UPLOAD TAB ── */}
      {tab === 'upload' && (
        <UploadForm onUploaded={pair => setPairs(prev => [...prev, pair])} />
      )}

      {/* ── MANAGE TAB ── */}
      {tab === 'manage' && (
        <ManageTab pairs={pairs} onDelete={id => setPairs(prev => prev.filter(p => p.id !== id))} />
      )}
    </div>
  );
}

// ── Upload Form ───────────────────────────────────────────────────────────────
function UploadForm({ onUploaded }: { onUploaded: (pair: MemePair) => void }) {
  const [trigger, setTrigger] = useState<Trigger>('correct');
  const [label, setLabel] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [soundFile, setSoundFile] = useState<File | null>(null);
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const imgRef = useRef<HTMLInputElement>(null);
  const sndRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile || !soundFile) return;

    setUploading(true);
    setStatus(null);

    const form = new FormData();
    form.append('trigger', trigger);
    form.append('label', label);
    form.append('image', imageFile);
    form.append('sound', soundFile);

    try {
      const res = await fetch('/api/admin/memes', { method: 'POST', body: form });
      const data: UploadResult = await res.json();
      if (data.ok && data.pair) {
        setStatus({ ok: true, msg: 'Meme pair uploaded successfully.' });
        onUploaded(data.pair);
        setLabel(''); setImageFile(null); setSoundFile(null);
        if (imgRef.current) imgRef.current.value = '';
        if (sndRef.current) sndRef.current.value = '';
      } else {
        setStatus({ ok: false, msg: data.message || 'Upload failed.' });
      }
    } catch {
      setStatus({ ok: false, msg: 'Network error.' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 480 }}>
      <div style={{ marginBottom: 18 }}>
        <label style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.12em', display: 'block', marginBottom: 8 }}>
          TRIGGER_TYPE
        </label>
        <div style={{ display: 'flex', gap: 8 }}>
          {(['correct', 'firstblood', 'wrong'] as Trigger[]).map(t => (
            <button
              key={t} type="button" onClick={() => setTrigger(t)}
              style={{
                flex: 1, padding: '8px 0',
                border: `1px solid ${trigger === t ? TRIGGER_COLORS[t] : 'var(--border-default)'}`,
                background: trigger === t ? `${TRIGGER_COLORS[t]}15` : 'transparent',
                borderRadius: 'var(--radius-sm)',
                fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700,
                letterSpacing: '0.06em', textTransform: 'uppercase',
                color: trigger === t ? TRIGGER_COLORS[t] : 'var(--text-secondary)',
                cursor: 'pointer', transition: 'all 0.15s ease',
              }}
            >
              {TRIGGER_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 14 }}>
        <label className="input-label">LABEL (optional)</label>
        <input
          type="text" value={label} onChange={e => setLabel(e.target.value)}
          placeholder="e.g. Nyan cat moment"
          className="input-field"
          style={{ height: 40 }}
        />
      </div>

      <div style={{ marginBottom: 14 }}>
        <label className="input-label">IMAGE FILE (PNG/JPG/GIF → converted to WebP)</label>
        <input
          ref={imgRef} type="file" accept="image/*"
          onChange={e => setImageFile(e.target.files?.[0] ?? null)}
          style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer', display: 'block', marginTop: 6 }}
        />
      </div>

      <div style={{ marginBottom: 24 }}>
        <label className="input-label">SOUND FILE (MP3/OGG/WAV → converted to MP3)</label>
        <input
          ref={sndRef} type="file" accept="audio/*"
          onChange={e => setSoundFile(e.target.files?.[0] ?? null)}
          style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer', display: 'block', marginTop: 6 }}
        />
      </div>

      {status && (
        <div style={{
          marginBottom: 16, padding: '10px 14px',
          background: status.ok ? 'rgba(0,255,65,0.06)' : 'rgba(255,51,51,0.06)',
          border: `1px solid ${status.ok ? 'var(--green-primary)' : 'var(--red-accent)'}`,
          borderRadius: 'var(--radius-sm)',
          fontFamily: 'var(--font-mono)', fontSize: 12,
          color: status.ok ? 'var(--green-primary)' : 'var(--red-accent)',
          letterSpacing: '0.04em',
        }}>
          {status.msg}
        </div>
      )}

      <button
        type="submit" disabled={uploading || !imageFile || !soundFile}
        style={{
          padding: '10px 24px', background: 'var(--green-primary)', color: 'var(--bg-void)',
          border: 'none', borderRadius: 'var(--radius-sm)',
          fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700,
          letterSpacing: '0.08em', textTransform: 'uppercase',
          cursor: uploading || !imageFile || !soundFile ? 'not-allowed' : 'pointer',
          opacity: uploading || !imageFile || !soundFile ? 0.5 : 1,
          transition: 'all 0.15s ease',
        }}
      >
        {uploading ? 'UPLOADING...' : 'UPLOAD_PAIR'}
      </button>
    </form>
  );
}

// ── Manage Tab ────────────────────────────────────────────────────────────────
function ManageTab({ pairs, onDelete }: { pairs: MemePair[]; onDelete: (id: string) => void }) {
  const [deleting, setDeleting] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (confirmId !== id) { setConfirmId(id); return; }
    setDeleting(id);
    try {
      await fetch(`/api/admin/memes?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      onDelete(id);
    } catch { /* ignore */ }
    setDeleting(null);
    setConfirmId(null);
  };

  if (pairs.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', border: '1px dashed var(--border-default)', borderRadius: 'var(--radius-md)' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-secondary)' }}>NO_MEMES_FOUND</div>
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border-default)', background: 'var(--bg-elevated)' }}>
            {['ID', 'TRIGGER', 'LABEL', 'IMAGE', 'SOUND', ''].map(h => (
              <th key={h} style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 700, color: 'var(--text-dim)', letterSpacing: '0.12em', textAlign: 'left' }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pairs.map(pair => (
            <tr key={pair.id} style={{ borderBottom: '1px solid var(--border-default)' }}>
              <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>
                {pair.id.slice(0, 8)}…
              </td>
              <td style={{ padding: '10px 14px' }}>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700,
                  color: TRIGGER_COLORS[pair.trigger], letterSpacing: '0.08em',
                }}>
                  {TRIGGER_LABELS[pair.trigger]}
                </span>
              </td>
              <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)' }}>
                {pair.label ?? '—'}
              </td>
              <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {pair.image.split('/').pop()}
              </td>
              <td style={{ padding: '10px 14px', fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {pair.sound.split('/').pop()}
              </td>
              <td style={{ padding: '10px 14px', textAlign: 'right' }}>
                <button
                  onClick={() => handleDelete(pair.id)}
                  disabled={deleting === pair.id}
                  style={{
                    padding: '5px 12px',
                    background: confirmId === pair.id ? 'rgba(255,51,51,0.1)' : 'transparent',
                    border: `1px solid ${confirmId === pair.id ? 'var(--red-accent)' : 'var(--border-default)'}`,
                    borderRadius: 'var(--radius-sm)',
                    fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700,
                    letterSpacing: '0.06em', textTransform: 'uppercase',
                    color: confirmId === pair.id ? 'var(--red-accent)' : 'var(--text-secondary)',
                    cursor: deleting === pair.id ? 'wait' : 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {deleting === pair.id ? 'DELETING...' : confirmId === pair.id ? 'CONFIRM' : 'DELETE'}
                </button>
                {confirmId === pair.id && (
                  <button
                    onClick={() => setConfirmId(null)}
                    style={{
                      marginLeft: 6, padding: '5px 10px',
                      background: 'transparent', border: '1px solid var(--border-default)',
                      borderRadius: 'var(--radius-sm)',
                      fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700,
                      color: 'var(--text-secondary)', cursor: 'pointer',
                    }}
                  >
                    CANCEL
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
