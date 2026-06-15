import { Suspense } from 'react';
import PaymentVerifyContent from './PaymentVerifyContent';

export default function PaymentVerifyPage() {
  return (
    <Suspense fallback={
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
      </div>
    }>
      <PaymentVerifyContent />
    </Suspense>
  );
}
