'use client';

import { useState, useEffect, useCallback } from 'react';

const DEFAULTS = {
  eventName:    'Cyber Arena CTF 2026',
  startTime:    '2026-05-15T09:00',
  endTime:      '2026-05-15T21:00',
  flagPrefix:   'CYBERARENA',
  startMessage: 'Welcome to Cyber Arena CTF! Good luck.',
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/settings');
      const data = await res.json() as { settings: Record<string, string> };
      setSettings(prev => ({ ...prev, ...data.settings }));
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const save = async () => {
    setSaving(true);
    const res = await fetch('/api/admin/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ settings }) });
    if (res.ok) { setSaved(true); setTimeout(() => setSaved(false), 2000); }
    setSaving(false);
  };

  const upd = (k: string, v: string) => setSettings(p => ({ ...p, [k]: v }));

  const inp: React.CSSProperties = { height: 36, padding: '0 10px', background: 'var(--bg-void)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-primary)', outline: 'none', width: '100%', boxSizing: 'border-box' };

  if (loading) return <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)', padding: 40, textAlign: 'center' }}>LOADING...</div>;

  return (
    <div style={{ maxWidth: 700 }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.04em', marginBottom: 4 }}>EVENT_SETTINGS</h2>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)' }}>&gt; Configure competition parameters</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Section title="EVENT_INFORMATION">
          <Field label="EVENT_NAME"><input value={settings.eventName} onChange={e => upd('eventName', e.target.value)} style={inp} /></Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="START_TIME"><input type="datetime-local" value={settings.startTime} onChange={e => upd('startTime', e.target.value)} style={inp} /></Field>
            <Field label="END_TIME"><input type="datetime-local" value={settings.endTime} onChange={e => upd('endTime', e.target.value)} style={inp} /></Field>
          </div>
        </Section>

        <Section title="FLAG_FORMAT">
          <Field label="FLAG_PREFIX">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input value={settings.flagPrefix} onChange={e => upd('flagPrefix', e.target.value)} style={{ ...inp, width: 140 }} />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-dim)' }}>{'{ ... }'}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--green-primary)', opacity: 0.7 }}>→ {settings.flagPrefix}{'{'}'...'{'}'}</span>
            </div>
          </Field>
        </Section>

        <Section title="WELCOME_MESSAGE">
          <Field label="START_ANNOUNCEMENT">
            <textarea value={settings.startMessage} onChange={e => upd('startMessage', e.target.value)} rows={3}
              style={{ ...inp, height: 'auto', padding: 10, resize: 'vertical', lineHeight: 1.5 }} />
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', marginTop: 6 }}>Shown as the first announcement when the event starts.</p>
          </Field>
        </Section>

        <Section title="RCTF_CONFIG_INFO">
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.8 }}>
            <p>The following settings are managed in <code style={{ color: 'var(--green-primary)', background: 'rgba(0,255,65,0.07)', padding: '1px 5px', borderRadius: 3 }}>/rctf/conf.d/rctf.yaml</code>:</p>
            <ul style={{ marginTop: 8, paddingLeft: 20, color: 'var(--text-dim)', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <li>Email provider (SMTP config)</li>
              <li>Allowed divisions</li>
              <li>Database &amp; Redis connection</li>
              <li>Origin URL</li>
            </ul>
          </div>
        </Section>

        <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 8 }}>
          <button onClick={save} disabled={saving} style={{ padding: '9px 24px', background: saved ? 'rgba(0,255,65,0.15)' : 'var(--green-primary)', border: '1px solid var(--green-primary)', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', color: saved ? 'var(--green-primary)' : 'var(--bg-void)', cursor: 'pointer', transition: 'all 0.2s' }}>
            {saved ? '✓ SAVED' : saving ? 'SAVING...' : 'SAVE_SETTINGS'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
      <div style={{ padding: '10px 18px', borderBottom: '1px solid var(--border-default)', background: 'var(--bg-elevated)' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.12em' }}>{title}</span>
      </div>
      <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>{label}</label>
      {children}
    </div>
  );
}
