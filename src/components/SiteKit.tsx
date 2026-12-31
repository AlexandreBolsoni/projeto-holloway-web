import type { ReactNode } from 'react';
import seal from '../assets/marca/selo.svg';
import { type EraId, type PageId } from '../data/mockData';
import { formatVersion, useGithubRelease } from '../lib/useGithubRelease';
import { EraNav } from './EraNav';
import { Link } from './Link';

/** Poeira da cena: 22 pontos em posições fixas, desenhados com box-shadow de um só elemento. */
const DUST_SHADOW = (() => {
  let seed = 7;
  return Array.from({ length: 22 }, (_, i) => {
    seed = (seed * 73 + 41) % 997;
    const x = (seed * 13) % 760;
    const y = (seed * 29) % 860;
    const [blur, spread] = i % 4 === 0 ? [4, 1] : [1, 0];
    return `${x}px ${y}px ${blur}px ${spread}px var(--era-ink)`;
  }).join(', ');
})();

export interface SceneProps {
  src: string;
  variant: 'hero' | 'band';
  /** Para o que voa: sobe e desce devagar */
  hovering?: boolean;
}

export function Scene({ src, variant, hovering = false }: SceneProps) {
  const isHero = variant === 'hero';
  return (
    <div aria-hidden="true" className={`scene ${isHero ? 'scene-hero' : 'scene-band'}`}>
      <img
        src={src}
        alt=""
        width={780}
        height={1688}
        loading={isHero ? 'eager' : 'lazy'}
        fetchPriority={isHero ? 'high' : 'auto'}
        className={`absolute left-0 h-auto w-full max-w-none ${
          isHero ? 'top-[-50%]' : 'top-[-37%]'
        } ${hovering ? 'scene-hover' : ''}`}
      />
      <div className="scene-light absolute top-[5%] left-[20%] h-[70%] w-[60%] bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--era-accent)_22%,transparent),transparent)] mix-blend-screen" />
      <div
        className="scene-dust absolute top-0 left-0 h-0.5 w-0.5 rounded-full opacity-60"
        style={{ boxShadow: DUST_SHADOW }}
      />
    </div>
  );
}

export interface HeroProps {
  page: PageId;
  sceneSrc: string;
  children: ReactNode;
}

export function Hero({ page, sceneSrc, children }: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(var(--era-scene)_68%,var(--era-ground))]">
      <div
        aria-hidden="true"
        className="absolute top-0 right-[-8%] h-[92%] w-4/5 bg-[radial-gradient(closest-side,var(--era-glow),transparent)]"
      />
      <EraNav current={page} />
      <div className="relative flex flex-wrap-reverse items-center gap-x-6 pb-[calc(var(--cut)+24px)] pl-(--gutter)">
        <div className="flex min-w-0 flex-[1_1_340px] flex-col items-start gap-6 pr-5">
          {children}
        </div>
        <Scene src={sceneSrc} variant="hero" />
      </div>
    </section>
  );
}

export interface ShelfItem {
  id: string;
  picture: ReactNode;
  title: string;
  description: string;
  to?: string;
}

/** Prateleira: itens em pé sobre uma linha na cor da era. */
export function Shelf({ items }: { items: ShelfItem[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(210px,100%),1fr))] gap-y-10">
      {items.map((item) => {
        const content = (
          <>
            <span
              aria-hidden="true"
              className="flex h-32 w-full items-end justify-center border-b-2 border-accent"
            >
              {item.picture}
            </span>
            <span className="title mt-4 text-[30px] leading-[1.05]">{item.title}</span>
            <span className="mt-1.5 text-base text-muted">{item.description}</span>
          </>
        );
        const layout = 'flex flex-col items-center text-center text-ink';
        return item.to ? (
          <Link
            key={item.id}
            to={item.to}
            className={`${layout} transition-colors hover:text-accent`}
          >
            {content}
          </Link>
        ) : (
          <div key={item.id} className={layout}>
            {content}
          </div>
        );
      })}
    </div>
  );
}

export function PageTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="title pb-1.5 text-[clamp(64px,9.6vw,138px)] leading-[0.94] text-ink">
      {children}
    </h1>
  );
}

export function SectionTitle({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="title text-[clamp(40px,4.6vw,64px)] leading-none text-ink">
      {children}
    </h2>
  );
}

/** Rodapé. A era é própria porque a última faixa pode ser de outra cor que a página. */
export function SiteFooter({ era }: { era: EraId }) {
  const release = useGithubRelease();
  return (
    <footer
      data-era={era}
      className="page-x flex flex-wrap items-center justify-between gap-x-8 gap-y-3 bg-ground pt-7 pb-9 text-sm text-muted"
    >
      <span className="flex items-center gap-3.5">
        <img src={seal} alt="" width={44} height={44} loading="lazy" className="flex-none" />
        Projeto Holloway, estratégia geopolítica independente feita no Brasil
      </span>
      <span>Versão {formatVersion(release.version)}</span>
    </footer>
  );
}
