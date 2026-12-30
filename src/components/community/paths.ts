export const FORUM_PATHS = {
  topics: '/forum',
  newTopic: '/forum/novo',
  images: '/forum/imagens',
  newImage: '/forum/imagens/nova',
  topic: (id: string) => `/forum/topico/${encodeURIComponent(id)}`,
};
