'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 glass">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center space-y-4"
        >
          <div className="flex items-center justify-center gap-2">
            <span className="text-3xl">🍲</span>
            <h3 className="text-xl font-bold text-primary">Iya-Femi Restaurant</h3>
          </div>
          <p className="text-muted text-sm max-w-md mx-auto">
            Fresh Food, Fast Delivery — Authentic Nigerian cuisine delivered to your doorstep in Lagos and beyond.
          </p>
          <div className="flex justify-center gap-6 text-sm text-muted">
            <Link href="/menu" className="hover:text-primary transition-colors">Menu</Link>
            <Link href="/cart" className="hover:text-primary transition-colors">Order Now</Link>
            <Link href="/login" className="hover:text-primary transition-colors">Account</Link>
          </div>
          <p className="text-xs text-muted/60 pt-4">
            © {new Date().getFullYear()} Iya-Femi Restaurant. All rights reserved.
          </p>
        </motion.div>
      </div>
    </footer>
  );
}
