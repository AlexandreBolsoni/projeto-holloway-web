import { useEffect, useState } from 'react';

/** Gravado a cada meia hora pelo robô em .github/workflows/apoio.yml */
const SUPPORT_FEED_URL =
  'https://raw.githubusercontent.com/AlexandreBolsoni/projeto-holloway-web/dados/apoio.json';

export interface SupportGoal {
  title: string;
  description: string;
  monthlyBrl: number;
}

export interface PublicSupporter {
  name: string;
  /** AAAA-MM-DD */
  since: string | null;
}

export interface SupportFeed {
  checkedAt: string;
  /** null: a campanha esconde o valor no APOIA.se */
  monthlyBrl: number | null;
  /** null: a campanha esconde a quantidade no APOIA.se */
  supporterCount: number | null;
  goals: SupportGoal[];
  supporters: PublicSupporter[];
}

export type SupportFeedState =
  | { status: 'loading' | 'error'; feed: null }
  | { status: 'ready'; feed: SupportFeed };

function isAmount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isFeed(value: unknown): value is SupportFeed {
  if (typeof value !== 'object' || value === null) return false;
  const feed = value as Partial<SupportFeed>;
  return (
    typeof feed.checkedAt === 'string' &&
    (feed.monthlyBrl === null || isAmount(feed.monthlyBrl)) &&
    (feed.supporterCount === null || isAmount(feed.supporterCount)) &&
    Array.isArray(feed.goals) &&
    feed.goals.every((goal) => typeof goal?.title === 'string' && isAmount(goal.monthlyBrl)) &&
    Array.isArray(feed.supporters) &&
    feed.supporters.every((person) => typeof person?.name === 'string')
  );
}

export function useSupportFeed(): SupportFeedState {
  const [state, setState] = useState<SupportFeedState>({ status: 'loading', feed: null });

  useEffect(() => {
    let isActive = true;
    fetch(SUPPORT_FEED_URL)
      .then((response) => {
        if (!response.ok) throw new Error(`Resposta ${response.status}`);
        return response.json() as Promise<unknown>;
      })
      .then((data) => {
        if (!isFeed(data)) throw new Error('Formato inesperado');
        if (isActive) setState({ status: 'ready', feed: data });
      })
      .catch(() => {
        if (isActive) setState({ status: 'error', feed: null });
      });
    return () => {
      isActive = false;
    };
  }, []);

  return state;
}
