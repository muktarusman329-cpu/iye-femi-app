'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/utils/api';
import { fadeInUp } from '@/animations/variants';

export default function CartPage() {
  const { items, updateQuantity, removeItem, totalPrice, totalItems } = useCartStore();

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <motion.div {...fadeInUp}>
          <ShoppingBag className="w-16 h-16 mx-auto text-muted/40 mb-4" />
          <h1 className="text-2xl font-bold mb-2">Your cart is empty</h1>
          <p className="text-muted mb-6">Add some delicious meals to get started!</p>
          <Link
            href="/menu"
            className="inline-block px-6 py-3 rounded-xl gradient-primary text-white font-semibold"
          >
            Browse Menu
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <motion.h1 {...fadeInUp} className="text-3xl font-bold mb-8">
        Your Cart ({totalItems()})
      </motion.h1>

      <div className="space-y-4 mb-8">
        {items.map((item, i) => (
          <motion.div
            key={item._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card rounded-2xl p-4 flex gap-4"
          >
            <div className="relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
              <Image src={item.image} alt={item.name} fill className="object-cover" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">{item.name}</h3>
              <p className="text-primary font-bold">{formatPrice(item.price)}</p>
              <div className="flex items-center gap-3 mt-2">
                <button
                  onClick={() => updateQuantity(item._id, item.quantity - 1)}
                  className="p-1.5 rounded-lg glass"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-bold w-6 text-center">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item._id, item.quantity + 1)}
                  className="p-1.5 rounded-lg glass"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  onClick={() => removeItem(item._id)}
                  className="ml-auto p-1.5 text-red-400 hover:text-red-300"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="text-right font-bold">
              {formatPrice(item.price * item.quantity)}
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div {...fadeInUp} className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex justify-between text-lg">
          <span className="text-muted">Subtotal</span>
          <span className="font-bold">{formatPrice(totalPrice())}</span>
        </div>
        <div className="flex justify-between text-lg">
          <span className="text-muted">Delivery</span>
          <span className="font-bold text-secondary">
            {totalPrice() >= 5000 ? 'FREE' : formatPrice(500)}
          </span>
        </div>
        <div className="border-t border-white/10 pt-4 flex justify-between text-xl font-bold">
          <span>Total</span>
          <span className="text-primary">
            {formatPrice(totalPrice() + (totalPrice() >= 5000 ? 0 : 500))}
          </span>
        </div>
        <Link
          href="/checkout"
          className="block w-full py-3.5 text-center rounded-xl gradient-primary text-white font-semibold text-lg"
        >
          Proceed to Checkout
        </Link>
      </motion.div>
    </div>
  );
}
