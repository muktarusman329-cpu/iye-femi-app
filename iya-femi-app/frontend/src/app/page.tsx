'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, Star, Clock, Truck } from 'lucide-react';
import { api, type Food } from '@/utils/api';
import FoodCard from '@/components/FoodCard';
import FoodCardSkeleton from '@/components/FoodCardSkeleton';
import { fadeInUp, floatAnimation, staggerContainer } from '@/animations/variants';

export default function HomePage() {
  const [featured, setFeatured] = useState<Food[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.foods
      .getAll({ featured: true })
      .then((res) => setFeatured(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="gradient-hero">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 py-16 sm:py-24 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div {...fadeInUp} className="space-y-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm"
              >
                <Star className="w-4 h-4 text-accent fill-accent" />
                <span>Lagos&apos; Favourite Nigerian Kitchen</span>
              </motion.div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight">
                <span className="text-primary">Iya-Femi Restaurant</span>
                <br />
                <span className="text-foreground/80">Fresh Food, Fast Delivery</span>
              </h1>

              <p className="text-lg text-muted max-w-lg">
                From smoky jollof rice to sizzling suya — taste authentic Nigerian flavours
                delivered hot to your door. Order now and eat like royalty! 🇳🇬
              </p>

              <div className="flex flex-wrap gap-4">
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl gradient-primary text-white font-semibold shadow-lg shadow-primary/30 hover:opacity-90 transition-opacity"
                >
                  Order Now <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl glass font-semibold hover:bg-primary/5 transition-colors"
                >
                  View Menu
                </Link>
              </div>

              <div className="flex gap-8 pt-4">
                {[
                  { icon: Clock, label: '30 min avg', sub: 'Delivery time' },
                  { icon: Star, label: '4.9 ★', sub: 'Customer rating' },
                  { icon: Truck, label: 'Free', sub: 'Delivery over ₦5k' },
                ].map(({ icon: Icon, label, sub }) => (
                  <div key={sub} className="text-center">
                    <Icon className="w-5 h-5 text-primary mx-auto mb-1" />
                    <p className="font-bold text-sm">{label}</p>
                    <p className="text-xs text-muted">{sub}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div {...floatAnimation} className="relative hidden lg:block">
              <div className="relative w-full h-[450px]">
                <div className="absolute inset-0 rounded-3xl overflow-hidden glass-card">
                  <Image
                    src="https://res.cloudinary.com/dpintbnfc/image/upload/v1781555519/pexels-saizstudio-17952748_km0rvc.jpg"
                    alt="Iya-Femi Restaurant"
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="absolute -bottom-4 -left-4 glass-card rounded-2xl p-4 shadow-xl"
                >
                  <p className="text-sm font-medium">🔥 Trending Now</p>
                  <p className="text-primary font-bold">Jollof Rice Combo</p>
                </motion.div>
                <motion.div
                  animate={{ y: [0, 8, 0] }}
                  transition={{ duration: 3.5, repeat: Infinity }}
                  className="absolute -top-4 -right-4 glass-card rounded-2xl p-4 shadow-xl"
                >
                  <p className="text-sm text-muted">Happy Customers</p>
                  <p className="text-2xl font-bold text-secondary">2,500+</p>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Meals */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl font-bold mb-3">Featured Meals</h2>
          <p className="text-muted">Our most loved dishes, handpicked for you</p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <FoodCardSkeleton key={i} />)
            : featured.map((food, i) => <FoodCard key={food._id} food={food} index={i} />)}
        </motion.div>

        <div className="text-center mt-10">
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 text-primary font-semibold hover:gap-3 transition-all"
          >
            See Full Menu <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Branding Banner */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="gradient-primary rounded-3xl p-8 sm:p-12 text-center text-white relative overflow-hidden"
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-40 h-40 rounded-full bg-white blur-3xl" />
            <div className="absolute bottom-0 right-0 w-60 h-60 rounded-full bg-white blur-3xl" />
          </div>
          <div className="relative z-10">
            <span className="text-4xl mb-4 block">🍲</span>
            <h2 className="text-2xl sm:text-3xl font-bold mb-2">
              Iya-Femi Restaurant – Fresh Food, Fast Delivery
            </h2>
            <p className="opacity-90 max-w-xl mx-auto mb-6">
              Bringing the warmth of home-cooked Nigerian meals to your table, every single day.
            </p>
            <Link
              href="/menu"
              className="inline-block px-8 py-3 bg-white text-primary font-bold rounded-xl hover:bg-white/90 transition-colors"
            >
              Start Ordering
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
