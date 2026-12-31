export type EraId = 'ww2' | 'cold_war' | 'tech';

export type PageId = 'game' | 'download' | 'forum' | 'support';

export interface PageDefinition {
  id: PageId;
  path: string;
  label: string;
  documentTitle: string;
  era: EraId;
}

export interface EraDefinition {
  id: EraId;
  name: string;
  period: string;
  /** Cor da barra do navegador no celular */
  themeColorHex: string;
}

export interface GameScreenshot {
  id: string;
  title: string;
  imageSrc: string;
  imageAlt: string;
}

export interface TextBlock {
  title: string;
  description: string;
}

export interface GamePageData {
  title: string;
  intro: string;
  downloadLabel: string;
  screenshotsLinkLabel: string;
  reassurance: string;
  storyMode: TextBlock;
  screenshotsTitle: string;
  screenshotsHint: string;
  screenshots: GameScreenshot[];
  freeMode: TextBlock & { lead: string };
  howToPlayTitle: string;
  howToPlay: TextBlock[];
  developerLetter: { title: string; paragraphs: string[] };
}

export interface ApkReleaseInfo {
  version: string;
  releaseDate: string;
  sizeLabel: string;
  minAndroid: string;
  downloadUrl: string;
  repoUrl: string;
}

export interface ChangelogRelease {
  version: string;
  date: string;
  title: string;
  items: string[];
}

export interface FundingGoal {
  id: 'play_store' | 'app_store';
  storeName: string;
  targetUsd: number;
  currentUsd: number;
  description: string;
}

export interface SupportConfig {
  totalRaisedUsd: number;
  totalTargetUsd: number;
  apoiaseUrl: string;
  paymentMethods: string;
  destinationTitle: string;
  destinationText: string;
  goals: FundingGoal[];
}

/** Imagem do próprio jogo na aba Imagens do fórum, visível mesmo sem conta. */
export interface OfficialImage {
  id: string;
  title: string;
  description: string;
  /** null: tela que não pertence a uma época */
  era: EraId | null;
  isFreeMode: boolean;
  imageSrc: string;
}

export type CommunityFilterId = 'all' | EraId | 'free_mode';

export type ForumCategoryId = 'bugs' | 'ideias' | 'estrategia' | 'modo_livre';

export type ForumFilterId = 'all' | ForumCategoryId;

export interface ForumCategory {
  id: ForumCategoryId;
  label: string;
  topicHint: string;
  replyHint: string;
  emptyReplies: string;
}

export interface PinnedForumTopic {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: ForumCategoryId;
}

export const PAGES: Record<PageId, PageDefinition> = {
  game: {
    id: 'game',
    path: '/',
    label: 'O jogo',
    documentTitle: 'Projeto Holloway, estratégia geopolítica no celular',
    era: 'ww2',
  },
  download: {
    id: 'download',
    path: '/baixar',
    label: 'Baixar',
    documentTitle: 'Baixar o Projeto Holloway',
    era: 'cold_war',
  },
  forum: {
    id: 'forum',
    path: '/forum',
    label: 'Fórum',
    documentTitle: 'Fórum do Projeto Holloway',
    era: 'tech',
  },
  support: {
    id: 'support',
    path: '/apoiar',
    label: 'Apoiar',
    documentTitle: 'Apoiar o Projeto Holloway',
    era: 'tech',
  },
};

export const PAGE_ORDER: PageId[] = ['game', 'download', 'forum', 'support'];

export const ERAS: Record<EraId, EraDefinition> = {
  ww2: {
    id: 'ww2',
    name: 'Segunda Guerra',
    period: '1938 a 1949',
    themeColorHex: '#1A1005',
  },
  cold_war: {
    id: 'cold_war',
    name: 'Guerra Fria',
    period: '1950 a 1989',
    themeColorHex: '#07201B',
  },
  tech: {
    id: 'tech',
    name: 'Guerra Tecnológica',
    period: '1990 a 2040',
    themeColorHex: '#0A1626',
  },
};

export const ERA_ORDER: EraId[] = ['ww2', 'cold_war', 'tech'];

