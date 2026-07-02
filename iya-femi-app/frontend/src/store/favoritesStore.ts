'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Food } from '@/utils/api';

interface FavoritesStore {
  favorites: Food[];
  addFavorite: (food: Food) => void;
  removeFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  toggleFavorite: (food: Food) => void;
}

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set, get) => ({
      favorites: [],
      addFavorite: (food) => {
        const current = get().favorites;
        if (!current.some((f) => f._id === food._id)) {
          set({ favorites: [...current, food] });
        }
      },
      removeFavorite: (id) => {
        set({ favorites: get().favorites.filter((f) => f._id !== id) });
      },
      isFavorite: (id) => get().favorites.some((f) => f._id === id),
      toggleFavorite: (food) => {
        if (get().isFavorite(food._id)) {
          get().removeFavorite(food._id);
        } else {
          get().addFavorite(food);
        }
      },
    }),
    { name: 'iya-femi-favorites' }
  )
);
