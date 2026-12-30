import { useSyncExternalStore } from 'react';

// Navegação entre páginas sem biblioteca: o Firebase Hosting já devolve o index.html
// para qualquer endereço (ver "rewrites" em firebase.json).
const NAVIGATE_EVENT = 'holloway:navigate';

function subscribe(onChange: () => void): () => void {
  window.addEventListener('popstate', onChange);
  window.addEventListener(NAVIGATE_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(NAVIGATE_EVENT, onChange);
  };
}

function readPathname(): string {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '' ? '/' : path;
}

export function usePathname(): string {
  return useSyncExternalStore(subscribe, readPathname);
}

export function navigate(to: string, options: { replace?: boolean } = {}): void {
  if (to !== readPathname()) {
    if (options.replace) {
      window.history.replaceState(null, '', to);
    } else {
      window.history.pushState(null, '', to);
    }
    window.dispatchEvent(new Event(NAVIGATE_EVENT));
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}
