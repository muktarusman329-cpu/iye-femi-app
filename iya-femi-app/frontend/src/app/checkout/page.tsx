'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { CreditCard, Banknote } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { api, formatPrice } from '@/utils/api';
import { fadeInUp } from '@/animations/variants';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalPrice, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'paystack' | 'cod'>('cod');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discountAmount: number } | null>(null);
  const [validatingPromo, setValidatingPromo] = useState(false);
  const [form, setForm] = useState({
    customerName: user?.name || '',
    customerPhone: user?.phone || '',
    customerEmail: user?.email || '',
    deliveryAddress: '',
    notes: '',
  });

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    setValidatingPromo(true);
    try {
      const res = await api.promos.validate({
        code: promoCode,
        subtotal: totalPrice(),
      });
      if (res.success && res.data) {
        setAppliedPromo(res.data);
        toast.success(`Promo code "${res.data.code}" applied!`);
      } else {
        toast.error(res.message || 'Invalid promo code');
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to validate promo code');
    } finally {
      setValidatingPromo(false);
    }
  };

  const deliveryFee = totalPrice() >= 5000 ? 0 : 500;
  const discount = appliedPromo ? appliedPromo.discountAmount : 0;
  const grandTotal = totalPrice() - discount + deliveryFee;

  useEffect(() => {
    if (items.length === 0) router.push('/cart');
  }, [items.length, router]);

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center text-muted">
        Redirecting to cart...
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerName || !form.customerPhone || !form.deliveryAddress) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const orderRes = await api.orders.create({
        items: items.map((i) => ({ food: i._id, name: i.name, quantity: i.quantity })),
        ...form,
        paymentMethod,
        promoCode: appliedPromo?.code || undefined,
      });

      const order = orderRes.data;
      if (!order) throw new Error('Failed to create order');

      if (paymentMethod === 'paystack') {
        const payRes = await api.payments.initialize({
          email: form.customerEmail || 'customer@iyafemi.com',
          amount: grandTotal,
          orderId: order._id,
        });

        if (payRes.data?.authorization_url) {
          clearCart();
          window.location.href = payRes.data.authorization_url;
          return;
        }
      }

      clearCart();
      toast.success('Order placed successfully!');
      router.push(`/track/${order._id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <motion.h1 {...fadeInUp} className="text-3xl font-bold mb-8">
        Checkout
      </motion.h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <motion.div {...fadeInUp} className="glass-card rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-lg">Delivery Details</h2>
          {(['customerName', 'customerPhone', 'customerEmail', 'deliveryAddress'] as const).map(
            (field) => (
              <div key={field}>
                <label className="block text-sm text-muted mb-1 capitalize">
                  {field.replace(/([A-Z])/g, ' $1').replace('customer ', '')}
                  {field !== 'customerEmail' && ' *'}
                </label>
                <input
                  required={field !== 'customerEmail'}
                  type={field === 'customerEmail' ? 'email' : field === 'customerPhone' ? 'tel' : 'text'}
                  value={form[field]}
                  onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl glass bg-transparent outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder={
                    field === 'deliveryAddress'
                      ? 'Enter your full delivery address in Lagos'
                      : undefined
                  }
                />
              </div>
            )
          )}
          <div>
            <label className="block text-sm text-muted mb-1">Order Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="w-full px-4 py-3 rounded-xl glass bg-transparent outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              placeholder="Any special instructions?"
            />
          </div>
        </motion.div>

        <motion.div {...fadeInUp} className="glass-card rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-lg">Payment Method</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'cod' as const, label: 'Pay on Delivery', icon: Banknote },
              { id: 'paystack' as const, label: 'Pay Online', icon: CreditCard },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setPaymentMethod(id)}
                className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                  paymentMethod === id
                    ? 'border-primary bg-primary/5'
                    : 'border-transparent glass'
                }`}
              >
                <Icon className={`w-6 h-6 ${paymentMethod === id ? 'text-primary' : 'text-muted'}`} />
                <span className="text-sm font-medium">{label}</span>
              </button>
            ))}
          </div>
          {paymentMethod === 'paystack' && (
            <p className="text-xs text-muted">
              You&apos;ll be redirected to Paystack to pay with card or bank transfer.
            </p>
          )}
        </motion.div>

        {/* Promo Code section */}
        <motion.div {...fadeInUp} className="glass-card rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-lg">Promo Code</h2>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter promo code (e.g. JOLLOF10)"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              className="flex-1 px-4 py-3 rounded-xl glass bg-transparent outline-none uppercase focus:ring-2 focus:ring-primary/30 text-foreground"
              disabled={!!appliedPromo}
            />
            {appliedPromo ? (
              <button
                type="button"
                onClick={() => {
                  setAppliedPromo(null);
                  setPromoCode('');
                }}
                className="px-4 py-2 rounded-xl glass text-sm hover:bg-red-400/10 text-red-400 font-semibold"
              >
                Remove
              </button>
            ) : (
              <button
                type="button"
                onClick={handleApplyPromo}
                disabled={validatingPromo || !promoCode.trim()}
                className="px-5 py-3 rounded-xl gradient-primary text-white font-semibold disabled:opacity-50"
              >
                {validatingPromo ? 'Validating...' : 'Apply'}
              </button>
            )}
          </div>
          {appliedPromo && (
            <p className="text-xs text-secondary font-medium">
              ✓ Promo code applied successfully!
            </p>
          )}
        </motion.div>

        <motion.div {...fadeInUp} className="glass-card rounded-2xl p-6">
          <div className="space-y-2 mb-4">
            {items.map((item) => (
              <div key={item._id} className="flex justify-between text-sm">
                <span>{item.quantity}x {item.name}</span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
            <div className="flex justify-between text-sm text-muted">
              <span>Delivery</span>
              <span>{deliveryFee === 0 ? 'FREE' : formatPrice(deliveryFee)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm text-secondary font-medium animate-pulse-soft">
                <span>Discount ({appliedPromo?.code})</span>
                <span>-{formatPrice(discount)}</span>
              </div>
            )}
          </div>
          <div className="border-t border-white/10 pt-4 flex justify-between text-xl font-bold">
            <span>Total</span>
            <span className="text-primary">{formatPrice(grandTotal)}</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 py-3.5 rounded-xl gradient-primary text-white font-semibold text-lg disabled:opacity-50"
          >
            {loading ? 'Processing...' : paymentMethod === 'paystack' ? 'Pay & Place Order' : 'Place Order'}
          </button>
        </motion.div>
      </form>
    </div>
  );
}
