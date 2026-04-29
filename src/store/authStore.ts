'use client';

import { create } from 'zustand';
import type { TeamData, RCTFResponse } from '@/types/rctf';

interface AuthState {
  user: TeamData | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  /** Login with an access token (from profile page) */
  login: (teamToken: string) => Promise<{ ok: boolean; kind: string; message: string }>;
  /** Register a new account (name + email) */
  register: (data: { name: string; email: string; division: string }) => Promise<{ ok: boolean; kind: string; message: string }>;
  logout: () => Promise<void>;
  fetchUser: () => Promise<void>;
  setUser: (user: TeamData | null) => void;
}

async function proxyPost<T>(path: string, body: unknown): Promise<RCTFResponse<T>> {
  const res = await fetch(`/api/proxy/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json() as Promise<RCTFResponse<T>>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  isAdmin: false,

  login: async (teamToken: string) => {
    const res = await proxyPost<null>('auth/login', { teamToken });
    if (res.kind === 'goodLogin') {
      // Fetch the full user profile after login
      const meRes = await fetch('/api/proxy/users/me');
      const me = (await meRes.json()) as RCTFResponse<TeamData>;
      if (me.data) {
        set({ user: me.data, isAuthenticated: true, isLoading: false });
      }
      return { ok: true, kind: res.kind, message: res.message };
    }
    return { ok: false, kind: res.kind, message: res.message };
  },

  register: async ({ name, email, division }) => {
    const res = await proxyPost<null>('auth/register', { name, email, division });
    if (res.kind?.startsWith('good')) {
      return { ok: true, kind: res.kind, message: res.message };
    }
    return { ok: false, kind: res.kind, message: res.message };
  },

  logout: async () => {
    // Hit the dedicated logout route — it always clears the cookie,
    // independent of whether rCTF's own logout call succeeds.
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => null);
    set({ user: null, isAuthenticated: false, isAdmin: false, isLoading: false });
    window.location.replace('/login');
  },

  fetchUser: async () => {
    try {
      const res = await fetch('/api/proxy/users/me');
      if (!res.ok) {
        set({ user: null, isAuthenticated: false, isAdmin: false, isLoading: false });
        return;
      }
      const data = (await res.json()) as RCTFResponse<TeamData>;
      if (data.kind === 'goodUserData' && data.data) {
        // Check admin status: probe the admin endpoint — /users/me does not expose perms.
        // goodChallenges → admin, anything else → not admin.
        const adminRes = await fetch('/api/proxy/admin/challs').catch(() => null);
        const adminData = adminRes ? (await adminRes.json().catch(() => null)) as { kind: string } | null : null;
        const isAdmin = adminData?.kind === 'goodChallenges';
        set({ user: data.data, isAuthenticated: true, isAdmin, isLoading: false });
      } else {
        set({ user: null, isAuthenticated: false, isAdmin: false, isLoading: false });
      }
    } catch {
      set({ user: null, isAuthenticated: false, isAdmin: false, isLoading: false });
    }
  },

  setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),
}));
