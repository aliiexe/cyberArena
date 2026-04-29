'use client';

import { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import ChallengeCard from '@/components/ChallengeCard';
import ChallengeModal from '@/components/ChallengeModal';
import type { Challenge, ChallengesData, TeamData, RCTFResponse } from '@/types/rctf';

type SortBy = 'points-desc' | 'points-asc' | 'solves-desc' | 'solves-asc' | 'name-asc';

async function fetchChallenges(): Promise<RCTFResponse<ChallengesData>> {
  const r = await fetch('/api/proxy/challenges');
  return r.json();
}

async function fetchMe(): Promise<RCTFResponse<TeamData>> {
  const r = await fetch('/api/proxy/users/me');
  return r.json();
}

export default function ChallengesPage() {
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortBy>('points-asc');
  const [openChallenge, setOpenChallenge] = useState<Challenge | null>(null);

  const { data: challengesRes, isLoading } = useQuery({
    queryKey: ['challenges'],
    queryFn: fetchChallenges,
    refetchInterval: 30_000,
  });

  const { data: meRes } = useQuery({
    queryKey: ['me'],
    queryFn: fetchMe,
    retry: false,
  });

  const challenges: Challenge[] = challengesRes?.data ?? [];
  const solvedIds = useMemo(
    () => new Set((meRes?.data?.solves ?? []).map(s => s.id)),
    [meRes],
  );

  // Derive sorted category list from challenge data
  const categories = useMemo(() => {
    const cats = new Set(challenges.map(c => c.category));
    return ['All', ...[...cats].sort()];
  }, [challenges]);

  // Filter + sort
  const filtered = useMemo(() => {
    let list = challenges;
    if (selectedCategory !== 'All') {
      list = list.filter(c => c.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        c => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q),
      );
    }
    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'points-asc':  return a.points - b.points;
        case 'points-desc': return b.points - a.points;
        case 'solves-desc': return b.solves - a.solves;
        case 'solves-asc':  return a.solves - b.solves;
        case 'name-asc':    return a.name.localeCompare(b.name);
        default:            return 0;
      }
    });
  }, [challenges, selectedCategory, searchQuery, sortBy]);

  const handleSolve = () => {
    // Invalidate both queries so the grid refreshes
    queryClient.invalidateQueries({ queryKey: ['challenges'] });
    queryClient.invalidateQueries({ queryKey: ['me'] });
  };

  return (
    <>
      <ChallengeModal
        challenge={openChallenge}
        solved={openChallenge ? solvedIds.has(openChallenge.id) : false}
        onClose={() => setOpenChallenge(null)}
        onSolve={handleSolve}
      />

      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px' }}>
        {/* Page header */}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{
            fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 700,
            color: 'var(--text-primary)', letterSpacing: '-0.01em',
            display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4,
          }}>
            CHALLENGES
            <span style={{
              fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700,
              color: 'var(--green-primary)', background: 'rgba(0,255,65,0.08)',
              padding: '3px 8px', border: '1px solid rgba(0,255,65,0.2)',
              borderRadius: 'var(--radius-sm)', letterSpacing: '0.08em', textTransform: 'uppercase',
            }}>
              LIVE
            </span>
          </h1>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
            &gt; Hack the planet. Select a category below.
          </p>
        </div>

        {/* Filter bar */}
        <div style={{
          position: 'sticky', top: 56, zIndex: 40,
          background: 'var(--bg-base)', borderBottom: '1px solid var(--border-default)',
          marginBottom: 28, padding: '12px 0',
          display: 'flex', flexDirection: 'column', gap: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            {/* Category pills */}
            <div className="scrollbar-none" style={{ display: 'flex', alignItems: 'center', gap: 6, overflowX: 'auto', flex: 1 }}>
              {categories.map(cat => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    style={{
                      padding: '5px 12px', height: 30,
                      background: isActive ? 'var(--green-primary)' : 'transparent',
                      border: `1px solid ${isActive ? 'var(--green-primary)' : 'var(--border-default)'}`,
                      borderRadius: 'var(--radius-sm)',
                      fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700,
                      letterSpacing: '0.08em', textTransform: 'uppercase',
                      color: isActive ? 'var(--bg-void)' : 'var(--text-secondary)',
                      cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.15s ease',
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Sort + Search */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as SortBy)}
                style={{
                  height: 34, padding: '0 10px',
                  background: 'var(--bg-elevated)', border: '1px solid var(--border-default)',
                  borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)',
                  fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.05em',
                  cursor: 'pointer', outline: 'none',
                }}
              >
                <option value="points-asc">POINTS_ASC</option>
                <option value="points-desc">POINTS_DESC</option>
                <option value="solves-desc">SOLVES_DESC</option>
                <option value="solves-asc">SOLVES_ASC</option>
                <option value="name-asc">NAME_ASC</option>
              </select>

              <div style={{ position: 'relative' }}>
                <span style={{
                  position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
                  fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', pointerEvents: 'none',
                }}>
                  &gt;
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="search..."
                  style={{
                    width: 180, height: 34, paddingLeft: 22, paddingRight: 10,
                    background: 'var(--bg-elevated)', border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)',
                    fontFamily: 'var(--font-mono)', fontSize: 12, outline: 'none',
                    transition: 'border-color 0.15s ease',
                  }}
                  onFocus={e => (e.target.style.borderColor = 'var(--green-dim)')}
                  onBlur={e => (e.target.style.borderColor = 'var(--border-default)')}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Challenge grid */}
        {isLoading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} style={{
                height: 200, background: 'var(--bg-surface)',
                border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', padding: 20,
              }}>
                <div className="skeleton" style={{ height: 20, width: 60, marginBottom: 16 }} />
                <div className="skeleton" style={{ height: 16, width: '80%', marginBottom: 10 }} />
                <div className="skeleton" style={{ height: 12, width: '100%', marginBottom: 6 }} />
                <div className="skeleton" style={{ height: 12, width: '60%' }} />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              textAlign: 'center', padding: '80px 20px',
              border: '1px dashed var(--border-default)', borderRadius: 'var(--radius-md)',
              background: 'var(--bg-surface)',
            }}
          >
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--text-secondary)', marginBottom: 8, letterSpacing: '0.05em' }}>
              NO_RESULTS_FOUND
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-dim)', letterSpacing: '0.05em' }}>
              &gt; Try adjusting filters or search query
            </div>
          </motion.div>
        ) : (
          <motion.div layout style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
            <AnimatePresence>
              {filtered.map((challenge, i) => (
                <ChallengeCard
                  key={challenge.id}
                  challenge={challenge}
                  solved={solvedIds.has(challenge.id)}
                  onClick={() => setOpenChallenge(challenge)}
                  index={i}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </>
  );
}
