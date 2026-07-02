'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Plus, Clock, Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCartStore } from '@/store/cartStore';
import { useFavoritesStore } from '@/store/favoritesStore';
import { formatPrice, type Food } from '@/utils/api';
import { scaleIn } from '@/animations/variants';

interface FoodCardProps {
  food: Food;
  index?: number;
}

export default function FoodCard({ food, index = 0 }: FoodCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const { toggleFavorite, isFavorite } = useFavoritesStore();
  const favorited = isFavorite(food._id);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      _id: food._id,
      name: food.name,
      price: food.price,
      image: food.image,
    });
    toast.success(`${food.name} added to cart!`);
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleFavorite(food);
    if (!favorited) {
      toast.success(`${food.name} added to favorites!`, { icon: '❤️' });
    } else {
      toast.success(`${food.name} removed from favorites!`);
    }
  };

  return (
    <motion.div
      variants={scaleIn}
      initial="initial"
      animate="animate"
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -8 }}
      className="group"
    >
      <Link href={`/menu/${food._id}`}>
        <div className="glass-card rounded-2xl overflow-hidden transition-shadow hover:shadow-xl hover:shadow-primary/10">
          <div className="relative h-48 overflow-hidden">
            <Image
              src={food.image}
              alt={food.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
            <div className="absolute top-3 left-3">
              <span className="px-2 py-1 text-xs font-medium rounded-full glass text-foreground">
                {food.category}
              </span>
            </div>
            <button
              onClick={handleFavorite}
              className="absolute top-3 right-3 p-2 rounded-full glass hover:bg-white/40 dark:hover:bg-black/40 transition-colors z-10"
            >
              <Heart
                className={`w-4 h-4 transition-colors ${
                  favorited ? 'text-red-500 fill-red-500' : 'text-foreground'
                }`}
              />
            </button>
            {food.featured && (
              <div className="absolute bottom-3 left-3">
                <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-lg gradient-primary text-white shadow-sm">
                  Featured
                </span>
              </div>
            )}
          </div>

          <div className="p-4 space-y-2">
            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
              {food.name}
            </h3>
            <p className="text-sm text-muted line-clamp-2">{food.description}</p>
            <div className="flex items-center justify-between pt-2">
              <div>
                <span className="text-lg font-bold text-primary">{formatPrice(food.price)}</span>
                <div className="flex items-center gap-1 text-xs text-muted mt-0.5">
                  <Clock className="w-3 h-3" />
                  {food.prepTime} min
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.85 }}
                onClick={handleAdd}
                className="p-2.5 rounded-full gradient-primary text-white shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-shadow"
              >
                <Plus className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
