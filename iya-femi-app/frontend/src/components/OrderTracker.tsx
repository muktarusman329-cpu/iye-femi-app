'use client';

import { motion } from 'framer-motion';
import { CheckCircle, Clock, ChefHat, Truck, Package } from 'lucide-react';

const steps = [
  { key: 'pending', label: 'Order Placed', icon: Clock },
  { key: 'preparing', label: 'Preparing', icon: ChefHat },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle },
];

const statusOrder = ['pending', 'preparing', 'out_for_delivery', 'delivered'];

interface OrderTrackerProps {
  status: string;
}

export default function OrderTracker({ status }: OrderTrackerProps) {
  const currentIndex = statusOrder.indexOf(status);

  return (
    <div className="py-8">
      <div className="relative flex justify-between">
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-white/10" />
        <motion.div
          className="absolute top-5 left-0 h-0.5 gradient-primary"
          initial={{ width: '0%' }}
          animate={{ width: `${Math.max(0, (currentIndex / (steps.length - 1)) * 100)}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />

        {steps.map((step, i) => {
          const Icon = step.icon;
          const isActive = i <= currentIndex;
          const isCurrent = i === currentIndex;

          return (
            <div key={step.key} className="relative flex flex-col items-center z-10">
              <motion.div
                animate={isCurrent ? { scale: [1, 1.15, 1] } : {}}
                transition={{ duration: 1.5, repeat: isCurrent ? Infinity : 0 }}
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  isActive ? 'gradient-primary text-white shadow-lg shadow-primary/30' : 'glass text-muted'
                }`}
              >
                <Icon className="w-5 h-5" />
              </motion.div>
              <span className={`text-xs mt-2 text-center max-w-[70px] ${isActive ? 'text-primary font-medium' : 'text-muted'}`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {status === 'cancelled' && (
        <div className="mt-6 text-center text-red-400 flex items-center justify-center gap-2">
          <Package className="w-5 h-5" />
          Order has been cancelled
        </div>
      )}
    </div>
  );
}
