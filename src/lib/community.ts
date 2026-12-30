import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type DocumentData,
  type Timestamp,
} from 'firebase/firestore';
import {
  FORUM_CATEGORIES,
  OFFICIAL_IMAGE_AUTHOR,
  OFFICIAL_IMAGES,
  PINNED_FORUM_TOPICS,
  PINNED_TOPIC_AUTHOR,
  type EraId,
  type ForumCategoryId,
} from '../data/mockData';
import { auth, db } from './firebase';

const FALLBACK_AUTHOR = 'Comandante';

export interface ForumTopic {
  id: string;
  title: string;
  /** Texto curto para a lista */
  summary: string;
  content: string;
  category: ForumCategoryId;
  eraTag: string;
  authorId: string;
  authorName: string;
  createdAtLabel: string;
  likesCount: number;
  likedBy: string[];
  repliesCount: number;
  isPinned: boolean;
  imageSrc?: string;
  githubHandle?: string;
}

export interface ForumReply {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAtLabel: string;
  imageSrc?: string;
  githubHandle?: string;
}

export interface LibraryImage {
  id: string;
  title: string;
  authorId: string;
  authorName: string;
  era: EraId | null;
  isFreeMode: boolean;
  nationPlayed: string;
  inGameDate: string;
  description: string;
  highlight: string;
  imageSrc: string;
  /** Imagem do próprio jogo: não fica no Firestore, então não tem curtida nem exclusão */
  isOfficial: boolean;
  likesCount: number;
  likedBy: string[];
  createdAtLabel: string;
}

/** 'loading' até a primeira resposta do Firestore */
export type LoadStatus = 'loading' | 'ready' | 'error';

