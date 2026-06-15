'use client';

import { Toaster } from 'react-hot-toast';

export default function ToastProvider() {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        duration: 3000,
        style: {
          background: 'var(--card)',
          color: 'var(--foreground)',
          border: '1px solid var(--card-border)',
          backdropFilter: 'blur(12px)',
          borderRadius: '12px',
        },
        success: { iconTheme: { primary: '#52b788', secondary: '#fff' } },
        error: { iconTheme: { primary: '#e85d04', secondary: '#fff' } },
      }}
    />
  );
}
