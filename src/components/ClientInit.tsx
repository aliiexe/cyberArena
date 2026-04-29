'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';

export default function ClientInit() {
  const { fetchUser } = useAuthStore();
  useEffect(() => { fetchUser(); }, [fetchUser]);
  return null;
}
