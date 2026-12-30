import { useEffect, useRef, useState } from 'react';
import shipScene from '../assets/cenas/ship3.webp';
import { Hero, SectionTitle, SiteFooter } from '../components/SiteKit';
import { SUPPORT_DATA, type FundingGoal } from '../data/mockData';

function percentOf(value: number, total: number): number {
  return Math.min(100, Math.round((value / total) * 100));
}

function Goal({ goal }: { goal: FundingGoal }) {
  const isReached = goal.currentUsd >= goal.targetUsd;
  return (
    <div className="flex flex-col gap-4 border-t border-hairline pt-7 pb-[34px]">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="title text-[34px] leading-[1.05]">{goal.storeName}</h3>
        <span
          className={`title text-[26px] whitespace-nowrap ${isReached ? 'text-accent' : ''}`}
        >
          US$ {goal.currentUsd} de {goal.targetUsd}
        </span>
      </div>
      <div aria-hidden="true" className="h-[5px] bg-ink/15">
        <div
          className="h-full bg-accent"
          style={{ width: `${percentOf(goal.currentUsd, goal.targetUsd)}%` }}
        />
      </div>
      <p className="max-w-[520px] text-base leading-[1.55] text-pretty text-muted">
        {goal.description}
      </p>
    </div>
  );
}

export interface EraTechProps {
  onNotify: (message: string) => void;
}

/** Página "Apoiar". */
export function EraTech({ onNotify }: EraTechProps) {
  const { totalRaisedUsd, totalTargetUsd, goals, apoiaseUrl } = SUPPORT_DATA;
  const playGoal = goals[0];
  const playMarkPct = percentOf(playGoal.targetUsd, totalTargetUsd);
  const [linkCopied, setLinkCopied] = useState(false);
  const resetTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(resetTimerRef.current), []);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(apoiaseUrl);
    } catch {
      onNotify(`Não deu para copiar. O endereço é ${apoiaseUrl.replace('https://', '')}`);
      return;
    }
    setLinkCopied(true);
    window.clearTimeout(resetTimerRef.current);
    resetTimerRef.current = window.setTimeout(() => setLinkCopied(false), 3000);
  };

  return (
    <>
      <main>
        <Hero page="support" sceneSrc={shipScene}>
          <h1 className="title">
            <span className="block pb-1.5 text-[clamp(64px,9.6vw,138px)] leading-[0.94] text-accent">
              US$ {totalRaisedUsd}
            </span>{' '}
            <span className="mt-6 block max-w-[480px] text-[clamp(30px,3vw,42px)] leading-[1.08]">
              de US$ {totalTargetUsd} para o jogo chegar às lojas
            </span>
          </h1>

          <div className="w-full max-w-[480px]">
            <div aria-hidden="true" className="relative h-1.5 bg-ink/20">
              <div
                className="h-full bg-accent"
                style={{ width: `${percentOf(totalRaisedUsd, totalTargetUsd)}%` }}
              />
              <span
                className="absolute -top-1.5 h-[18px] w-0.5 bg-ink"
                style={{ left: `${playMarkPct}%` }}
              />
            </div>
            <div className="relative mt-3.5 h-5 text-sm text-muted">
              <span
                className="absolute -translate-x-1/2 whitespace-nowrap"
                style={{ left: `${playMarkPct}%` }}
              >
                {playGoal.storeName}, US$ {playGoal.targetUsd}
              </span>
              <span className="absolute right-0">Total, US$ {totalTargetUsd}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <a href={apoiaseUrl} target="_blank" rel="noopener noreferrer" className="button">
              Apoiar no APOIA.se
            </a>
            <button type="button" onClick={handleCopyLink} className="text-link">
              <span aria-live="polite">{linkCopied ? 'Link copiado' : 'Copiar o link'}</span>
            </button>
          </div>
          <p className="text-[15px] text-muted">{SUPPORT_DATA.paymentMethods}</p>
        </Hero>

        <section className="page-x flex flex-wrap gap-x-[72px] gap-y-8 pt-10 pb-[104px]">
          <div className="flex flex-[1_1_280px] flex-col gap-[18px]">
            <SectionTitle>{SUPPORT_DATA.destinationTitle}</SectionTitle>
            <p className="max-w-[400px] text-[17px] leading-[1.55] text-pretty text-muted">
              {SUPPORT_DATA.destinationText}
            </p>
          </div>
          <div className="flex-[2_1_320px] border-b border-hairline">
            {goals.map((goal) => (
              <Goal key={goal.id} goal={goal} />
            ))}
          </div>
        </section>
      </main>

      <SiteFooter era="tech" />
    </>
  );
}

export default EraTech;
