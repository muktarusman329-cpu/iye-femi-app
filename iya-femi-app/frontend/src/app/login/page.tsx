'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { api } from '@/utils/api';
import { useAuthStore } from '@/store/authStore';
import { fadeInUp } from '@/animations/variants';

export default function LoginPage() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = isRegister
        ? await api.auth.register(form)
        : await api.auth.login({ email: form.email, password: form.password });

      if (res.data) {
        setUser(res.data);
        toast.success(isRegister ? 'Account created!' : 'Welcome back!');
        router.push(res.data.role === 'admin' ? '/admin' : '/');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div {...fadeInUp} className="w-full max-w-md glass-card rounded-3xl p-8">
        <div className="text-center mb-8">
          <span className="text-4xl">🍲</span>
          <h1 className="text-2xl font-bold mt-2">
            {isRegister ? 'Create Account' : 'Welcome Back'}
          </h1>
          <p className="text-muted text-sm mt-1">
            {isRegister ? 'Join Iya-Femi for faster ordering' : 'Sign in to your account'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <>
              <input
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl glass bg-transparent outline-none focus:ring-2 focus:ring-primary/30"
              />
              <input
                required
                type="tel"
                placeholder="Phone Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-4 py-3 rounded-xl glass bg-transparent outline-none focus:ring-2 focus:ring-primary/30"
              />
            </>
          )}
          <input
            required
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-4 py-3 rounded-xl glass bg-transparent outline-none focus:ring-2 focus:ring-primary/30"
          />
          <input
            required
            type="password"
            placeholder="Password"
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full px-4 py-3 rounded-xl glass bg-transparent outline-none focus:ring-2 focus:ring-primary/30"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl gradient-primary text-white font-semibold disabled:opacity-50"
          >
            {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm text-muted mt-6">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="text-primary font-medium hover:underline"
          >
            {isRegister ? 'Sign In' : 'Register'}
          </button>
        </p>

        <Link href="/" className="block text-center text-sm text-muted mt-4 hover:text-primary">
          ← Back to Home
        </Link>
      </motion.div>
    </div>
  );
}
