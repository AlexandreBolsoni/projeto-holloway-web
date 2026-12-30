import { PAGE_ORDER, PAGES, type PageId } from '../data/mockData';
import { Link } from './Link';

export interface EraNavProps {
  current: PageId;
}

/** Menu do topo. As cores vêm da era da página (data-era). */
export function EraNav({ current }: EraNavProps) {
  return (
    <header className="page-x relative z-10 flex flex-wrap items-center justify-between gap-x-10 gap-y-1.5 pt-6">
      <Link
        to={PAGES.game.path}
        className="title flex min-h-11 items-center text-[28px] leading-none text-ink"
      >
        Projeto Holloway
      </Link>

      <nav aria-label="Principal" className="flex gap-[clamp(20px,3vw,40px)]">
        {PAGE_ORDER.map((id) => {
          const isCurrent = id === current;
          return (
            <Link
              key={id}
              to={PAGES[id].path}
              aria-current={isCurrent ? 'page' : undefined}
              className={`flex min-h-11 items-center border-b-2 text-base transition-colors ${
                isCurrent
                  ? 'border-accent font-semibold text-accent'
                  : 'border-transparent text-ink hover:text-accent'
              }`}
            >
              {PAGES[id].label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

export default EraNav;
