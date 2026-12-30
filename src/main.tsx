import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

// Carregado à parte para a página inicial não esperar o Firebase
void import('./lib/firebase.ts')
  .then(({ initFirebaseAnalytics }) => initFirebaseAnalytics())
  .catch(() => null);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
