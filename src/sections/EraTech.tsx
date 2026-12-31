import { useEffect, useRef, useState } from 'react';
import shipScene from '../assets/cenas/ship3.webp';
import { Hero, PageTitle, SectionTitle, SiteFooter } from '../components/SiteKit';
import { SUPPORT_DATA } from '../data/mockData';
import { useSupportFeed, type SupportFeed, type SupportGoal } from '../lib/useSupportFeed';

const BRL = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  trailingZeroDisplay: 'stripIfInteger',
});

function percentOf(value: number, total: number): number {
  return Math.min(100, Math.round((value / total) * 100));
}

function formatDate(iso: string, options: Intl.DateTimeFormatOptions): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('pt-BR', options).replace(/\./g, '').replace(/ de /g, ' ');
}

/** A próxima meta ainda não alcançada; com todas alcançadas, a última. */
function findNextGoal(feed: SupportFeed): SupportGoal | undefined {
  const raised = feed.monthlyBrl ?? 0;
  return feed.goals.find((goal) => goal.monthlyBrl > raised) ?? feed.goals.at(-1);
}

/** Valor do mês e quanto falta para a próxima meta. */
function MonthlyTotal({ raised, goal }: { raised: number; goal: SupportGoal | undefined }) {
  return (
    <>
      <h1 className="title">
        <span className="block pb-1.5 text-[clamp(64px,9.6vw,138px)] leading-[0.94] text-accent">
          {BRL.format(raised)}
        </span>{' '}
        <span className="mt-6 block max-w-[480px] text-[clamp(30px,3vw,42px)] leading-[1.08] text-balance">
          {goal ? `por mês, de ${BRL.format(goal.monthlyBrl)} para a próxima meta` : 'por mês'}
        </span>
      </h1>
      {goal && (
        <div className="w-full max-w-[480px]">
          <div aria-hidden="true" className="h-1.5 bg-ink/20">
            <div
              className="h-full bg-accent"
              style={{ width: `${percentOf(raised, goal.monthlyBrl)}%` }}
            />
          </div>
          <p className="mt-3.5 text-[15px] text-muted">{goal.title}</p>
        </div>
      )}
    </>
  );
}

function Goal({ goal, raised }: { goal: SupportGoal; raised: number | null }) {
  const isReached = raised !== null && raised >= goal.monthlyBrl;
  return (
    <div className="flex flex-col gap-4 border-t border-hairline pt-7 pb-[34px]">
      <div className="flex items-baseline justify-between gap-6">
        <h3 className="title text-[30px] leading-[1.05] text-balance">{goal.title}</h3>
        <span
          className={`title text-[26px] whitespace-nowrap ${isReached ? 'text-accent' : ''}`}
        >
          {BRL.format(goal.monthlyBrl)} por mês
        </span>
      </div>
      {raised !== null && (
        <div aria-hidden="true" className="h-[5px] bg-ink/15">
          <div
            className="h-full bg-accent"
            style={{ width: `${percentOf(raised, goal.monthlyBrl)}%` }}
          />
        </div>
      )}
      <p className="max-w-[560px] text-base leading-[1.55] text-pretty text-muted">
        {goal.description}
      </p>
    </div>
  );
}

function Supporters({ feed }: { feed: SupportFeed }) {
  const { supporters, supporterCount } = feed;
  const hiddenCount = Math.max(0, (supporterCount ?? 0) - supporters.length);
  return (
    <section className="page-x pb-[104px]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
        <SectionTitle>Quem apoia</SectionTitle>
        <p className="text-[15px] text-muted">
          Lido do APOIA.se em{' '}
          {formatDate(feed.checkedAt, {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>

      {supporters.length > 0 && (
        <ul className="mt-9 grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-x-12 border-t border-hairline">
          {supporters.map((person, index) => (
            <li
              key={`${person.name}-${person.since}-${index}`}
              className="flex items-baseline justify-between gap-4 border-b border-hairline py-4"
            >
              <span className="title min-w-0 text-2xl leading-[1.15] break-words">
                {person.name}
              </span>
              {person.since && (
                <span className="flex-none text-[15px] text-muted">
                  desde{' '}
                  {formatDate(`${person.since}T12:00:00`, { month: 'short', year: 'numeric' })}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      {hiddenCount > 0 && (
        <p className="mt-6 text-[17px] text-muted">
          {supporters.length > 0 ? 'E mais ' : ''}
          {hiddenCount === 1
            ? '1 pessoa que preferiu não mostrar o nome.'
            : `${hiddenCount} pessoas que preferiram não mostrar o nome.`}
        </p>
      )}
      {supporters.length === 0 && hiddenCount === 0 && (
        <p className="mt-6 text-[17px] text-muted">
          {supporterCount === null
            ? 'Nenhum nome público por enquanto.'
            : 'Ninguém apoiou ainda. O primeiro nome vai aparecer aqui.'}
        </p>
      )}
    </section>
  );
}

export interface EraTechProps {
  onNotify: (message: string) => void;
}

/** Página "Apoiar". Os números vêm do APOIA.se; sem eles, a página não mostra valor nenhum. */
export function EraTech({ onNotify }: EraTechProps) {
  const { apoiaseUrl } = SUPPORT_DATA;
  const { status, feed } = useSupportFeed();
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
          {feed && feed.monthlyBrl !== null ? (
            <MonthlyTotal raised={feed.monthlyBrl} goal={findNextGoal(feed)} />
          ) : (
            <>
              <PageTitle>Apoiar</PageTitle>
              <p className="max-w-[460px] text-xl leading-[1.55] text-pretty text-muted">
                {SUPPORT_DATA.destinationText}
              </p>
            </>
          )}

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

        {status === 'error' && (
          <p className="page-x pt-10 pb-[104px] text-[17px] text-muted">
            Não deu para carregar os números agora. Eles estão sempre na página do APOIA.se.
          </p>
        )}

        {feed && (
          <>
            <section className="page-x flex flex-wrap gap-x-[72px] gap-y-8 pt-10 pb-[104px]">
              <div className="flex flex-[1_1_280px] flex-col gap-[18px]">
                <SectionTitle>{SUPPORT_DATA.destinationTitle}</SectionTitle>
                <p className="max-w-[400px] text-[17px] leading-[1.55] text-pretty text-muted">
                  {SUPPORT_DATA.destinationText}
                </p>
              </div>
              <div className="flex-[2_1_320px] border-b border-hairline">
                {feed.goals.map((goal) => (
                  <Goal key={goal.title} goal={goal} raised={feed.monthlyBrl} />
                ))}
              </div>
            </section>
            <Supporters feed={feed} />
          </>
        )}
      </main>

      <SiteFooter era="tech" />
    </>
  );
}

export default EraTech;
