import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { ERA_ORDER, ERAS, type EraId } from '../../data/mockData';
import { createLibraryImage } from '../../lib/community';
import { navigate } from '../../lib/router';
import { BackLink, FieldLabel, ImagePicker, UnderlineOptions, type Notify } from './parts';
import { FORUM_PATHS } from './paths';

const ERA_OPTIONS = ERA_ORDER.map((id) => ({ value: id, label: ERAS[id].name }));

export function NewImage({ user, onNotify }: { user: User; onNotify: Notify }) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [nationPlayed, setNationPlayed] = useState('');
  const [inGameDate, setInGameDate] = useState('');
  const [era, setEra] = useState<EraId>('ww2');
  const [isFreeMode, setIsFreeMode] = useState(false);
  const [description, setDescription] = useState('');
  const [highlight, setHighlight] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!imageSrc) {
      onNotify('Escolha a imagem antes de publicar.');
      return;
    }
    if (title.trim().length < 3) {
      onNotify('Dê um título com pelo menos 3 letras.');
      return;
    }
    setIsBusy(true);
    try {
      await createLibraryImage(user, {
        title,
        nationPlayed,
        inGameDate,
        era,
        isFreeMode,
        description,
        highlight,
        imageSrc,
      });
      onNotify('Imagem publicada.');
      navigate(FORUM_PATHS.images, { replace: true });
    } catch {
      onNotify('Não deu para publicar agora. Seu texto continua aqui, tente de novo.');
      setIsBusy(false);
    }
  };

  return (
    <div className="max-w-[820px]">
      <BackLink to={FORUM_PATHS.images}>Imagens</BackLink>
      <h1 className="title mt-5 text-[clamp(42px,5vw,72px)] leading-[0.98]">Enviar imagem</h1>

      <form onSubmit={handleSubmit} className="mt-9 flex flex-col gap-8">
        <ImagePicker
          value={imageSrc}
          onChange={setImageSrc}
          onNotify={onNotify}
          label="Escolher o print"
        />

        <div>
          <FieldLabel htmlFor="imagem-titulo">Título</FieldLabel>
          <input
            id="imagem-titulo"
            type="text"
            required
            minLength={3}
            maxLength={100}
            placeholder="Resuma em uma frase"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="field"
          />
        </div>

        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="imagem-pais">País</FieldLabel>
            <input
              id="imagem-pais"
              type="text"
              required
              maxLength={40}
              placeholder="Com quem você jogou"
              value={nationPlayed}
              onChange={(event) => setNationPlayed(event.target.value)}
              className="field"
            />
          </div>
          <div>
            <FieldLabel htmlFor="imagem-data">Ano ou turno</FieldLabel>
            <input
              id="imagem-data"
              type="text"
              required
              maxLength={30}
              placeholder="Quando foi, no jogo"
              value={inGameDate}
              onChange={(event) => setInGameDate(event.target.value)}
              className="field"
            />
          </div>
        </div>

        <div>
          <p aria-hidden="true" className="text-[15px] text-muted">
            Época
          </p>
          <UnderlineOptions label="Época" options={ERA_OPTIONS} value={era} onChange={setEra} />
          <label className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-3 text-base">
            <input
              type="checkbox"
              checked={isFreeMode}
              onChange={(event) => setIsFreeMode(event.target.checked)}
              className="h-5 w-5 accent-accent"
            />
            Foi no Modo Livre
          </label>
        </div>

        <div>
          <FieldLabel htmlFor="imagem-texto">O que estava acontecendo</FieldLabel>
          <textarea
            id="imagem-texto"
            required
            rows={4}
            maxLength={400}
            placeholder="Conte a situação da partida"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="field-area"
          />
        </div>

        <div>
          <FieldLabel htmlFor="imagem-destaque">Destaque</FieldLabel>
          <input
            id="imagem-destaque"
            type="text"
            maxLength={40}
            placeholder="Opcional, como +30% de indústria"
            value={highlight}
            onChange={(event) => setHighlight(event.target.value)}
            className="field"
          />
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={isBusy} className="button">
            {isBusy ? 'Publicando' : 'Publicar imagem'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default NewImage;