function formatTimestamp(ts: unknown): string {
  if (
    typeof ts === 'object' &&
    ts !== null &&
    'toDate' in ts &&
    typeof (ts as Timestamp).toDate === 'function'
  ) {
    return (ts as Timestamp)
      .toDate()
      .toLocaleDateString('pt-BR', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
      .replace(/\./g, '')
      .replace(/ de /g, ' ');
  }
  return 'agora';
}

export function getDisplayName(user: User): string {
  return user.displayName?.trim() || user.email?.split('@')[0] || FALLBACK_AUTHOR;
}

export function sanitizeGithubHandle(raw: string): string {
  return raw.trim().replace(/^@+/, '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 39);
}

export function getCategoryLabel(id: ForumCategoryId): string {
  return FORUM_CATEGORIES.find((category) => category.id === id)?.label ?? '';
}

function optionalText(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

function readLikes(data: DocumentData): { likedBy: string[]; likesCount: number } {
  const likedBy = Array.isArray(data.likedBy) ? (data.likedBy as string[]) : [];
  return {
    likedBy,
    likesCount: typeof data.likesCount === 'number' ? data.likesCount : likedBy.length,
  };
}

function toTopic(id: string, data: DocumentData): ForumTopic {
  const category =
    FORUM_CATEGORIES.find((option) => option.id === data.category)?.id ?? 'estrategia';
  const content = String(data.content || '');
  return {
    id,
    title: String(data.title || 'Tópico sem título'),
    summary: content,
    content,
    category,
    eraTag: String(data.eraTag || 'Geral'),
    authorId: String(data.authorId || ''),
    authorName: String(data.authorName || FALLBACK_AUTHOR),
    createdAtLabel: formatTimestamp(data.createdAt),
    ...readLikes(data),
    repliesCount: typeof data.repliesCount === 'number' ? data.repliesCount : 0,
    isPinned: false,
    imageSrc: optionalText(data.imageSrc),
    githubHandle: optionalText(data.githubHandle),
  };
}

function toReply(id: string, data: DocumentData): ForumReply {
  return {
    id,
    content: String(data.content || ''),
    authorId: String(data.authorId || ''),
    authorName: String(data.authorName || FALLBACK_AUTHOR),
    createdAtLabel: formatTimestamp(data.createdAt),
    imageSrc: optionalText(data.imageSrc),
    githubHandle: optionalText(data.githubHandle),
  };
}

function toLibraryImage(id: string, data: DocumentData): LibraryImage {
  const era: EraId = data.era === 'cold_war' || data.era === 'tech' ? data.era : 'ww2';
  return {
    id,
    title: String(data.title || 'Print de partida'),
    authorId: String(data.authorId || ''),
    authorName: String(data.authorName || FALLBACK_AUTHOR),
    era,
    isFreeMode: Boolean(data.isFreeMode),
    nationPlayed: String(data.nationPlayed || ''),
    inGameDate: String(data.inGameDate || ''),
    description: String(data.description || ''),
    highlight: String(data.tacticalStat || ''),
    imageSrc: String(data.imageSrc || '/screenshots/02_mapa_era1_ouro.png'),
    isOfficial: false,
    ...readLikes(data),
    createdAtLabel: formatTimestamp(data.createdAt),
  };
}

export const OFFICIAL_LIBRARY_IMAGES: LibraryImage[] = OFFICIAL_IMAGES.map((image) => ({
  ...image,
  authorId: 'system',
  authorName: OFFICIAL_IMAGE_AUTHOR,
  nationPlayed: '',
  inGameDate: '',
  highlight: '',
  isOfficial: true,
  likesCount: 0,
  likedBy: [],
  createdAtLabel: '',
}));

export const PINNED_TOPICS: ForumTopic[] = PINNED_FORUM_TOPICS.map((topic) => ({
  ...topic,
  eraTag: 'Geral',
  authorId: 'system',
  authorName: PINNED_TOPIC_AUTHOR,
  createdAtLabel: '',
  likesCount: 0,
  likedBy: [],
  repliesCount: 0,
  isPinned: true,
}));

export function useSession(): { user: User | null; isReady: boolean } {
  const [session, setSession] = useState<{ user: User | null; isReady: boolean }>({
    user: auth.currentUser,
    isReady: auth.currentUser !== null,
  });
  useEffect(
    () => onAuthStateChanged(auth, (user) => setSession({ user, isReady: true })),
    []
  );
  return session;
}

/** Os 40 tópicos mais novos, em tempo real. Só funciona com a pessoa logada (firestore.rules). */
export function useTopics(): { topics: ForumTopic[]; status: LoadStatus } {
  const [topics, setTopics] = useState<ForumTopic[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  useEffect(
    () =>
      onSnapshot(
        query(collection(db, 'forum_topics'), orderBy('createdAt', 'desc'), limit(40)),
        (snap) => {
          setTopics(snap.docs.map((entry) => toTopic(entry.id, entry.data())));
          setStatus('ready');
        },
        () => setStatus('error')
      ),
    []
  );
  return { topics, status };
}

/** Um tópico só. Use com key={topicId}: o estado não é limpo se o id mudar. */
export function useTopic(topicId: string): { topic: ForumTopic | null; status: LoadStatus } {
  const pinned = PINNED_TOPICS.find((entry) => entry.id === topicId) ?? null;
  const isPinned = pinned !== null;
  const [remote, setRemote] = useState<{ topic: ForumTopic | null; status: LoadStatus }>({
    topic: null,
    status: 'loading',
  });
  useEffect(() => {
    if (isPinned) return;
    return onSnapshot(
      doc(db, 'forum_topics', topicId),
      (snap) => {
        const data = snap.data();
        setRemote({ topic: data ? toTopic(snap.id, data) : null, status: 'ready' });
      },
      () => setRemote({ topic: null, status: 'error' })
    );
  }, [isPinned, topicId]);
  return pinned ? { topic: pinned, status: 'ready' } : remote;
}

/** Respostas de um tópico. Use com key={topicId}. */
export function useReplies(topicId: string): { replies: ForumReply[]; status: LoadStatus } {
  const [replies, setReplies] = useState<ForumReply[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  useEffect(
    () =>
      onSnapshot(
        query(
          collection(db, 'forum_topics', topicId, 'replies'),
          orderBy('createdAt', 'asc'),
          limit(80)
        ),
        (snap) => {
          setReplies(snap.docs.map((entry) => toReply(entry.id, entry.data())));
          setStatus('ready');
        },
        () => setStatus('error')
      ),
    [topicId]
  );
  return { replies, status };
}

/** Os 30 prints mais novos dos jogadores. Só lê com a pessoa logada (firestore.rules). */
export function useLibrary(isSignedIn: boolean): { images: LibraryImage[]; status: LoadStatus } {
  const [images, setImages] = useState<LibraryImage[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  useEffect(() => {
    if (!isSignedIn) return;
    return onSnapshot(
      query(collection(db, 'community_library'), orderBy('createdAt', 'desc'), limit(30)),
      (snap) => {
        setImages(snap.docs.map((entry) => toLibraryImage(entry.id, entry.data())));
        setStatus('ready');
      },
      () => setStatus('error')
    );
  }, [isSignedIn]);
  return { images, status };
}

export interface NewTopicInput {
  title: string;
  content: string;
  category: ForumCategoryId;
  eraTag: string;
  imageSrc: string | null;
  githubHandle: string;
}

export async function createTopic(user: User, input: NewTopicInput): Promise<string> {
  const githubHandle =
    input.category === 'ideias' ? sanitizeGithubHandle(input.githubHandle) : '';
  const created = await addDoc(collection(db, 'forum_topics'), {
    title: input.title.trim(),
    content: input.content.trim(),
    category: input.category,
    eraTag: input.eraTag,
    authorId: user.uid,
    authorName: getDisplayName(user),
    createdAt: serverTimestamp(),
    likesCount: 0,
    likedBy: [],
    repliesCount: 0,
    ...(input.imageSrc ? { imageSrc: input.imageSrc } : {}),
    ...(githubHandle ? { githubHandle } : {}),
  });
  return created.id;
}

export interface NewReplyInput {
  content: string;
  imageSrc: string | null;
  githubHandle: string;
}

export async function createReply(
  user: User,
  topic: ForumTopic,
  input: NewReplyInput
): Promise<void> {
  const githubHandle =
    topic.category === 'ideias' ? sanitizeGithubHandle(input.githubHandle) : '';
  await addDoc(collection(db, 'forum_topics', topic.id, 'replies'), {
    content: input.content.trim(),
    authorId: user.uid,
    authorName: getDisplayName(user),
    createdAt: serverTimestamp(),
    ...(input.imageSrc ? { imageSrc: input.imageSrc } : {}),
    ...(githubHandle ? { githubHandle } : {}),
  });
  // Os fixados não existem como documento, só as respostas deles
  if (!topic.isPinned) {
    await updateDoc(doc(db, 'forum_topics', topic.id), {
      repliesCount: increment(1),
    }).catch(() => null);
  }
}

export interface NewLibraryImageInput {
  title: string;
  nationPlayed: string;
  inGameDate: string;
  era: EraId;
  isFreeMode: boolean;
  description: string;
  highlight: string;
  imageSrc: string;
}

export async function createLibraryImage(
  user: User,
  input: NewLibraryImageInput
): Promise<void> {
  await addDoc(collection(db, 'community_library'), {
    title: input.title.trim(),
    nationPlayed: input.nationPlayed.trim(),
    inGameDate: input.inGameDate.trim(),
    era: input.era,
    isFreeMode: input.isFreeMode,
    description: input.description.trim(),
    tacticalStat: input.highlight.trim(),
    imageSrc: input.imageSrc,
    authorId: user.uid,
    authorName: getDisplayName(user),
    createdAt: serverTimestamp(),
    likesCount: 0,
    likedBy: [],
    turnNumber: 1,
  });
}

export async function toggleLike(
  collectionName: 'forum_topics' | 'community_library',
  item: { id: string; likedBy: string[] },
  userId: string
): Promise<void> {
  const alreadyLiked = item.likedBy.includes(userId);
  await updateDoc(doc(db, collectionName, item.id), {
    likedBy: alreadyLiked ? arrayRemove(userId) : arrayUnion(userId),
    likesCount: increment(alreadyLiked ? -1 : 1),
  });
}

export async function deleteTopic(topicId: string): Promise<void> {
  await deleteDoc(doc(db, 'forum_topics', topicId));
}

export async function deleteReply(topicId: string, replyId: string): Promise<void> {
  await deleteDoc(doc(db, 'forum_topics', topicId, 'replies', replyId));
}

export async function deleteLibraryImage(imageId: string): Promise<void> {
  await deleteDoc(doc(db, 'community_library', imageId));
}

/**
 * Reduz e comprime a imagem no próprio aparelho, para caber em um documento
 * do Firestore (limite de 1 MB por documento).
 */
export function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler o arquivo.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagem inválido.'));
      img.onload = () => {
        const maxDim = 820;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Não foi possível processar a imagem.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
