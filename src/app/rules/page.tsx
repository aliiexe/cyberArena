'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';

const RULES_SECTIONS = [
  {
    title: 'GENERAL_RULES',
    content: [
      'The CTF is open to all registered participants.',
      'This is an **individual** competition — each account represents one player.',
      'The competition runs for the duration specified by the organizers.',
      'All challenges must be solved by legitimate means — no attacking the infrastructure.',
      'Sharing flags with other players is **strictly prohibited** and will result in disqualification.',
      'Each participant should solve challenges independently.',
      'Brute forcing flags against the submission system is not allowed and will trigger rate limiting.',
    ],
  },
  {
    title: 'CODE_OF_CONDUCT',
    content: [
      'Treat all participants, organizers, and volunteers with respect.',
      'No harassment, discrimination, or offensive behavior of any kind.',
      'Report any suspicious activity or infrastructure issues to organizers immediately.',
      'Do not attempt to disrupt other participants or the competition platform.',
      'Maintain a fair and sportsmanlike attitude throughout the competition.',
      'Any violation may result in immediate disqualification.',
    ],
  },
  {
    title: 'ALLOWED_TOOLS',
    content: [
      'You may use any tools, scripts, or software on your own machine.',
      'Online resources, documentation, and writeups are allowed (but not solutions to _these specific_ challenges).',
      'Automated scanning tools may only be used against challenge targets, **never** against the CTF infrastructure.',
      'Do not use tools that could disrupt the network or other participants\'s connections.',
    ],
  },
  {
    title: 'FLAG_FORMAT',
    content: [
      'All flags follow the format: `CYBERARENA{...}` unless otherwise specified in the challenge.',
      'Flags are **case-sensitive** unless the challenge states otherwise.',
      'Whitespace before and after the flag is automatically trimmed.',
      'Do not include quotes or extra characters when submitting flags.',
      'Example: `CYBERARENA{th1s_1s_a_fl4g}`',
    ],
  },
  {
    title: 'SCORING_SYSTEM',
    content: [
      '**Dynamic scoring** is used: challenges start at their initial point value and decrease as more players solve them.',
      'The formula is: `max(minPts, initialPts - decay × solveCount²)`',
      'First Blood bonus: The first player to solve a challenge receives extra recognition (and bragging rights).',
      'Hints cost points — consider carefully before revealing them.',
      'Final rankings are determined by total score. Ties are broken by the time of the last correct submission.',
    ],
  },
  {
    title: 'CONTACT_INFO',
    content: [
      '**Discord**: Join the #ctf-support channel for real-time help.',
      '**Email**: support@cyberarena.local',
      '**In-person**: Visit the organizer desk during the event.',
      'For technical issues (platform not working, can\'t submit), contact organizers immediately.',
      'For challenge clarifications, use the announcement system — organizers may issue updates.',
    ],
  },
];

function renderLine(text: string, key: number) {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  const boldRendered = parts.map((part, i) =>
    i % 2 === 1
      ? <strong key={i} style={{ color: 'var(--green-primary)', fontWeight: 700 }}>{part}</strong>
      : part
  );

  const processCode = (elements: React.ReactNode[]): React.ReactNode[] =>
    elements.flatMap((el, k): React.ReactNode[] => {
      if (typeof el !== 'string') return [el];
      const codeParts = el.split(/`(.*?)`/g);
      return codeParts.map((cp, ci): React.ReactNode =>
        ci % 2 === 1
          ? <code key={`${k}-${ci}`} style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--green-primary)', background: 'rgba(0,255,65,0.07)', padding: '1px 5px', border: '1px solid rgba(0,255,65,0.15)', borderRadius: 'var(--radius-sm)' }}>{cp}</code>
          : cp
      );
    });

  return (
    <div key={key} style={{ display: 'flex', gap: 10, paddingTop: 8, paddingBottom: 8, borderBottom: '1px solid var(--border-default)' }}>
      <span style={{ color: 'var(--green-dim)', fontFamily: 'var(--font-mono)', fontSize: 12, flexShrink: 0, marginTop: 1 }}>–</span>
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
        {processCode(boldRendered.flat() as React.ReactNode[])}
      </span>
    </div>
  );
}

export default function RulesPage() {
  const [openSection, setOpenSection] = useState<number | null>(0);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-void)' }}>
      <Navbar />
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '80px 24px 48px' }}>

        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.01em', marginBottom: 4 }}>
            RULES_OF_ENGAGEMENT
          </h1>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
            &gt; Please read all rules before participating
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {RULES_SECTIONS.map((section, i) => (
            <div
              key={section.title}
              style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}
            >
              <button
                onClick={() => setOpenSection(openSection === i ? null : i)}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '14px 20px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left',
                  transition: 'background 0.15s ease',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-elevated)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'none')}
              >
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700, color: openSection === i ? 'var(--green-primary)' : 'var(--text-primary)', letterSpacing: '0.06em', textTransform: 'uppercase', transition: 'color 0.15s ease' }}>
                  {openSection === i ? '▼' : '▶'} {section.title}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', letterSpacing: '0.08em' }}>
                  {section.content.length} ITEMS
                </span>
              </button>

              {openSection === i && (
                <div style={{ borderTop: '1px solid var(--border-default)', padding: '4px 20px 16px' }}>
                  {section.content.map((line, j) => renderLine(line, j))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
