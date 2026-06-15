'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Package, RefreshCw } from 'lucide-react';
import { api, formatPrice, type Order } from '@/utils/api';
import OrderTracker from '@/components/OrderTracker';
import { connectSocket } from '@/utils/socket';
import { fadeInUp } from '@/animations/variants';

export default function TrackOrderPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    api.orders
      .getById(id)
      .then((res) => setOrder(res.data || null))
      .catch(() => {})
      .finally(() => setLoading(false));

    const socket = connectSocket();
    socket.emit('joinOrder', id);
    socket.on('orderStatusUpdate', (data: { orderId: string; order: Order }) => {
      if (data.orderId === id) setOrder(data.order);
    });

    return () => {
      socket.off('orderStatusUpdate');
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="h-8 skeleton rounded-lg w-1/2 mb-8" />
        <div className="h-40 skeleton rounded-2xl mb-6" />
        <div className="h-60 skeleton rounded-2xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center text-muted">
        <Package className="w-12 h-12 mx-auto mb-3 opacity-40" />
        <p>Order not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <motion.div {...fadeInUp} className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Track Your Order</h1>
          <p className="text-muted text-sm">Order #{order._id.slice(-8).toUpperCase()}</p>
        </div>
        <button
          onClick={() => {
            if (!id) return;
            setLoading(true);
            api.orders
              .getById(id)
              .then((res) => setOrder(res.data || null))
              .catch(() => {})
              .finally(() => setLoading(false));
          }}
          className="p-2 rounded-lg glass hover:bg-primary/5"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </motion.div>

      <motion.div {...fadeInUp} className="glass-card rounded-2xl p-6 mb-6">
        <OrderTracker status={order.status} />
        <div className="text-center mt-4">
          <span
            className={`inline-block px-4 py-1.5 rounded-full text-sm font-medium capitalize ${
              order.status === 'delivered'
                ? 'bg-secondary/20 text-secondary'
                : order.status === 'cancelled'
                ? 'bg-red-400/20 text-red-400'
                : 'bg-primary/20 text-primary'
            }`}
          >
            {order.status.replace(/_/g, ' ')}
          </span>
        </div>
      </motion.div>

      <motion.div {...fadeInUp} className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="font-semibold">Order Details</h2>
        {order.items.map((item, i) => (
          <div key={i} className="flex justify-between text-sm">
            <span>{item.quantity}x {item.name}</span>
            <span>{formatPrice(item.price * item.quantity)}</span>
          </div>
        ))}
        <div className="border-t border-white/10 pt-3 flex justify-between font-bold">
          <span>Total</span>
          <span className="text-primary">{formatPrice(order.totalAmount)}</span>
        </div>
        <div className="text-sm text-muted space-y-1">
          <p>📍 {order.deliveryAddress}</p>
          <p>📞 {order.customerPhone}</p>
          <p>
            💳 {order.paymentMethod === 'cod' ? 'Pay on Delivery' : 'Paid Online'} —{' '}
            {order.paymentStatus}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
