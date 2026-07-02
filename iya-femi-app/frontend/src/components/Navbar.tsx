'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Menu, X, User, LayoutDashboard, Heart } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { useFavoritesStore } from '@/store/favoritesStore';
import ThemeToggle from './ThemeToggle';
import Image from 'next/image';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/favorites', label: 'Favorites' },
  { href: '/cart', label: 'Cart' },
];

export default function Navbar() {
  const pathname = usePathname();
  const { totalItems, toggleCart } = useCartStore();
  const { user, isAdmin } = useAuthStore();
  const { favorites } = useFavoritesStore();
  const count = totalItems();
  const favCount = favorites.length;
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 group">
            <motion.span
              whileHover={{ rotate: 10 }}
              className="text-2xl"
            >
              <Image src="https://res.cloudinary.com/dpintbnfc/image/upload/v1781621816/favicon_jdcrtd.ico" alt="Iya-Femi" width={50} height={50} className="w-10 h-10 object-contain rounded-full" />
            </motion.span>
            <div>
              <span className="font-bold text-lg text-primary">Iya-Femi</span>
              <span className="hidden sm:inline text-xs text-muted ml-1">Restaurant</span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  pathname === link.href ? 'text-primary' : 'text-foreground/70'
                }`}
              >
                {link.label}
              </Link>
            ))}
            {isAdmin() && (
              <Link    
                href="/admin"
                className="flex items-center gap-1 text-sm font-medium text-secondary hover:text-secondary/80"
              >
                <LayoutDashboard className="w-4 h-4" />
                Admin
              </Link>
            )}
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            <Link
              href="/favorites"
              className="relative p-2 rounded-full glass hover:bg-primary/10 transition-colors"
              aria-label="Favorites"
            >
              <Heart className="w-5 h-5 hover:text-red-500 transition-colors" />
              <AnimatePresence>
                {favCount > 0 && (
                  <motion.span
                    key={favCount}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold"
                  >
                    {favCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={toggleCart}
              className="relative p-2 rounded-full glass hover:bg-primary/10 transition-colors hidden lg:block"
            >
              <ShoppingBag className="w-5 h-5" />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-1 -right-1 w-5 h-5 gradient-primary text-white text-xs rounded-full flex items-center justify-center font-bold"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <Link
              href={user ? '/profile' : '/login'}
              className="p-2 rounded-full glass hover:bg-primary/10 transition-colors"
            >
              <User className="w-5 h-5" />
            </Link>

            <button
              className="md:hidden p-2"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden glass border-t border-white/10 overflow-hidden"
          >
            <div className="px-4 py-4 space-y-3">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block py-2 text-sm font-medium hover:text-primary"
                >
                  {link.label}
                </Link>
              ))}
              {isAdmin() && (
                <Link href="/admin" onClick={() => setMobileOpen(false)} className="block py-2 text-sm text-secondary">
                  Admin Dashboard
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
