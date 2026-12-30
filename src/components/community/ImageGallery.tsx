import { useState } from 'react';
import type { User } from 'firebase/auth';
import { COMMUNITY_FILTERS, ERAS, type CommunityFilterId } from '../../data/mockData';
import {
  OFFICIAL_LIBRARY_IMAGES,
  deleteLibraryImage,
  toggleLike,
  useLibrary,
  type LibraryImage,
} from '../../lib/community';
import { Lightbox } from '../Lightbox';
import { Link } from '../Link';
import { LikeButton, UnderlineOptions, type Notify } from './parts';
import { FORUM_PATHS } from './paths';

const FILTERS = COMMUNITY_FILTERS.map(({ id, label }) => ({ value: id, label }));

function matchesFilter(image: LibraryImage, filter: CommunityFilterId): boolean {
  if (filter === 'all') return true;
  if (filter === 'free_mode') return image.isFreeMode;
  return image.era === filter;
}

export interface ImageGalleryProps {
  /** null: quem não entrou vê só as imagens do jogo */
  user: User | null;
  onNotify: Notify;
}

/** Prints dos jogadores, seguidos das imagens do próprio jogo. */
export function ImageGallery({ user, onNotify }: ImageGalleryProps) {
  const { images: playerImages, status } = useLibrary(user !== null);
  const images = [...playerImages, ...OFFICIAL_LIBRARY_IMAGES];
  const [filter, setFilter] = useState<CommunityFilterId>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const visible = images.filter((image) => matchesFilter(image, filter));
  const expanded = images.find((image) => image.id === expandedId);

  const handleLike = async (image: LibraryImage) => {
    if (!user) return;
    try {
      await toggleLike('community_library', image, user.uid);
    } catch {
      onNotify('Não deu para curtir agora.');
    }
  };

  const handleDelete = async (image: LibraryImage) => {
    try {
      await deleteLibraryImage(image.id);
      setExpandedId(null);
      onNotify('Imagem excluída.');
    } catch {
      onNotify('Não deu para excluir esta imagem agora.');
    }
  };

  return (
    <>
      <div className="mt-9 flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
        <UnderlineOptions label="Época" options={FILTERS} value={filter} onChange={setFilter} />
        <Link to={FORUM_PATHS.newImage} className="button">
          Enviar imagem
        </Link>
      </div>

      {!user && (
        <p className="mt-6 text-base text-muted">
          <Link
            to={FORUM_PATHS.topics}
            className="text-accent underline underline-offset-[5px] hover:text-ink"
          >
            Entre na sua conta
          </Link>{' '}
          para ver também os prints de quem joga.
        </p>
      )}
      {status === 'error' && (
        <p className="mt-6 text-base text-muted">
          Não deu para carregar os prints dos jogadores agora. Tente de novo em instantes.
        </p>
      )}

      <ul className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(min(150px,100%),1fr))] gap-x-5 gap-y-8 sm:grid-cols-[repeat(auto-fill,minmax(220px,1fr))]">
        {visible.map((image) => (
          <li key={image.id} className="min-w-0">
            <button
              type="button"
              onClick={() => setExpandedId(image.id)}
              aria-label={`Ampliar: ${image.title}`}
              className="block w-full"
            >
              <img
                src={image.imageSrc}
                alt={image.title}
                loading="lazy"
                className="aspect-[9/16] w-full rounded object-cover"
              />
            </button>
            <h2 className="title mt-3 text-[22px] leading-[1.1] break-words">{image.title}</h2>
            <div className="mt-1 flex items-center justify-between gap-3 text-sm text-muted">
              <span className="min-w-0 truncate">{image.authorName}</span>
              {user && !image.isOfficial && (
                <LikeButton
                  count={image.likesCount}
                  isLiked={image.likedBy.includes(user.uid)}
                  onToggle={() => handleLike(image)}
                />
              )}
            </div>
          </li>
        ))}
      </ul>

      {expanded && (
        <Lightbox
          src={expanded.imageSrc}
          alt={expanded.title}
          onClose={() => setExpandedId(null)}
        >
          <div className="w-full max-w-[520px] pb-4 break-words">
            <h3 className="title text-[30px] leading-[1.1]">{expanded.title}</h3>
            <p className="mt-2 text-[15px] text-accent">
              {[
                expanded.nationPlayed,
                expanded.inGameDate,
                expanded.isFreeMode ? 'Modo Livre' : expanded.era && ERAS[expanded.era].name,
              ]
                .filter(Boolean)
                .join(', ')}
            </p>
            {expanded.description && (
              <p className="mt-3 text-base leading-[1.55] text-muted">{expanded.description}</p>
            )}
            {expanded.highlight && <p className="mt-3 text-base">{expanded.highlight}</p>}
            <p className="mt-3 text-[15px] text-muted">
              {expanded.isOfficial
                ? 'Imagem do jogo'
                : `Enviada por ${expanded.authorName}, ${expanded.createdAtLabel}`}
            </p>
            {user && expanded.authorId === user.uid && (
              <button
                type="button"
                onClick={() => handleDelete(expanded)}
                className="text-link mt-2"
              >
                Excluir imagem
              </button>
            )}
          </div>
        </Lightbox>
      )}
    </>
  );
}

export default ImageGallery;
