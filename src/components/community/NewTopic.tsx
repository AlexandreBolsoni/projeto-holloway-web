import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { FORUM_CATEGORIES, FORUM_ERA_TAGS, type ForumCategoryId } from '../../data/mockData';
import { createTopic } from '../../lib/community';
import { navigate } from '../../lib/router';
import { BackLink, FieldLabel, ImagePicker, UnderlineOptions, type Notify } from './parts';
import { FORUM_PATHS } from './paths';

const CATEGORY_OPTIONS = FORUM_CATEGORIES.map(({ id, label }) => ({ value: id, label }));

export function NewTopic({ user, onNotify }: { user: User; onNotify: Notify }) {
  const [category, setCategory] = useState<ForumCategoryId>('bugs');
  const [eraTag, setEraTag] = useState(FORUM_ERA_TAGS[0].value);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [githubHandle, setGithubHandle] = useState('');
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const topicHint = FORUM_CATEGORIES.find((option) => option.id === category)?.topicHint;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (title.trim().length < 3 || content.trim().length < 5) {
      onNotify('Escreva um título e uma descrição.');
      return;
    }
    setIsBusy(true);
    try {
      const id = await createTopic(user, {
        title,
        content,
        category,
        eraTag,
        imageSrc,
        githubHandle,
      });
      onNotify('Tópico publicado.');
      navigate(FORUM_PATHS.topic(id), { replace: true });
    } catch {
      onNotify('Não deu para publicar agora. Seu texto continua aqui, tente de novo.');
      setIsBusy(false);
    }
  };

  return (
    <div className="max-w-[820px]">
      <BackLink to={FORUM_PATHS.topics}>Fórum</BackLink>
      <h1 className="title mt-5 text-[clamp(42px,5vw,72px)] leading-[0.98]">Novo tópico</h1>

      <form onSubmit={handleSubmit} className="mt-11 flex flex-col gap-8">
        <div>
          <p aria-hidden="true" className="text-[15px] text-muted">
            Assunto
          </p>
          <UnderlineOptions
            label="Assunto"
            options={CATEGORY_OPTIONS}
            value={category}
            onChange={setCategory}
          />
        </div>

        <div>
          <FieldLabel htmlFor="topico-titulo">Título</FieldLabel>
          <input
            id="topico-titulo"
            type="text"
            required
            minLength={3}
            maxLength={160}
            placeholder="Resuma em uma frase"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="field"
          />
        </div>

        <div>
          <FieldLabel htmlFor="topico-texto">Descrição</FieldLabel>
          <textarea
            id="topico-texto"
            required
            minLength={5}
            maxLength={5000}
            rows={6}
            placeholder={topicHint}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            className="field-area"
          />
        </div>

        {category === 'ideias' && (
          <div>
            <FieldLabel htmlFor="topico-github">
              Seu usuário do GitHub, se quiser colaborar
            </FieldLabel>
            <input
              id="topico-github"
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

        <div>
          <p aria-hidden="true" className="text-[15px] text-muted">
            Época do jogo
          </p>
          <UnderlineOptions
            label="Época do jogo"
            options={FORUM_ERA_TAGS}
            value={eraTag}
            onChange={setEraTag}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <ImagePicker value={imageSrc} onChange={setImageSrc} onNotify={onNotify} />
          <button type="submit" disabled={isBusy} className="button">
            {isBusy ? 'Publicando' : 'Publicar tópico'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default NewTopic;
