import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { Trash2 } from 'lucide-react';
import { FORUM_CATEGORIES, FORUM_ERA_TAGS } from '../../data/mockData';
import {
  createReply,
  deleteReply,
  deleteTopic,
  getCategoryLabel,
  toggleLike,
  useReplies,
  useTopic,
  type ForumReply,
  type ForumTopic,
} from '../../lib/community';
import { navigate } from '../../lib/router';
import { Lightbox } from '../Lightbox';
import {
  BackLink,
  FieldLabel,
  GithubLink,
  ImagePicker,
  LikeButton,
  type Notify,
} from './parts';
import { FORUM_PATHS } from './paths';

function AttachedImage({ src, alt, onOpen }: { src: string; alt: string; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} aria-label={`Ampliar: ${alt}`} className="mt-5 block">
      <img src={src} alt={alt} className="max-h-72 w-auto max-w-full rounded-md" />
    </button>
  );
}

interface ReplyFormProps {
  user: User;
  topic: ForumTopic;
  onNotify: Notify;
}

function ReplyForm({ user, topic, onNotify }: ReplyFormProps) {
  const [content, setContent] = useState('');
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [githubHandle, setGithubHandle] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const replyHint = FORUM_CATEGORIES.find((option) => option.id === topic.category)?.replyHint;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (content.trim().length < 2) return;
    setIsBusy(true);
    try {
      await createReply(user, topic, { content, imageSrc, githubHandle });
      setContent('');
      setImageSrc(null);
      setGithubHandle('');
      onNotify('Resposta publicada.');
    } catch {
      onNotify('Não deu para publicar agora. Seu texto continua aqui, tente de novo.');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-9 flex flex-col gap-[18px]">
      <div>
        <FieldLabel htmlFor="resposta-texto">Sua resposta</FieldLabel>
        <textarea
          id="resposta-texto"
          required
          minLength={2}
          maxLength={3000}
          rows={4}
          placeholder={replyHint}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          className="field-area"
        />
      </div>
      {topic.category === 'ideias' && (
        <div>
          <FieldLabel htmlFor="resposta-github">
            Seu usuário do GitHub, se quiser colaborar
          </FieldLabel>
          <input
            id="resposta-github"
            type="text"
            maxLength={40}
            autoCapitalize="none"
            placeholder="Opcional"
            value={githubHandle}
            onChange={(event) => setGithubHandle(event.target.value)}
            className="field"
          />
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <ImagePicker value={imageSrc} onChange={setImageSrc} onNotify={onNotify} />
        <button type="submit" disabled={isBusy} className="button">
          {isBusy ? 'Publicando' : 'Publicar resposta'}
        </button>
      </div>
    </form>
  );
}

export interface ThreadProps {
  topicId: string;
  user: User;
  onNotify: Notify;
}

/** Um tópico com as respostas. Use com key={topicId}. */
export function Thread({ topicId, user, onNotify }: ThreadProps) {
  const { topic, status } = useTopic(topicId);
  const { replies, status: repliesStatus } = useReplies(topicId);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  if (!topic) {
    return (
      <div className="max-w-[820px]">
        <BackLink to={FORUM_PATHS.topics}>Fórum</BackLink>
        {status !== 'loading' && (
          <p className="mt-6 text-lg text-muted">
            {status === 'error'
              ? 'Não deu para abrir este tópico agora. Tente de novo em instantes.'
              : 'Este tópico não existe mais.'}
          </p>
        )}
      </div>
    );
  }

  const handleDeleteTopic = async () => {
    try {
      await deleteTopic(topic.id);
      onNotify('Tópico excluído.');
      navigate(FORUM_PATHS.topics, { replace: true });
    } catch {
      onNotify('Não deu para excluir este tópico agora.');
    }
  };

  const handleDeleteReply = async (reply: ForumReply) => {
    try {
      await deleteReply(topic.id, reply.id);
      onNotify('Resposta excluída.');
    } catch {
      onNotify('Não deu para excluir esta resposta agora.');
    }
  };

  const handleLike = async () => {
    try {
      await toggleLike('forum_topics', topic, user.uid);
    } catch {
      onNotify('Não deu para curtir agora.');
    }
  };

  const eraLabel = FORUM_ERA_TAGS.find((tag) => tag.value === topic.eraTag)?.label;
  const byline = topic.isPinned
    ? `Fixado pelo ${topic.authorName}`
    : [
        getCategoryLabel(topic.category),
        topic.eraTag !== 'Geral' ? eraLabel : undefined,
        `por ${topic.authorName}`,
        topic.createdAtLabel,
      ]
        .filter(Boolean)
        .join(', ');

  return (
    <div className="max-w-[820px]">
      <BackLink to={FORUM_PATHS.topics}>Fórum</BackLink>

      <article>
        <h1 className="title mt-5 text-[clamp(42px,5vw,72px)] leading-[0.98] text-balance break-words">
          {topic.title}
        </h1>
        <p className="mt-[18px] text-[15px] text-accent">{byline}</p>
        <p className="mt-[22px] text-lg leading-[1.6] text-pretty break-words whitespace-pre-line text-muted">
          {topic.content}
        </p>
        {topic.imageSrc && (
          <AttachedImage
            src={topic.imageSrc}
            alt="Imagem do tópico"
            onOpen={() => setZoomedImage(topic.imageSrc ?? null)}
          />
        )}
        {!topic.isPinned && (
          <div className="mt-5 flex flex-wrap items-center gap-x-7">
            <LikeButton
              count={topic.likesCount}
              isLiked={topic.likedBy.includes(user.uid)}
              onToggle={handleLike}
            />
            {topic.githubHandle && <GithubLink handle={topic.githubHandle} />}
            {topic.authorId === user.uid && (
              <button type="button" onClick={handleDeleteTopic} className="text-link">
                Excluir tópico
              </button>
            )}
          </div>
        )}
      </article>

      <section aria-labelledby="respostas-titulo">
        <h2
          id="respostas-titulo"
          className="title mt-[60px] border-b border-hairline pb-3.5 text-[32px] leading-none"
        >
          Respostas
        </h2>
        {replies.length === 0 && repliesStatus !== 'loading' && (
          <p className="border-b border-hairline py-7 text-[17px] text-muted">
            {repliesStatus === 'error'
              ? 'Não deu para carregar as respostas agora.'
              : FORUM_CATEGORIES.find((option) => option.id === topic.category)?.emptyReplies}
          </p>
        )}
        <ul>
          {replies.map((reply) => (
            <li key={reply.id} className="border-b border-hairline py-6">
              <div className="flex items-center justify-between gap-4 text-[15px]">
                <p className="min-w-0 break-words text-muted">
                  <span className="text-accent">{reply.authorName}</span>, {reply.createdAtLabel}
                </p>
                {reply.authorId === user.uid && (
                  <button
                    type="button"
                    onClick={() => handleDeleteReply(reply)}
                    aria-label="Excluir minha resposta"
                    className="-my-2 flex h-11 w-11 flex-none items-center justify-center text-muted hover:text-ink"
                  >
                    <Trash2 aria-hidden="true" strokeWidth={1.7} className="h-5 w-5" />
                  </button>
                )}
              </div>
              <p className="mt-2 text-[17px] leading-[1.6] break-words whitespace-pre-line">
                {reply.content}
              </p>
              {reply.imageSrc && (
                <AttachedImage
                  src={reply.imageSrc}
                  alt={`Imagem enviada por ${reply.authorName}`}
                  onOpen={() => setZoomedImage(reply.imageSrc ?? null)}
                />
              )}
              {reply.githubHandle && <GithubLink handle={reply.githubHandle} />}
            </li>
          ))}
        </ul>
      </section>

      <ReplyForm user={user} topic={topic} onNotify={onNotify} />

      {zoomedImage && (
        <Lightbox src={zoomedImage} alt="Imagem anexada" onClose={() => setZoomedImage(null)} />
      )}
    </div>
  );
}

export default Thread;