export const GAME_PAGE: GamePageData = {
  title: 'Projeto Holloway',
  intro:
    'Governe um país de 1938 a 2040. Cuide da economia, negocie tratados e proteja as fronteiras, direto no celular e sem internet.',
  downloadLabel: 'Baixar para Android',
  screenshotsLinkLabel: 'Ver as telas',
  reassurance: 'Gratuito, sem anúncios e sem pay-to-win',
  storyMode: {
    title: 'Modo História',
    description: 'Um país atravessando três eras, na mesma partida.',
  },
  screenshotsTitle: 'Telas do jogo',
  screenshotsHint: 'arraste para o lado',
  screenshots: [
    {
      id: 'shot-01',
      title: 'Menu inicial',
      imageSrc: '/screenshots/01_menu_inicial.png',
      imageAlt: 'Tela inicial com Modo História, Modo Livre e extras',
    },
    {
      id: 'shot-02',
      title: 'Mapa',
      imageSrc: '/screenshots/02_mapa_era1_ouro.png',
      imageAlt: 'Mapa de 1938 com o Brasil aceso e o contador de forças à direita',
    },
    {
      id: 'shot-03',
      title: 'Oficina',
      imageSrc: '/screenshots/03_oficina_3d_hangar.png',
      imageAlt: 'Tanque Xingu no hangar da oficina',
    },
    {
      id: 'shot-04',
      title: 'Gabinete',
      imageSrc: '/screenshots/04_gabinete_era2_atomo.png',
      imageAlt: 'Os quatro ministros na Guerra Fria',
    },
    {
      id: 'shot-05',
      title: 'Modo Livre',
      imageSrc: '/screenshots/05_modo_livre_azul_2026.png',
      imageAlt: 'Mapa do Modo Livre em 2026',
    },
    {
      id: 'shot-06',
      title: 'Sala de legado',
      imageSrc: '/screenshots/06_sala_de_legado.png',
      imageAlt: 'Lista de finais alcançados',
    },
  ],
  freeMode: {
    title: 'Modo Livre',
    lead: '40 países, sem data para acabar.',
    description:
      'Comece em 2026 com o país que quiser. Feche tratados, mexa nos bastidores entre outros governos e procure os 8 finais que só existem aqui.',
  },
  howToPlayTitle: 'Como se joga',
  howToPlay: [
    {
      title: 'Política e governo',
      description:
        'Cuide do orçamento, da indústria e da estabilidade social. Um país quebrado por dentro não sustenta nenhuma campanha lá fora.',
    },
    {
      title: 'Diplomacia',
      description:
        'Feche acordos de comércio, garanta neutralidade, imponha embargos ou forme coalizões. Quebrar a palavra custa a confiança dos vizinhos.',
    },
    {
      title: 'Oficina',
      description:
        'Monte tanques, aviões, helicópteros e navios com 204 peças e veja o modelo girar no hangar antes de produzir.',
    },
  ],
  developerLetter: {
    title: 'Carta do desenvolvedor',
    paragraphs: [
      'O Projeto Holloway nasceu da vontade de unir estratégia geopolítica com estudos sobre redes neurais e parametrização de dados aplicados à tomada de decisão. Na prática, a "inteligência" dos outros países que não são comandados por você depende diretamente dessa parametrização: pesos econômicos, diplomáticos e militares, somados às condições internas de segurança e de saúde de cada nação, são postos à prova a cada turno para definir como cada governo reage às suas escolhas.',
      'Conduzindo o desenvolvimento de forma independente no Brasil, também contei com o auxílio de uma inteligência artificial paga junto à implementação do jogo. Em momentos específicos em que algumas frentes técnicas travaram e não avançavam, esse suporte ajudou na quebra de barreiras para tirar os sistemas do papel. Baixe o APK, experimente alguns turnos e compartilhe sua visão.',
    ],
  },
};

/** Usado até a resposta do GitHub chegar, ou se ela falhar (ver useGithubRelease). */
export const APK_RELEASE: ApkReleaseInfo = {
  version: 'v1.2.1',
  releaseDate: '31 dez 2026',
  sizeLabel: '147,7 MB',
  minAndroid: 'Android 8.0',
  downloadUrl:
    'https://github.com/AlexandreBolsoni/projeto-holloway/releases/latest/download/ProjetoHolloway.apk',
  repoUrl: 'https://github.com/AlexandreBolsoni/projeto-holloway/releases/latest',
};

export const INSTALL_STEPS: TextBlock[] = [
  {
    title: 'Baixe o arquivo',
    description: 'Use o botão laranja, de preferência no Wi\u2011Fi.',
  },
  {
    title: 'Abra no celular',
    description:
      'O Android pede para permitir a instalação. É normal: o jogo ainda não está na Play Store.',
  },
  {
    title: 'Jogue',
    description:
      'Já tinha a versão anterior? Instale por cima, as partidas salvas continuam.',
  },
];

