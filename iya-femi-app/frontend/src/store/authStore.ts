'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/utils/api';

interface AuthStore {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;
  isAdmin: () => boolean;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      setUser: (user) => {
        if (user?.token) localStorage.setItem('token', user.token);
        set({ user });
      },
      logout: () => {
        localStorage.removeItem('token');
        set({ user: null });
      },
      isAdmin: () => get().user?.role === 'admin',
    }),
    { name: 'iya-femi-auth' }
  )
);
