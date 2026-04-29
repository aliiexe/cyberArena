'use client';

import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { LeaderboardData, LeaderboardGraphData, TeamData, RCTFResponse, GraphPoint } from '@/types/rctf';

const FROZEN = process.env.NEXT_PUBLIC_SCOREBOARD_FROZEN === 'true';
const PAGE_SIZE = 50;

const TEAM_COLORS = [
  '#00ff41', '#9b59ff', '#00d4ff', '#ff3333', '#ffaa00',
  '#00b4a0', '#ff6b35', '#4a9eff', '#ff6b9b', '#8b8bff',
];

const PODIUM_STYLES = [
  { rank: 2, borderColor: '#8a8a8a', textColor: '#a0a0a0', height: 100 },
  { rank: 1, borderColor: '#c8a200', textColor: '#ffcc00', height: 130 },
  { rank: 3, borderColor: '#8b5200', textColor: '#cd7f32', height: 80  },
];

async function fetchLeaderboard(offset = 0): Promise<RCTFResponse<LeaderboardData>> {
  const r = await fetch(`/api/proxy/scoreboard?limit=${PAGE_SIZE}&offset=${offset}`);
  return r.json();
}

async function fetchGraph(): Promise<RCTFResponse<LeaderboardGraphData>> {
  const r = await fetch('/api/proxy/scoreboard/graph');
  return r.json();
}

async function fetchMe(): Promise<RCTFResponse<TeamData>> {
  const r = await fetch('/api/proxy/users/me');
  return r.json();
}

