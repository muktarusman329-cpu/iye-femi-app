'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { fadeInUp } from '@/animations/variants';

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  useEffect(() => {
    if (!user) router.push('/login');
  }, [user, router]);

  if (!user) return null;

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <motion.div {...fadeInUp} className="glass-card rounded-3xl p-8 text-center space-y-4">
        <div className="w-20 h-20 rounded-full gradient-primary text-white text-3xl flex items-center justify-center mx-auto">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <h1 className="text-xl font-bold">{user.name}</h1>
        <p className="text-muted text-sm">{user.email}</p>
        <p className="text-muted text-sm">{user.phone}</p>
        <span className="inline-block px-3 py-1 rounded-full text-xs glass capitalize">{user.role}</span>

        <div className="pt-4 space-y-2">
          <Link
            href="/menu"
            className="block w-full py-3 rounded-xl glass font-medium hover:bg-primary/5 transition-colors"
          >
            Order Food
          </Link>
          {user.role === 'admin' && (
            <Link
              href="/admin"
              className="block w-full py-3 rounded-xl gradient-primary text-white font-medium"
            >
              Admin Dashboard
            </Link>
          )}
        </div>

        <button
          onClick={() => { logout(); router.push('/'); }}
          className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-red-400 hover:bg-red-400/10 transition-colors text-sm"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </motion.div>
    </div>
  );
}
