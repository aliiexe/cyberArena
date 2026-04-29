'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import MemeOverlay from '@/components/MemeOverlay';
import { useAuthStore } from '@/store/authStore';
import { useMemeStore } from '@/store/memeStore';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { fetchUser, isAuthenticated, isLoading } = useAuthStore();
  const { loadPreferences } = useMemeStore();

  // Initial auth check
  useEffect(() => {
    fetchUser();
    loadPreferences();
  }, [fetchUser, loadPreferences]);

  // Redirect to login once we know the user is not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  // Re-check auth when the page is restored from bfcache (browser back button).
  // bfcache pages skip useEffect re-runs, so the pageshow event is the only
  // reliable hook — e.persisted is true when restored from cache.
  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) fetchUser();
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, [fetchUser]);

  return (
    <>
      <Navbar />
      <MemeOverlay />

      <main style={{ paddingTop: 56, minHeight: '100vh', background: 'var(--bg-base)' }}>
        {children}
      </main>
    </>
  );
}
