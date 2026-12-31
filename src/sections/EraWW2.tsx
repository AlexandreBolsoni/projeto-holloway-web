import { Download, Heart, MessageSquare } from 'lucide-react';
import heliScene from '../assets/cenas/heli2.webp';
import tankScene from '../assets/cenas/tank1.webp';
import gameLogo from '../assets/marca/logo.webp';
import jetMini from '../assets/minis/aircraft2.webp';
import shipMini from '../assets/minis/ship3.webp';
import tankMini from '../assets/minis/tank1.webp';
import { Link } from '../components/Link';
import { ScreenshotStrip } from '../components/ScreenshotStrip';
import {
  Hero,
  Scene,
  SectionTitle,
  Shelf,
  SiteFooter,
} from '../components/SiteKit';
import { ERA_ORDER, ERAS, GAME_PAGE, PAGES, type EraId } from '../data/mockData';
import { formatVersion, useGithubRelease } from '../lib/useGithubRelease';

const ERA_MINIS: Record<EraId, string> = {
  ww2: tankMini,
  cold_war: jetMini,
  tech: shipMini,
};

const MODE_TITLE = 'title text-[clamp(52px,6.6vw,96px)] leading-none';
const NEXT_ICON = 'mb-6 h-[60px] w-[60px]';

/** Página "O jogo". */
export function EraWW2() {
  const release = useGithubRelease();
  const { storyMode, freeMode, developerLetter } = GAME_PAGE;

  return (
    <>
      <main>
        <Hero page="game" sceneSrc={tankScene}>
          <h1 className="w-full max-w-[600px]">
            <img
              src={gameLogo}
              alt={GAME_PAGE.title}
              width={1194}
              height={316}
              fetchPriority="high"
              className="h-auto w-full"
            />
          </h1>
          <p className="max-w-[500px] text-xl leading-[1.55] text-pretty text-muted">
            {GAME_PAGE.intro}
          </p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link to={PAGES.download.path} className="button">
              <span>{GAME_PAGE.downloadLabel}</span>
              <span>{release.sizeLabel}</span>
            </Link>
            <a href="#telas" className="text-link">
              {GAME_PAGE.screenshotsLinkLabel}
            </a>
          </div>
          <p className="text-[15px] text-muted">{GAME_PAGE.reassurance}</p>
        </Hero>

        <section className="page-x flex flex-col gap-14 pt-[72px] pb-[104px]">
          <div className="flex flex-col gap-3.5">
            <h2 className={MODE_TITLE}>{storyMode.title}</h2>
            <p className="text-xl leading-[1.55] text-muted">{storyMode.description}</p>
          </div>
          <Shelf
            items={ERA_ORDER.map((id) => ({
              id,
              picture: (
                <img
                  src={ERA_MINIS[id]}
                  alt=""
                  loading="lazy"
                  className="-mb-1 h-[126px] w-[210px] object-contain object-bottom"
                />
              ),
              title: ERAS[id].name,
              description: ERAS[id].period,
            }))}
          />
        </section>

        <section id="telas" aria-labelledby="telas-titulo" className="scroll-mt-8 pb-[104px]">
          <div className="page-x flex items-end justify-between gap-5">
            <SectionTitle id="telas-titulo">{GAME_PAGE.screenshotsTitle}</SectionTitle>
            <span className="text-right text-[15px] text-muted">
              {GAME_PAGE.screenshotsHint}
            </span>
          </div>
          <ScreenshotStrip shots={GAME_PAGE.screenshots} label={GAME_PAGE.screenshotsTitle} />
        </section>

        <section data-era="cold_war" className="band-both relative bg-scene text-ink">
          <div
            aria-hidden="true"
            className="absolute top-0 left-[-6%] h-full w-[70%] bg-[radial-gradient(closest-side,var(--era-glow),transparent)]"
          />
          <div className="relative flex flex-wrap items-center gap-x-6 pt-(--cut) pb-[calc(var(--cut)+32px)]">
            <Scene src={heliScene} variant="band" hovering />
            <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-[18px] pr-(--gutter) pl-5">
              <h2 className={MODE_TITLE}>{freeMode.title}</h2>
              <p className="text-xl leading-[1.55] text-muted">{freeMode.lead}</p>
              <p className="max-w-[460px] text-[17px] leading-[1.55] text-pretty text-muted">
                {freeMode.description}
              </p>
            </div>
          </div>
        </section>

        <section className="page-x pt-[88px] pb-[104px]">
          <SectionTitle>{GAME_PAGE.howToPlayTitle}</SectionTitle>
          <div className="mt-9 border-b border-hairline">
            {GAME_PAGE.howToPlay.map((item) => (
              <div
                key={item.title}
                className="flex flex-wrap gap-x-12 gap-y-2 border-t border-hairline py-[26px]"
              >
                <h3 className="title flex-[1_1_260px] text-[30px] leading-[1.1]">{item.title}</h3>
                <div className="flex-[2_1_300px]">
                  <p className="max-w-[640px] text-[17px] leading-[1.55] text-pretty text-muted">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="page-x flex flex-wrap gap-x-12 gap-y-7 pb-[calc(var(--cut)+88px)]">
          <h2 className="title flex-[1_1_260px] text-[clamp(38px,3.6vw,52px)] leading-none">
            {developerLetter.title}
          </h2>
          <div className="flex flex-[2_1_300px] flex-col gap-[18px]">
            {developerLetter.paragraphs.map((paragraph) => (
              <p
                key={paragraph.slice(0, 24)}
                className="max-w-[680px] text-[17px] leading-[1.55] text-pretty text-muted"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </section>

        <section
          data-era="tech"
          aria-label="Continuar"
          className="band-top page-x relative mt-[calc(0px-var(--cut))] bg-[#0c1a2b] pt-[calc(var(--cut)+40px)] pb-[72px] text-ink"
        >
          <Shelf
            items={[
              {
                id: 'download',
                picture: <Download strokeWidth={1.7} className={NEXT_ICON} />,
                title: PAGES.download.label,
                description: `Versão ${formatVersion(release.version)} para Android`,
                to: PAGES.download.path,
              },
              {
                id: 'forum',
                picture: <MessageSquare strokeWidth={1.7} className={NEXT_ICON} />,
                title: PAGES.forum.label,
                description: 'Bugs, ideias e estratégia',
                to: PAGES.forum.path,
              },
              {
                id: 'support',
                picture: <Heart strokeWidth={1.7} className={NEXT_ICON} />,
                title: PAGES.support.label,
                description: 'Ajude a chegar às lojas',
                to: PAGES.support.path,
              },
            ]}
          />
        </section>
      </main>

      <SiteFooter era="tech" />
    </>
  );
}

export default EraWW2;