export const CHANGELOG: ChangelogRelease[] = [
  {
    version: 'v1.2.1',
    date: '31 dez 2026',
    title: 'Ícone e logo novos',
    items: [
      'Ícone novo: o selo do governo, com o H formado por uma coluna e um míssil.',
      'Logo nova na abertura, no menu e no carregamento, com uma versão para cada época.',
      'Selo do governo na posse, no relatório do turno, nas crises e nas vitórias.',
    ],
  },
  {
    version: 'v1.2.0',
    date: '30 dez 2026',
    title: 'Visual novo em todas as telas',
    items: [
      'Menus, mapa, gabinete, país, oficina e configurações redesenhados, sempre no escuro, com uma cor para cada época.',
      'Mapa novo: de longe, só ícones; de perto, bases desenhadas vistas de cima.',
      'Guerra em tempo real: a invasão avança no mapa enquanto o tempo corre.',
      'Helicópteros na oficina: 60 peças novas, somando 204.',
      'Som novo e abertura animada.',
    ],
  },
  {
    version: 'v1.1.1',
    date: '16 dez 2026',
    title: 'Menu novo e frentes ativas',
    items: [
      'Menu inicial vertical, com retomada rápida das partidas.',
      'Painel de frentes ativas e conselheiro atualizado para 2026.',
      'Aba País completa, com rolagem.',
    ],
  },
  {
    version: 'v1.1.0',
    date: '2 dez 2026',
    title: 'Modo Livre completo',
    items: [
      '40 países jogáveis, com rotas de navios e aviões.',
      'Tratados de comércio, não agressão e aliança.',
      'Botão Voltar do Android e pausa com salvamento automático.',
    ],
  },
  {
    version: 'v1.0.1',
    date: '1 dez 2026',
    title: 'Mais leve em celulares simples',
    items: [
      'Rolagem por toque em todas as telas.',
      'Ajuste automático para aparelhos de 2 GB.',
      'Câmera do mapa e do hangar não se move mais sozinha.',
    ],
  },
  {
    version: 'v1.0.0',
    date: '1 dez 2026',
    title: 'Primeira versão completa',
    items: [
      'Campanha de 1938 a 2035, dividida em 6 fases.',
      'Diplomacia, oficina em 3D e desafio da semana.',
      'Sala de legado com os finais alcançados.',
    ],
  },
];

export const SUPPORT_DATA: SupportConfig = {
  totalRaisedUsd: 53,
  totalTargetUsd: 124,
  apoiaseUrl: 'https://apoia.se/projetoholloway',
  paymentMethods: 'Pix ou cartão',
  destinationTitle: 'Para onde vai',
  destinationText:
    'O jogo é gratuito e independente. Todo valor arrecadado paga as taxas que o Google e a Apple cobram para publicar.',
  goals: [
    {
      id: 'play_store',
      storeName: 'Google Play',
      targetUsd: 25,
      currentUsd: 25,
      description:
        'Taxa única. Instalar em um toque e receber as atualizações sozinho no Android.',
    },
    {
      id: 'app_store',
      storeName: 'App Store',
      targetUsd: 99,
      currentUsd: 28,
      description: 'Taxa por ano. Abrir os testes e publicar para iPhone e iPad.',
    },
  ],
};

export const COMMUNITY_FILTERS: { id: CommunityFilterId; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'ww2', label: ERAS.ww2.name },
  { id: 'cold_war', label: ERAS.cold_war.name },
  { id: 'tech', label: ERAS.tech.name },
  { id: 'free_mode', label: 'Modo Livre' },
];

export const FORUM_CATEGORIES: ForumCategory[] = [
  {
    id: 'bugs',
    label: 'Bugs',
    topicHint: 'O que aconteceu, em qual tela e em qual celular',
    replyHint: 'O que aconteceu, em qual tela e em qual celular',
    emptyReplies: 'Nenhum bug relatado neste tópico ainda.',
  },
  {
    id: 'ideias',
    label: 'Ideias',
    topicHint: 'Explique a ideia ou como você gostaria de ajudar',
    replyHint: 'Explique a ideia ou como você gostaria de ajudar',
    emptyReplies: 'Nenhuma ideia enviada neste tópico ainda.',
  },
  {
    id: 'estrategia',
    label: 'Estratégia',
    topicHint: 'Conte a situação e o que você tentou',
    replyHint: 'Escreva sua resposta',
    emptyReplies: 'Ninguém respondeu ainda.',
  },
  {
    id: 'modo_livre',
    label: 'Modo Livre',
    topicHint: 'Diga o país e o ano da partida',
    replyHint: 'Escreva sua resposta',
    emptyReplies: 'Ninguém respondeu ainda.',
  },
];

