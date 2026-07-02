'use client';

import { motion } from 'framer-motion';
import { Heart, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useFavoritesStore } from '@/store/favoritesStore';
import FoodCard from '@/components/FoodCard';
import { fadeInUp, staggerContainer } from '@/animations/variants';

export default function FavoritesPage() {
  const { favorites } = useFavoritesStore();

  if (favorites.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <motion.div {...fadeInUp} className="glass-card rounded-3xl p-8 space-y-6">
          <div className="w-16 h-16 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto">
            <Heart className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold">Your wishlist is empty</h1>
          <p className="text-muted max-w-sm mx-auto">
            Explore our menu and tap the heart icon on any food item to save your favorites here.
          </p>
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl gradient-primary text-white font-semibold shadow-lg shadow-primary/30 hover:opacity-90 transition-opacity"
          >
            Browse Menu <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <motion.div {...fadeInUp} className="mb-8">
        <div className="flex items-center gap-2">
          <Heart className="w-6 h-6 text-red-500 fill-red-500 animate-pulse-soft" />
          <h1 className="text-3xl font-bold">My Favorites</h1>
        </div>
        <p className="text-muted mt-1">Your saved Nigerian dishes, ready to order</p>
      </motion.div>

      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {favorites.map((food, i) => (
          <FoodCard key={food._id} food={food} index={i} />
        ))}
      </motion.div>
    </div>
  );
}
