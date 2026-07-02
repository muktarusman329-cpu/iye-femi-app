'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Clock, Plus, Minus, ArrowLeft, Heart } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { api, formatPrice, type Food } from '@/utils/api';
import { useCartStore } from '@/store/cartStore';
import { useFavoritesStore } from '@/store/favoritesStore';
import { fadeInUp } from '@/animations/variants';

export default function FoodDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [food, setFood] = useState<Food | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const addItem = useCartStore((s) => s.addItem);
  const { toggleFavorite, isFavorite } = useFavoritesStore();
  const favorited = food ? isFavorite(food._id) : false;

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!food) return;
    toggleFavorite(food);
    if (!favorited) {
      toast.success(`${food.name} added to favorites!`, { icon: '❤️' });
    } else {
      toast.success(`${food.name} removed from favorites!`);
    }
  };

  useEffect(() => {
    if (id) {
      api.foods
        .getById(id)
        .then((res) => setFood(res.data || null))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleAdd = () => {
    if (!food) return;
    for (let i = 0; i < quantity; i++) {
      addItem({ _id: food._id, name: food.name, price: food.price, image: food.image });
    }
    toast.success(`${quantity}x ${food.name} added to cart!`);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="h-80 skeleton rounded-2xl mb-6" />
        <div className="h-8 skeleton rounded-lg w-1/2 mb-4" />
        <div className="h-4 skeleton rounded-lg w-full mb-2" />
        <div className="h-4 skeleton rounded-lg w-3/4" />
      </div>
    );
  }

  if (!food) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-muted text-lg">Food item not found</p>
        <Link href="/menu" className="text-primary mt-4 inline-block">← Back to Menu</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/menu" className="inline-flex items-center gap-1 text-muted hover:text-primary mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" /> Back to Menu
      </Link>

      <motion.div {...fadeInUp} className="glass-card rounded-3xl overflow-hidden">
        <div className="relative h-64 sm:h-80">
          <Image src={food.image} alt={food.name} fill className="object-cover" priority />
          <div className="absolute top-4 left-4">
            <span className="px-3 py-1 rounded-full glass text-sm font-medium">{food.category}</span>
          </div>
          <button
            onClick={handleFavorite}
            className="absolute top-4 right-4 p-2.5 rounded-full glass hover:bg-white/40 dark:hover:bg-black/40 transition-colors z-10"
          >
            <Heart
              className={`w-5 h-5 transition-colors ${
                favorited ? 'text-red-500 fill-red-500' : 'text-foreground'
              }`}
            />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">{food.name}</h1>
              <div className="flex items-center gap-2 mt-2 text-muted text-sm">
                <Clock className="w-4 h-4" />
                <span>{food.prepTime} min prep time</span>
              </div>
            </div>
            <span className="text-2xl font-bold text-primary whitespace-nowrap">
              {formatPrice(food.price)}
            </span>
          </div>

          <p className="text-muted leading-relaxed">{food.description}</p>

          <div className="flex items-center gap-4 pt-4 border-t border-white/10">
            <div className="flex items-center gap-3 glass rounded-xl px-3 py-2">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-1">
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-bold w-8 text-center">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="p-1">
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleAdd}
              className="flex-1 py-3 rounded-xl gradient-primary text-white font-semibold flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add to Cart — {formatPrice(food.price * quantity)}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
