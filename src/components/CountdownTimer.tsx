'use client';

import { useState, useEffect } from 'react';
import { EVENT_CONFIG } from '@/lib/constants';

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isLive: boolean;
  isEnded: boolean;
}

function compute(): CountdownState {
  const now   = Date.now();
  const start = new Date(EVENT_CONFIG.startTime).getTime();
  const end   = new Date(EVENT_CONFIG.endTime).getTime();

  if (now >= end) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isLive: false, isEnded: true };
  }

  const isLive = now >= start;
  const diff   = isLive ? end - now : start - now;

  return {
    isEnded: false,
    isLive,
    days:    Math.floor(diff / 86_400_000),
    hours:   Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000)  / 60_000),
    seconds: Math.floor((diff % 60_000)     / 1_000),
  };
}

export default function CountdownTimer() {
  // Initialise synchronously so the countdown is visible immediately on both
  // server and client. suppressHydrationWarning on each number element handles
  // the sub-second SSR/client timestamp difference without a warning.
  const [s, setS] = useState<CountdownState>(compute);

  useEffect(() => {
    const id = setInterval(() => setS(compute()), 1000);
    return () => clearInterval(id);
  }, []);

  const mono: React.CSSProperties = {
    fontFamily: 'var(--font-mono)',
    fontVariantNumeric: 'tabular-nums',
  };

  if (s.isEnded) {
    return (
      <div style={{ ...mono, textAlign: 'center', fontSize: 14, color: 'var(--text-secondary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
        EVENT_ENDED
      </div>
    );
  }

  const units = [
    { value: s.days,    label: 'DAYS'  },
    { value: s.hours,   label: 'HOURS' },
    { value: s.minutes, label: 'MIN'   },
    { value: s.seconds, label: 'SEC'   },
  ];

  return (
    <div>
      {s.isLive && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
          <span className="status-dot" />
          <span style={{ ...mono, fontSize: 11, fontWeight: 700, color: 'var(--green-primary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            LIVE_NOW
          </span>
        </div>
      )}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between' }}>
        {units.map(unit => (
          <div key={unit.label} style={{ flex: 1, textAlign: 'center' }}>
            <div
              suppressHydrationWarning
              style={{ ...mono, fontSize: 'clamp(28px, 8vw, 48px)', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1, letterSpacing: '-0.02em' }}
            >
              {String(unit.value).padStart(2, '0')}
            </div>
            <div style={{ ...mono, fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.15em', textTransform: 'uppercase', marginTop: 6 }}>
              {unit.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
