'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';

const MEMBER_COLORS = ['#00ff41', '#9b59ff', '#00d4ff', '#ff6b35'];

export default function TeamPage() {
  const { user } = useAuthStore();
  const [copiedToken, setCopiedToken] = useState(false);

  const team = {
    id: 't4',
    name: 'Stack Overflow',
    score: 1600,
    inviteToken: 'K7X9M2PQ',
    captainId: 'user-1',
    members: [
      { id: 'user-1', name: 'CyberHacker',  isCaptain: true  },
      { id: 'user-2', name: 'NullByte',     isCaptain: false },
      { id: 'user-3', name: 'ZeroDayHero',  isCaptain: false },
    ],
    solvedChallenges: ['ch-2', 'ch-4', 'ch-9', 'ch-12'],
  };

  const copyToken = () => {
    navigator.clipboard.writeText(team.inviteToken);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2000);
  };

  if (!user) {
    return (
      <div style={{ maxWidth: 500, margin: '80px auto', padding: '0 24px', textAlign: 'center' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 20, color: 'var(--green-primary)', fontWeight: 700, letterSpacing: '0.08em' }}>
          ACCESS_DENIED
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', marginTop: 8, letterSpacing: '0.05em' }}>
          Please log in to view your team.
        </div>
      </div>
    );
  }

  const cardStyle = {
    background: 'var(--bg-surface)',
    border: '1px solid var(--border-default)',
    borderRadius: 'var(--radius-md)',
    padding: 24,
  };

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '32px 24px' }}>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 4 }}>
          <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
            TEAM{' '}
            <span style={{ color: 'var(--green-primary)' }}>{team.name.toUpperCase().replace(/ /g, '_')}</span>
          </h1>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 24, fontWeight: 700, color: 'var(--green-primary)' }}>
              {team.score.toLocaleString()}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-secondary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              TOTAL_SCORE
            </div>
          </div>
        </div>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
          &gt; Manage team settings and members
        </p>
      </motion.div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Team stats */}
        <div style={cardStyle}>
          <div style={{ display: 'flex', gap: 24 }}>
            {[
              { val: `${team.members.length}/4`, label: 'MEMBER_COUNT' },
              { val: team.solvedChallenges.length, label: 'CHALLENGES_SOLVED' },
            ].map(stat => (
              <div key={stat.label}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 700, color: 'var(--text-primary)' }}>
                  {stat.val}
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-secondary)', letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: 2 }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Invite token */}
        <div style={cardStyle}>
          <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 6 }}>
            INVITE_TOKEN
          </h3>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 14, lineHeight: 1.5 }}>
            Share this token with teammates to let them join your team.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'var(--font-mono)',
                fontSize: 22,
                fontWeight: 700,
                color: 'var(--green-primary)',
                letterSpacing: '0.3em',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-sm)',
                padding: '12px 16px',
                userSelect: 'all',
              }}
            >
              {team.inviteToken}
            </div>
            <button
              onClick={copyToken}
              style={{
                padding: '0 16px',
                background: copiedToken ? 'var(--green-primary)' : 'transparent',
                border: `1px solid ${copiedToken ? 'var(--green-primary)' : 'var(--border-default)'}`,
                borderRadius: 'var(--radius-sm)',
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: copiedToken ? 'var(--bg-void)' : 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
              }}
            >
              {copiedToken ? '✓ COPIED' : 'COPY'}
            </button>
          </div>
        </div>

        {/* Members */}
        <div style={cardStyle}>
          <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 14 }}>
            MEMBERS
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {team.members.map((member, i) => {
              const isCurrentUser = member.id === user.id;
              return (
                <div
                  key={member.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        background: MEMBER_COLORS[i % MEMBER_COLORS.length],
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: 'var(--font-mono)',
                        fontSize: 14,
                        fontWeight: 700,
                        color: 'var(--bg-void)',
                        flexShrink: 0,
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                        {member.name}
                      </div>
                      {member.isCaptain && (
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--amber-accent)', letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: 1 }}>
                          👑 CAPTAIN
                        </div>
                      )}
                    </div>
                  </div>
                  {isCurrentUser && (
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 10,
                        fontWeight: 700,
                        color: 'var(--green-primary)',
                        background: 'rgba(0,255,65,0.08)',
                        border: '1px solid rgba(0,255,65,0.2)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '2px 8px',
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                      }}
                    >
                      YOU
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Leave team — danger */}
        <div
          style={{
            background: 'rgba(139,26,26,0.08)',
            border: '1px solid var(--border-danger)',
            borderRadius: 'var(--radius-md)',
            padding: 24,
          }}
        >
          <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: 'var(--red-accent)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 6 }}>
            LEAVE_TEAM
          </h3>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 16, lineHeight: 1.5 }}>
            You will lose access to team submissions and progress. This action cannot be undone.
          </p>
          <button
            style={{
              padding: '8px 20px',
              background: 'transparent',
              border: '1px solid var(--border-danger)',
              borderRadius: 'var(--radius-sm)',
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: 'var(--red-accent)',
              cursor: 'pointer',
              textTransform: 'uppercase',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,51,51,0.08)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            LEAVE_TEAM
          </button>
        </div>
      </div>
    </div>
  );
}