/** O valor é o que fica gravado no Firestore: não mude sem migrar os tópicos antigos. */
export const FORUM_ERA_TAGS: { value: string; label: string }[] = [
  { value: 'Geral', label: 'Todas' },
  { value: '2ª Guerra', label: ERAS.ww2.name },
  { value: 'Guerra Fria', label: ERAS.cold_war.name },
  { value: 'Era Tech', label: ERAS.tech.name },
];

export const OFFICIAL_IMAGE_AUTHOR = 'Projeto Holloway';

/** Só telas reais do jogo. Ao trocar as imagens em public/screenshots, revise os textos. */
export const OFFICIAL_IMAGES: OfficialImage[] = [
  {
    id: 'jogo-mapa-1938',
    title: 'Mapa em 1938',
    description: 'O Modo História começando com o Brasil.',
    era: 'ww2',
    isFreeMode: false,
    imageSrc: '/screenshots/02_mapa_era1_ouro.png',
  },
  {
    id: 'jogo-oficina',
    title: 'Oficina',
    description: 'O tanque Xingu no hangar, antes de produzir.',
    era: 'ww2',
    isFreeMode: false,
    imageSrc: '/screenshots/03_oficina_3d_hangar.png',
  },
  {
    id: 'jogo-gabinete',
    title: 'Gabinete',
    description: 'Os quatro ministros durante a Guerra Fria.',
    era: 'cold_war',
    isFreeMode: false,
    imageSrc: '/screenshots/04_gabinete_era2_atomo.png',
  },
  {
    id: 'jogo-modo-livre',
    title: 'Modo Livre em 2026',
    description: 'O mapa do Modo Livre, com o Reino Unido escolhido.',
    era: 'tech',
    isFreeMode: true,
    imageSrc: '/screenshots/05_modo_livre_azul_2026.png',
  },
  {
    id: 'jogo-legado',
    title: 'Sala de legado',
    description: 'Os finais que você já alcançou ficam guardados aqui.',
    era: null,
    isFreeMode: false,
    imageSrc: '/screenshots/06_sala_de_legado.png',
  },
  {
    id: 'jogo-menu',
    title: 'Menu inicial',
    description: 'A entrada para o Modo História e o Modo Livre.',
    era: null,
    isFreeMode: false,
    imageSrc: '/screenshots/01_menu_inicial.png',
  },
];

export const PINNED_TOPIC_AUTHOR = 'Alto Comando';

/** O id liga o tópico às respostas já gravadas no Firestore: não mude. */
export const PINNED_FORUM_TOPICS: PinnedForumTopic[] = [
  {
    id: 'pin-bugs-erros',
    title: 'Bugs, erros e desempenho no celular',
    summary: 'Diga o que aconteceu, o modelo do aparelho e anexe um print.',
    content:
      'Encontrou algum erro visual, falha de toque ou travamento? Descreva aqui o que aconteceu, informe o modelo do aparelho e anexe fotos ou prints na sua resposta.',
    category: 'bugs',
  },
  {
    id: 'pin-ideias-github',
    title: 'Ideias e pedidos para colaborar no GitHub',
    summary: 'Proponha mecânicas, eventos e melhorias, ou peça para entrar no projeto.',
    content:
      'Use este tópico para propor mecânicas, eventos históricos e melhorias. Se você programa, desenha ou quer contribuir direto no projeto, informe também seu usuário do GitHub na resposta para pedir entrada como colaborador.',
    category: 'ideias',
  },
  {
    id: 'pin-balanceamento-decisao',
    title: 'Como os outros países decidem',
    summary: 'Conte o que a economia, a diplomacia e a defesa causaram na sua partida.',
    content:
      'Conte como os pesos econômicos, diplomáticos, militares, de segurança e de saúde estão influenciando as decisões dos outros países nas suas partidas.',
    category: 'estrategia',
  },
  {
    id: 'seed-boas-vindas',
    title: 'Boas-vindas ao fórum',
    summary: 'Um lugar para quem joga o Modo História e o Modo Livre.',
    content:
      'Este espaço reúne quem joga o Modo História e o Modo Livre para trocar experiências, projetos da oficina e relatos de partida.',
    category: 'estrategia',
  },
];
