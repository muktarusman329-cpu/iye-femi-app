'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '@/utils/api';
import { fadeInUp } from '@/animations/variants';

export default function PaymentVerifyContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'failed'>('loading');
  const reference = searchParams.get('reference') || searchParams.get('trxref');

  useEffect(() => {
    if (!reference) {
      setStatus('failed');
      return;
    }

    api.payments
      .verify(reference)
      .then((res) => {
        if (res.data?.verified) {
          setStatus('success');
          toast.success('Payment successful!');
          setTimeout(() => router.push(`/track/${res.data!.order._id}`), 2000);
        } else {
          setStatus('failed');
        }
      })
      .catch(() => setStatus('failed'));
  }, [reference, router]);

  return (
    <div className="max-w-md mx-auto px-4 py-20 text-center">
      <motion.div {...fadeInUp} className="glass-card rounded-2xl p-8">
        {status === 'loading' && (
          <>
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <h2 className="text-xl font-bold">Verifying Payment...</h2>
            <p className="text-muted text-sm mt-2">Please wait while we confirm your payment</p>
          </>
        )}
        {status === 'success' && (
          <>
            <CheckCircle className="w-16 h-16 text-secondary mx-auto mb-4" />
            <h2 className="text-xl font-bold text-secondary">Payment Successful!</h2>
            <p className="text-muted text-sm mt-2">Redirecting to order tracking...</p>
          </>
        )}
        {status === 'failed' && (
          <>
            <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-red-400">Payment Failed</h2>
            <p className="text-muted text-sm mt-2">Something went wrong. Please try again.</p>
            <button
              onClick={() => router.push('/checkout')}
              className="mt-4 px-6 py-2 rounded-xl gradient-primary text-white font-medium"
            >
              Back to Checkout
            </button>
          </>
        )}
      </motion.div>
    </div>
  );
}
