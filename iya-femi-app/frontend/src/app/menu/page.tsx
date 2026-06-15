'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { api, type Food } from '@/utils/api';
import FoodCard from '@/components/FoodCard';
import FoodCardSkeleton from '@/components/FoodCardSkeleton';
import { fadeInUp } from '@/animations/variants';

const ALL_CATEGORIES = ['All', 'Rice', 'Swallow', 'Soup', 'Grills', 'Drinks', 'Snacks', 'Combo'];

export default function MenuPage() {
  const [foods, setFoods] = useState<Food[]>([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.foods.getAll(activeCategory !== 'All' ? { category: activeCategory } : {}),
    ])
      .then(([foodsRes]) => {
        setFoods(foodsRes.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeCategory]);

  const filtered = foods.filter(
    (f) =>
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <motion.div {...fadeInUp} className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Our Menu</h1>
        <p className="text-muted">Explore our delicious Nigerian dishes</p>
      </motion.div>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search dishes..."
          className="w-full pl-12 pr-4 py-3 rounded-xl glass bg-transparent outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
        {ALL_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setActiveCategory(cat);
              setLoading(true);
            }}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              activeCategory === cat
                ? 'gradient-primary text-white shadow-lg shadow-primary/20'
                : 'glass hover:bg-primary/5'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <FoodCardSkeleton key={i} />)
          : filtered.map((food, i) => <FoodCard key={food._id} food={food} index={i} />)}
      </div>

      {!loading && filtered.length === 0 && (
        <div className="text-center py-16 text-muted">
          <p className="text-lg">No dishes found</p>
          <p className="text-sm">Try a different category or search term</p>
        </div>
      )}
    </div>
  );
}