export default function ScoreboardPage() {
  const [page, setPage] = useState(0);
  const [showGraph, setShowGraph] = useState(true);
  const [activeTeamIds, setActiveTeamIds] = useState<Set<string>>(new Set());

  const { data: lbRes, isLoading } = useQuery({
    queryKey: ['leaderboard', page],
    queryFn: () => fetchLeaderboard(page * PAGE_SIZE),
    refetchInterval: 30_000,
  });

  const { data: graphRes } = useQuery({
    queryKey: ['leaderboardGraph'],
    queryFn: fetchGraph,
    refetchInterval: 60_000,
  });

  const { data: meRes } = useQuery({
    queryKey: ['me'],
    queryFn: fetchMe,
    retry: false,
  });

  const leaderboard = lbRes?.data?.leaderboard ?? [];
  const total        = lbRes?.data?.total ?? 0;
  const preStart     = lbRes?.data?.preStart ?? false;
  const myTeamId     = meRes?.data?.id;
  const top3         = leaderboard.slice(0, 3);
  const graphTeams   = graphRes?.data?.teams ?? [];
  const totalPages   = Math.ceil(total / PAGE_SIZE);

  // Initialise active teams once we have data
  const initialActiveIds = useMemo(() => {
    if (activeTeamIds.size > 0) return activeTeamIds;
    return new Set(graphTeams.slice(0, 10).map(t => t.id));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graphTeams]);

  const activeIds = activeTeamIds.size > 0 ? activeTeamIds : initialActiveIds;

  const toggleTeam = (id: string) => {
    setActiveTeamIds(prev => {
      const next = new Set(activeIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Build chart data: time → score per team (top 10 from graph endpoint)
  const chartData = useMemo(() => {
    if (graphTeams.length === 0) return [];
    const top10 = graphTeams.slice(0, 10);
    const allTimes = new Set<number>();
    top10.forEach(t => t.points.forEach((p: GraphPoint) => allTimes.add(p.time)));
    const sortedTimes = [...allTimes].sort((a, b) => a - b);
    return sortedTimes.map(time => {
      const row: Record<string, number> = { time };
      top10.forEach(team => {
        let score = 0;
        for (const p of team.points) {
          if (p.time <= time) score = p.score;
        }
        row[team.id] = score;
      });
      return row;
    });
  }, [graphTeams]);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 24, marginTop: 40 }}>
        <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.01em', marginBottom: 4 }}>
          GLOBAL_RANKINGS
        </h1>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
          &gt; {preStart ? 'CTF has not started yet — showing registered participants' : 'Real-time leaderboard — refreshes every 30 seconds'}
        </p>
      </div>

      {/* Pre-start banner */}
      {preStart && (
        <div style={{
          padding: '10px 16px', marginBottom: 24,
          background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.3)',
          borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)',
          fontSize: 12, fontWeight: 700, color: '#00d4ff',
          letterSpacing: '0.08em', textTransform: 'uppercase',
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <span style={{ fontSize: 16 }}>◎</span>
          CTF_NOT_STARTED — Rankings locked. Showing {total} registered participant{total !== 1 ? 's' : ''} in join order.
        </div>
      )}

      {/* Frozen banner */}
      {FROZEN && !preStart && (
        <div style={{
          padding: '10px 16px', marginBottom: 24,
          background: 'rgba(255,170,0,0.06)', border: '1px solid rgba(255,170,0,0.3)',
          borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)',
          fontSize: 12, fontWeight: 700, color: 'var(--amber-accent)',
          letterSpacing: '0.08em', textTransform: 'uppercase',
        }}>
          ⚠ SCOREBOARD_FROZEN — Results hidden for final hour
        </div>
      )}

      {isLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="skeleton" style={{ height: 160, width: '100%' }} />
          <div className="skeleton" style={{ height: 300, width: '100%' }} />
        </div>
      ) : (
        <>
          {/* Podium — only show when CTF has started and top 3 have scores */}
          {!preStart && top3.length > 0 && top3[0]?.score > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12,
                maxWidth: 600, margin: '0 auto 40px', alignItems: 'flex-end',
              }}
            >
              {PODIUM_STYLES.map(({ rank, borderColor, textColor, height }) => {
                const team = leaderboard[rank - 1];
                if (!team) return <div key={rank} />;
                return (
                  <div key={rank} style={{
                    background: 'var(--bg-surface)', border: `1px solid ${borderColor}`,
                    borderRadius: 'var(--radius-md)', padding: '20px 16px',
                    textAlign: 'center', minHeight: height,
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6,
                  }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: rank === 1 ? 52 : 40, fontWeight: 700, color: textColor, lineHeight: 1 }}>
                      {String(rank).padStart(2, '0')}
                    </div>
                    <div style={{
                      fontFamily: 'var(--font-mono)', fontSize: rank === 1 ? 14 : 12, fontWeight: 700,
                      color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%',
                    }}>
                      {team.name}
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: rank === 1 ? 20 : 16, fontWeight: 700, color: 'var(--green-primary)' }}>
                      {team.score.toLocaleString()}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}

          {/* Score over time — only shown after CTF starts */}
          {!preStart && graphTeams.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <button
                onClick={() => setShowGraph(v => !v)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '8px 0', background: 'none', border: 'none',
                  cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700,
                  color: 'var(--text-secondary)', letterSpacing: '0.1em', textTransform: 'uppercase',
                  marginBottom: 12, transition: 'color 0.15s ease',
                }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-primary)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-secondary)')}
              >
                <span style={{ display: 'inline-block', transition: 'transform 0.15s ease', transform: showGraph ? 'rotate(90deg)' : 'none' }}>▶</span>
                SCORE_OVER_TIME
              </button>

              {showGraph && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', padding: 20 }}
                >
                  <div style={{ height: 280 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid horizontal vertical={false} stroke="var(--border-default)" strokeOpacity={0.8} />
                        <XAxis
                          dataKey="time"
                          stroke="var(--text-secondary)" fontSize={10} fontFamily="var(--font-mono)"
                          tickFormatter={v => new Date(Number(v)).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}
                          axisLine={false} tickLine={false} letterSpacing="0.05em"
                        />
                        <YAxis stroke="var(--text-secondary)" fontSize={10} fontFamily="var(--font-mono)" axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-default)',
                            borderRadius: 'var(--radius-sm)', padding: '10px 14px',
                            fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)',
                          }}
                          labelFormatter={v => new Date(Number(v)).toLocaleTimeString()}
                          formatter={(value, key) => {
                            const team = graphTeams.find(t => t.id === String(key));
                            return [value, team?.name ?? String(key)] as [typeof value, string];
                          }}
                        />
                        {graphTeams.slice(0, 10).map((team, i) => (
                          <Line
                            key={team.id} type="monotone" dataKey={team.id}
                            stroke={TEAM_COLORS[i]}
                            strokeWidth={activeIds.has(team.id) ? 2 : 0.5}
                            strokeOpacity={activeIds.has(team.id) ? 1 : 0.2}
                            dot={false} activeDot={{ r: 3 }}
                          />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Legend */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                    {graphTeams.slice(0, 10).map((team, i) => (
                      <button
                        key={team.id}
                        onClick={() => toggleTeam(team.id)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 5,
                          padding: '3px 8px', background: 'none', border: 'none',
                          cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 11,
                          color: activeIds.has(team.id) ? 'var(--text-secondary)' : 'var(--text-dim)',
                          opacity: activeIds.has(team.id) ? 1 : 0.5,
                          transition: 'all 0.15s ease', letterSpacing: '0.04em',
                        }}
                      >
                        <span style={{ width: 8, height: 8, borderRadius: 1, background: TEAM_COLORS[i], flexShrink: 0 }} />
                        {team.name}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          )}

          {/* Rankings table */}
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: 64 }}>{preStart ? '#' : 'RANK'}</th>
                  <th>PLAYER</th>
                  {!preStart && <th style={{ textAlign: 'right' }}>SCORE</th>}
                  {!preStart && <th style={{ textAlign: 'right' }}>SOLVES</th>}
                  {preStart && <th style={{ textAlign: 'right', color: 'var(--text-dim)', fontStyle: 'italic' }}>STATUS</th>}
                </tr>
              </thead>
              <tbody>
                {leaderboard.length === 0 ? (
                  <tr>
                    <td colSpan={preStart ? 3 : 4} style={{ textAlign: 'center', padding: '48px', fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-dim)' }}>
                      NO_PARTICIPANTS_YET
                    </td>
                  </tr>
                ) : leaderboard.map((team, i) => {
                  const rank = page * PAGE_SIZE + i + 1;
                  const isMe = team.id === myTeamId;
                  return (
                    <tr key={team.id} style={isMe ? { background: 'rgba(0,255,65,0.04)' } : undefined}>
                      <td>
                        <span style={{
                          fontFamily: 'var(--font-mono)', fontWeight: 700,
                          color: preStart ? 'var(--text-dim)' : 'var(--text-secondary)',
                          letterSpacing: '0.05em',
                        }}>
                          {String(rank).padStart(2, '0')}
                        </span>
                      </td>
                      <td>
                        <span style={{
                          fontFamily: 'var(--font-mono)', fontWeight: 600,
                          color: isMe ? 'var(--green-primary)' : 'var(--text-primary)',
                          letterSpacing: '0.02em',
                        }}>
                          {isMe ? `▶ ${team.name}` : team.name}
                        </span>
                      </td>
                      {!preStart && (
                        <td style={{ textAlign: 'right' }}>
                          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-primary)' }}>
                            {team.score.toLocaleString()}
                          </span>
                        </td>
                      )}
                      {!preStart && (
                        <td style={{ textAlign: 'right' }}>
                          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                            {team.solves}
                          </span>
                        </td>
                      )}
                      {preStart && (
                        <td style={{ textAlign: 'right' }}>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-dim)', letterSpacing: '0.06em' }}>
                            REGISTERED
                          </span>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 20 }}>
              <button
                onClick={() => setPage(p => Math.max(0, p - 1))}
                disabled={page === 0}
                style={{
                  padding: '7px 16px', background: 'var(--bg-elevated)', border: '1px solid var(--border-default)',
                  borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 11,
                  color: 'var(--text-secondary)', cursor: page === 0 ? 'not-allowed' : 'pointer',
                  opacity: page === 0 ? 0.4 : 1, transition: 'all 0.15s ease',
                }}
              >
                ← PREV
              </button>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-dim)' }}>
                {page + 1} / {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                style={{
                  padding: '7px 16px', background: 'var(--bg-elevated)', border: '1px solid var(--border-default)',
                  borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font-mono)', fontSize: 11,
                  color: 'var(--text-secondary)', cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer',
                  opacity: page >= totalPages - 1 ? 0.4 : 1, transition: 'all 0.15s ease',
                }}
              >
                NEXT →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
