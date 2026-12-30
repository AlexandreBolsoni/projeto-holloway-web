import type { ReactNode } from 'react';
import { signOut } from 'firebase/auth';
import { getDisplayName, useSession } from '../lib/community';
import { auth } from '../lib/firebase';
import { EraNav } from './EraNav';
import { Link } from './Link';
import { PageTitle, SiteFooter } from './SiteKit';
import { ImageGallery } from './community/ImageGallery';
import { NewImage } from './community/NewImage';
import { NewTopic } from './community/NewTopic';
import type { Notify } from './community/parts';
import { FORUM_PATHS } from './community/paths';
import { SignIn } from './community/SignIn';
import { Thread } from './community/Thread';
import { TopicList } from './community/TopicList';

const TOPIC_PREFIX = '/forum/topico/';

const AREAS = [
  { path: FORUM_PATHS.topics, label: 'Conversas' },
  { path: FORUM_PATHS.images, label: 'Imagens' },
];

function readTopicId(pathname: string): string | null {
  if (!pathname.startsWith(TOPIC_PREFIX)) return null;
  try {
    const id = decodeURIComponent(pathname.slice(TOPIC_PREFIX.length));
    return id !== '' && !id.includes('/') ? id : null;
  } catch {
    return null;
  }
}

export interface CommunityHubProps {
  pathname: string;
  onNotify: Notify;
}

/** Página "Fórum": entrada, conversas, tópico, imagens e os dois formulários de envio. */
export function CommunityHub({ pathname, onNotify }: CommunityHubProps) {
  const { user, isReady } = useSession();

  if (!isReady) {
    return <EraNav current="forum" />;
  }

  // As imagens do jogo ficam abertas para todos; o resto do fórum pede conta.
  if (!user && pathname !== FORUM_PATHS.images) {
    return (
      <>
        <main>
          <SignIn onNotify={onNotify} />
        </main>
        <SiteFooter era="tech" />
      </>
    );
  }

  const handleSignOut = async () => {
    await signOut(auth);
    onNotify('Você saiu.');
  };

  const topicId = readTopicId(pathname);
  let content: ReactNode;

  if (user && topicId) {
    content = <Thread key={topicId} topicId={topicId} user={user} onNotify={onNotify} />;
  } else if (user && pathname === FORUM_PATHS.newTopic) {
    content = <NewTopic user={user} onNotify={onNotify} />;
  } else if (user && pathname === FORUM_PATHS.newImage) {
    content = <NewImage user={user} onNotify={onNotify} />;
  } else {
    const isImages = pathname === FORUM_PATHS.images;
    content = (
      <>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
          <PageTitle>Fórum</PageTitle>
          {user ? (
            <div className="flex min-w-0 flex-wrap items-center gap-x-7 gap-y-2">
              <span className="min-w-0 break-words text-muted">{getDisplayName(user)}</span>
              <button type="button" onClick={handleSignOut} className="text-link">
                Sair
              </button>
            </div>
          ) : (
            <Link to={FORUM_PATHS.topics} className="text-link">
              Entrar
            </Link>
          )}
        </div>

        <nav aria-label="Áreas do fórum" className="mt-11 flex gap-9">
          {AREAS.map((area) => {
            const isCurrent = (area.path === FORUM_PATHS.images) === isImages;
            return (
              <Link
                key={area.path}
                to={area.path}
                aria-current={isCurrent ? 'page' : undefined}
                className={`title flex min-h-[52px] items-center border-b-2 text-[30px] leading-none transition-colors ${
                  isCurrent
                    ? 'border-accent text-ink'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                {area.label}
              </Link>
            );
          })}
        </nav>

        {isImages ? <ImageGallery user={user} onNotify={onNotify} /> : <TopicList />}
      </>
    );
  }

  return (
    <>
      <div className="flex-1 bg-[linear-gradient(var(--era-scene),var(--era-ground)_420px)]">
        <EraNav current="forum" />
        <main className="page-x pt-10 pb-[120px]">{content}</main>
      </div>
      <SiteFooter era="tech" />
    </>
  );
}

export default CommunityHub;
