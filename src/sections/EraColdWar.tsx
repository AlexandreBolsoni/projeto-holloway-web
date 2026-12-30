import { useState } from 'react';
import jetScene from '../assets/cenas/aircraft2.webp';
import { Link } from '../components/Link';
import { Hero, PageTitle, SectionTitle, SiteFooter } from '../components/SiteKit';
import { APK_RELEASE, CHANGELOG, INSTALL_STEPS, PAGES } from '../data/mockData';
import { formatVersion, useGithubRelease } from '../lib/useGithubRelease';

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col-reverse gap-1.5">
      <dt className="text-[15px] text-muted">{label}</dt>
      <dd className="title text-[32px] leading-none">{value}</dd>
    </div>
  );
}

/** Página "Baixar". */
export function EraColdWar() {
  const release = useGithubRelease();
  const [openVersion, setOpenVersion] = useState<string | null>(CHANGELOG[0].version);

  return (
    <>
      <main>
        <Hero page="download" sceneSrc={jetScene}>
          <PageTitle>Baixar</PageTitle>
          <p className="max-w-[460px] text-xl leading-[1.55] text-pretty text-muted">
            Versão {formatVersion(release.version)} para Android. Funciona sem internet e não pede
            nenhuma permissão.
          </p>
          <dl className="flex flex-wrap gap-x-11 gap-y-5 max-md:order-last">
            <Fact value={release.sizeLabel} label="tamanho" />
            <Fact value={APK_RELEASE.minAndroid} label="ou mais novo" />
            <Fact value={release.releaseDate} label="publicada" />
          </dl>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <a href={release.downloadUrl} className="button">
              Baixar APK
            </a>
            <a
              href={release.releasePageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link"
            >
              Ver no GitHub
            </a>
          </div>
        </Hero>

        <section className="page-x pt-10 pb-24">
          <SectionTitle>Como instalar</SectionTitle>
          <ol className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-x-12 gap-y-8">
            {INSTALL_STEPS.map((step, index) => (
              <li key={step.title} className="flex items-baseline gap-[22px]">
                <span
                  aria-hidden="true"
                  className="title min-w-[30px] text-[56px] leading-[0.9] text-accent"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="title text-[28px] leading-[1.1]">{step.title}</h3>
                  <p className="mt-2 text-base text-pretty text-muted">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-10 text-base text-muted">
            Quer ver o jogo na loja oficial?{' '}
            <Link
              to={PAGES.support.path}
              className="text-accent underline underline-offset-[5px] hover:text-ink"
            >
              Ajude a pagar a publicação
            </Link>
          </p>
        </section>

        <section className="page-x pb-[104px]">
          <SectionTitle>O que mudou</SectionTitle>
          <div className="mt-8 border-b border-hairline">
            {CHANGELOG.map((entry) => {
              const isOpen = openVersion === entry.version;
              const panelId = `versao-${entry.version}`;
              return (
                <div key={entry.version} className="border-t border-hairline">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenVersion(isOpen ? null : entry.version)}
                      className="flex min-h-[72px] w-full flex-wrap items-baseline gap-x-7 gap-y-0.5 py-3.5 text-left hover:text-accent"
                    >
                      <span
                        className={`title min-w-[92px] text-[28px] leading-[1.1] ${
                          isOpen ? 'text-accent' : ''
                        }`}
                      >
                        {entry.version}
                      </span>
                      <span className="flex-[1_1_220px] text-lg">{entry.title}</span>
                      <span className="text-[15px] text-muted">{entry.date}</span>
                    </button>
                  </h3>
                  <ul
                    id={panelId}
                    hidden={!isOpen}
                    className="max-w-[760px] space-y-2.5 pb-[26px] text-base leading-[1.55] text-muted"
                  >
                    {entry.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <SiteFooter era="cold_war" />
    </>
  );
}

export default EraColdWar;
