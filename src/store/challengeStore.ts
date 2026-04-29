'use client';

import { create } from 'zustand';
import type { Challenge, Category } from '@/lib/types';

type SortOption = 'points-asc' | 'points-desc' | 'solves-asc' | 'solves-desc' | 'recent';

interface ChallengeState {
  challenges: Challenge[];
  selectedCategory: Category | 'All';
  searchQuery: string;
  sortBy: SortOption;
  selectedChallenge: Challenge | null;
  isModalOpen: boolean;
  isLoading: boolean;

  setChallenges: (challenges: Challenge[]) => void;
  setCategory: (category: Category | 'All') => void;
  setSearch: (query: string) => void;
  setSort: (sort: SortOption) => void;
  openChallenge: (challenge: Challenge) => void;
  closeChallenge: () => void;
  markSolved: (challengeId: string) => void;
  filteredChallenges: () => Challenge[];
  fetchChallenges: () => Promise<void>;
}

export const useChallengeStore = create<ChallengeState>((set, get) => ({
  challenges: [],
  selectedCategory: 'All',
  searchQuery: '',
  sortBy: 'points-desc',
  selectedChallenge: null,
  isModalOpen: false,
  isLoading: true,

  setChallenges: (challenges) => set({ challenges, isLoading: false }),

  setCategory: (category) => set({ selectedCategory: category }),

  setSearch: (query) => set({ searchQuery: query }),

  setSort: (sort) => set({ sortBy: sort }),

  openChallenge: (challenge) => set({ selectedChallenge: challenge, isModalOpen: true }),

  closeChallenge: () => set({ selectedChallenge: null, isModalOpen: false }),

  markSolved: (challengeId) => {
    const { challenges, selectedChallenge } = get();
    const updated = challenges.map(c =>
      c.id === challengeId ? { ...c, solved: true, solveCount: c.solveCount + 1 } : c
    );
    set({
      challenges: updated,
      selectedChallenge: selectedChallenge?.id === challengeId
        ? { ...selectedChallenge, solved: true, solveCount: selectedChallenge.solveCount + 1 }
        : selectedChallenge,
    });
  },

  filteredChallenges: () => {
    const { challenges, selectedCategory, searchQuery, sortBy } = get();
    let filtered = [...challenges];

    // Category filter
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(c => c.category === selectedCategory);
    }

    // Search filter (fuzzy: title + description)
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(c =>
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    // Sort
    switch (sortBy) {
      case 'points-asc':
        filtered.sort((a, b) => a.points - b.points);
        break;
      case 'points-desc':
        filtered.sort((a, b) => b.points - a.points);
        break;
      case 'solves-asc':
        filtered.sort((a, b) => a.solveCount - b.solveCount);
        break;
      case 'solves-desc':
        filtered.sort((a, b) => b.solveCount - a.solveCount);
        break;
      case 'recent':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
    }

    return filtered;
  },

  fetchChallenges: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch('/api/challenges');
      const data = await res.json();
      set({ challenges: data.challenges, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },
}));
