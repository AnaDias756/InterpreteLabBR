'use client';

import { useEffect } from 'react';

// Registra o service worker (public/sw.js) só em produção, para que o cache
// não atrapalhe o desenvolvimento com `next dev`.
export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) {
      return;
    }
    navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .catch((err) => console.warn('Falha ao registrar o service worker:', err));
  }, []);

  return null;
}
