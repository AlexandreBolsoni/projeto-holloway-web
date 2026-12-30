import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { FORUM_CATEGORIES, type ForumFilterId } from '../../data/mockData';
import {
  getCategoryLabel,
  PINNED_TOPICS,
  useTopics,
  type ForumTopic,
} from '../../lib/community';
import { Link } from '../Link';
import { UnderlineOptions } from './parts';
import { FORUM_PATHS } from './paths';

const FILTERS: { value: ForumFilterId; label: string }[] = [
  { value: 'all', label: 'Todos' },
  ...FORUM_CATEGORIES.map(({ id, label }) => ({ value: id, label })),
];

function describeTopic(topic: ForumTopic): string {
  const category = getCategoryLabel(topic.category);
  if (topic.isPinned) return `${category}, fixado pelo ${topic.authorName}`;
  const parts = [category, `por ${topic.authorName}`, topic.createdAtLabel];
  if (topic.repliesCount > 0) {
    parts.push(`${topic.repliesCount} ${topic.repliesCount === 1 ? 'resposta' : 'respostas'}`);
  }
  if (topic.likesCount > 0) {
    parts.push(`${topic.likesCount} ${topic.likesCount === 1 ? 'curtida' : 'curtidas'}`);
  }
  return parts.join(', ');
}

export function TopicList() {
  const { topics, status } = useTopics();
  const [filter, setFilter] = useState<ForumFilterId>('all');
  const visible = [...PINNED_TOPICS, ...topics].filter(
    (topic) => filter === 'all' || topic.category === filter
  );

  return (
    <>
      <div className="mt-9 flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
        <UnderlineOptions
          label="Assunto"
          options={FILTERS}
          value={filter}
          onChange={setFilter}
        />
        <Link to={FORUM_PATHS.newTopic} className="button">
          Novo tópico
        </Link>
      </div>

      <ul className="mt-7 border-b border-hairline">
        {visible.map((topic) => (
          <li key={topic.id} className="border-t border-hairline">
            <Link
              to={FORUM_PATHS.topic(topic.id)}
              className="group flex items-center gap-6 py-6 text-ink"
            >
              <span className="min-w-0 flex-1">
                <span className="title block text-[30px] leading-[1.1] break-words transition-colors group-hover:text-accent">
                  {topic.title}
                </span>
                <span className="mt-2 line-clamp-2 text-base break-words text-muted">
                  {topic.summary}
                </span>
                <span className="mt-2.5 block text-sm text-accent">{describeTopic(topic)}</span>
              </span>
              <ChevronRight
                aria-hidden="true"
                strokeWidth={1.7}
                className="h-[26px] w-[26px] flex-none text-muted"
              />
            </Link>
          </li>
        ))}
        {visible.length === 0 && status === 'ready' && (
          <li className="border-t border-hairline py-8 text-[17px] text-muted">
            Ninguém escreveu sobre isso ainda. Abra o primeiro tópico.
          </li>
        )}
      </ul>

      {status === 'error' && (
        <p role="alert" className="mt-6 text-[17px] text-muted">
          Não deu para carregar as conversas agora. Tente de novo em instantes.
        </p>
      )}
    </>
  );
}

export default TopicList;
