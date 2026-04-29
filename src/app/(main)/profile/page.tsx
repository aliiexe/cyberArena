'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { useAuthStore } from '@/store/authStore';
import { useMemeStore } from '@/store/memeStore';

function ToggleSwitch({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <label style={{ cursor: 'pointer', userSelect: 'none' }}>
      <input type="checkbox" checked={checked} onChange={onChange} style={{ display: 'none' }} />
      <div
        style={{
          width: 44, height: 22,
          background: checked ? 'var(--green-primary)' : 'var(--border-default)',
          borderRadius: 11, position: 'relative', transition: 'background 0.2s ease',
        }}
      >
        <div
          style={{
            position: 'absolute', top: 2,
            left: checked ? 22 : 2, width: 18, height: 18, borderRadius: 9,
            background: checked ? 'var(--bg-void)' : 'var(--text-dim)',
            transition: 'left 0.2s ease',
          }}
        />
      </div>
    </label>
  );
}

export default function ProfilePage() {
  const { user, isLoading } = useAuthStore();
  const { soundEnabled, memeEnabled, toggleSound, toggleMeme } = useMemeStore();

  const radarData = useMemo(() => {
    if (!user?.solves?.length) return [];
    const totals: Record<string, number> = {};
    for (const s of user.solves) {
      totals[s.category.toUpperCase()] = (totals[s.category.toUpperCase()] ?? 0) + s.points;
    }
    return Object.entries(totals).map(([subject, A]) => ({ subject, A, fullMark: Math.max(...Object.values(totals)) }));
  }, [user?.solves]);

  if (isLoading || !user) {
    return (
      <div style={{ maxWidth: 500, margin: '80px auto', padding: '0 24px', textAlign: 'center' }}>
        {isLoading ? (
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', letterSpacing: '0.08em' }}>
            LOADING...
          </div>
        ) : (
          <>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 20, color: 'var(--green-primary)', fontWeight: 700, letterSpacing: '0.08em', marginBottom: 8 }}>
              ACCESS_DENIED
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
              Authenticate to view terminal records.
            </div>
          </>
        )}
      </div>
    );
  }

  const cardStyle = {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border-default)',
    borderRadius: 'var(--radius-md)',
    padding: 24,
  };

  const solvesSorted = [...(user.solves ?? [])].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 700, color: 'var(--green-primary)', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: 4 }}>
          OPERATOR_PROFILE
        </h1>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
          &gt; User statistics and configuration
        </p>
      </motion.div>

      <div style={{ display: 'flex', gap: 20, flexDirection: 'column' }} className="lg:flex-row">
        {/* LEFT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%' }} className="lg:w-80">

          {/* Login Token */}
          <div style={cardStyle}>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 6 }}>
              LOGIN_TOKEN
            </h3>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 14, lineHeight: 1.5 }}>
              Use this token to log back in. Keep it secret.
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                value={user.teamToken ?? ''}
                readOnly
                className="input-field"
                style={{ flex: 1, height: 38, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--green-primary)', letterSpacing: '0.03em' }}
              />
              <button
                className="btn-primary"
                style={{ height: 38, flexShrink: 0 }}
                onClick={() => navigator.clipboard.writeText(user.teamToken ?? '')}
              >
                COPY
              </button>
            </div>
          </div>

          {/* Operator Details */}
          <div style={cardStyle}>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 6 }}>
              OPERATOR_DETAILS
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', letterSpacing: '0.08em', marginBottom: 4 }}>USERNAME</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-primary)', letterSpacing: '0.05em' }}>{user.name}</div>
              </div>
              {user.email && (
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', letterSpacing: '0.08em', marginBottom: 4 }}>EMAIL</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>{user.email}</div>
                </div>
              )}
              {user.division && (
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', letterSpacing: '0.08em', marginBottom: 4 }}>DIVISION</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-secondary)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>{user.division}</div>
                </div>
              )}
            </div>
          </div>

          {/* System Preferences */}
          <div style={cardStyle}>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 16 }}>
              SYSTEM_PREFERENCES
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 2 }}>AUDIO_FEEDBACK</div>
                  <div style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--text-secondary)' }}>Play terminal sounds on success/fail</div>
                </div>
                <ToggleSwitch checked={soundEnabled} onChange={toggleSound} />
              </div>
              <div style={{ height: 1, background: 'var(--border-default)' }} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 2 }}>MEME_OVERLAYS</div>
                  <div style={{ fontFamily: 'var(--font-sans)', fontSize: 11, color: 'var(--text-secondary)' }}>Visual feedback during operations</div>
                </div>
                <ToggleSwitch checked={memeEnabled} onChange={toggleMeme} />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Stats + Radar */}
          <div style={{ ...cardStyle, display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 24, fontWeight: 700, color: 'var(--green-primary)', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: 16 }}>
                {user.name.toUpperCase()}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { icon: '★', label: `${user.score} TOTAL_POINTS` },
                  user.divisionPlace !== null
                    ? { icon: '▲', label: `${user.divisionPlace}${ordinal(user.divisionPlace)} ${(user.division ?? 'OPEN').toUpperCase()}_DIVISION` }
                    : null,
                  user.globalPlace !== null
                    ? { icon: '≡', label: `${user.globalPlace}${ordinal(user.globalPlace)} GLOBAL_RANKING` }
                    : null,
                  { icon: '◉', label: `${solvesSorted.length} CHALLENGES_SOLVED` },
                ].filter(Boolean).map(item => (
                  <div key={item!.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-primary)' }}>
                    <span style={{ color: 'var(--green-primary)', fontSize: 12, width: 16, textAlign: 'center', flexShrink: 0 }}>{item!.icon}</span>
                    <span style={{ letterSpacing: '0.03em' }}>{item!.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {radarData.length > 0 && (
              <div style={{ width: 240, height: 240 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                    <PolarGrid stroke="var(--border-default)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 10, fontFamily: 'var(--font-mono)' }} />
                    <Radar name="Points" dataKey="A" stroke="var(--green-primary)" fill="var(--green-primary)" fillOpacity={0.15} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Solves log */}
          <div style={{ ...cardStyle, flex: 1 }}>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 16 }}>
              SOLVES_LOG
            </h3>
            {solvesSorted.length === 0 ? (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-dim)', letterSpacing: '0.06em', padding: '16px 0' }}>
                NO_SOLVES_YET
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>CHALLENGE</th>
                      <th>SOLVE_TIME</th>
                      <th style={{ textAlign: 'right' }}>POINTS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {solvesSorted.map((solve) => (
                      <tr key={solve.id}>
                        <td style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                          {solve.name}{' '}
                          <span className="category-badge" data-category={solve.category} style={{ marginLeft: 6, fontSize: 9 }}>
                            {solve.category}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                          {new Date(solve.createdAt).toLocaleString()}
                        </td>
                        <td style={{ color: 'var(--green-primary)', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{solve.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return s[(v - 20) % 10] ?? s[v] ?? s[0];
}
