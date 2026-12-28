import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if ('serviceWorker' in navigator) {
  if (import.meta.env.DEV && 'caches' in window) {
    window.caches.keys().then((keys) => {
      keys.forEach((key) => {
        if (key.includes('workbox')) {
          void window.caches.delete(key);
        }
      });
    });
  }

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((registration) => {
        void registration.update().catch(() => {});
      })
      .catch(() => {
        // Ignore registration failures in unsupported/restricted contexts
      });
  });
}

createRoot(document.getElementById('root')!).render(<App />);
