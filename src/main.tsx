import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register PWA service worker cleanly for offline capability and mobile installability
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  try {
    registerSW({ immediate: true });
  } catch {
    // Graceful fallback if service worker registration is blocked by browser privacy settings
  }
}

createRoot(document.getElementById('root')!).render(<App />);
