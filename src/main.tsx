import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register PWA service worker cleanly in production builds for offline capability and mobile installability
if (import.meta.env.PROD && typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  try {
    registerSW({
      immediate: true,
      onRegisterError() {
        // Graceful fallback if service worker registration is restricted
      },
    });
  } catch {
    // Graceful fallback if service worker registration is blocked by browser privacy settings
  }
}

createRoot(document.getElementById('root')!).render(<App />);
