import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { EraNav } from './components/EraNav';
import { ERAS, PAGE_ORDER, PAGES, type PageId } from './data/mockData';
import { navigate, usePathname } from './lib/router';
import { EraColdWar } from './sections/EraColdWar';
import { EraTech } from './sections/EraTech';
import { EraWW2 } from './sections/EraWW2';

// O fórum traz o Firebase inteiro: só baixa quando alguém abre
const CommunityHub = lazy(() => import('./components/CommunityHub'));

const TOAST_DURATION_MS = 4500;

function findPage(pathname: string): PageId | null {
  if (pathname.startsWith(`${PAGES.forum.path}/`)) return 'forum';
  return PAGE_ORDER.find((id) => PAGES[id].path === pathname) ?? null;
}

export function App() {
  const pathname = usePathname();
  const matchedPage = findPage(pathname);
  const page = matchedPage ?? 'game';
  const { era, documentTitle } = PAGES[page];

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | undefined>(undefined);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), TOAST_DURATION_MS);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimerRef.current), []);

  // Endereço que não existe volta para a página inicial
  useEffect(() => {
    if (!matchedPage) navigate(PAGES.game.path, { replace: true });
  }, [matchedPage]);

  useEffect(() => {
    document.title = documentTitle;
    document.documentElement.dataset.era = era;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', ERAS[era].themeColorHex);
  }, [documentTitle, era]);

  return (
    <div
      data-era={era}
      className="flex min-h-dvh flex-col overflow-x-clip bg-ground text-base text-ink"
    >
      {page === 'game' && <EraWW2 />}
      {page === 'download' && <EraColdWar />}
      {page === 'support' && <EraTech onNotify={notify} />}
      {page === 'forum' && (
        <Suspense fallback={<EraNav current="forum" />}>
          <CommunityHub pathname={pathname} onNotify={notify} />
        </Suspense>
      )}

      <div
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-5"
      >
        {toastMessage && (
          <p className="max-w-md rounded-md bg-ink px-5 py-3 text-center text-base text-ground shadow-lg">
            {toastMessage}
          </p>
        )}
      </div>
    </div>
  );
}

export default App;
