import type { LanguageCode } from '../i18n/translations';

export type PlatformKey = 'youtube' | 'instagram' | 'facebook' | 'tiktok' | 'spotify';
export type CommunityCategory = 'peticion' | 'agradecimiento' | 'sanidad';

export interface VideoItem {
  id: string;
  title: string;
  publishedAt: string;
  duration?: string;
  url: string;
  thumbnail: string;
}

export interface DailyVerseItem {
  id: string;
  reference: string;
  version: 'RVR 1960';
  themes: Record<LanguageCode, string>;
  reflections: Record<LanguageCode, string>;
  /** Dejar vacío hasta conectar una API o backend con licencia RVR 1960. */
  licensedText?: string;
}

export interface BroadcastPost {
  id: string;
  tag: 'Anuncio' | 'Culto' | 'Transmisión';
  publishedAt: string;
  likes: number;
  isPastorsOnly?: boolean;
  localized: Record<LanguageCode, { title: string; body: string }>;
}

export interface SocialProfile {
  key: PlatformKey;
  label: string;
  handle: string;
  url: string;
  icon: 'youtube' | 'instagram' | 'facebook-f' | 'tiktok' | 'spotify';
  color: string;
  bgTint: string;
}

export interface ScheduleItem {
  id: 'sunday' | 'tuesday' | 'thursday';
  dayKey: 'sunday' | 'tuesday' | 'thursday';
  noteKey: 'sundayNote' | 'tuesdayNote' | 'thursdayNote';
  inPersonTime: string;
  streamTime?: string;
}

export interface TransferDetails {
  bank: string;
  accountType: string;
  accountNumber: string;
  rut: string;
  holder: string;
  email: string;
}

export interface CommunityComment {
  id: string;
  authorId: string;
  authorLabel: string;
  text: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  category: CommunityCategory;
  authorId: string;
  authorName: string;
  authorUsername: string;
  isAnonymous: boolean;
  isPrivateForPastors: boolean;
  text: string;
  createdAt: string;
  supportCount: number;
  supportedByUserIds: string[];
  comments: CommunityComment[];
  reportedByUserIds: string[];
}

export interface LiveStatusResult {
  isLive: boolean;
  liveVideoId: string | null;
  liveTitle: string | null;
  checkedOk: boolean;
}

export const CHURCH_INFO = {
  shortName: 'MERS',
  fullName: 'Ministerio Evangelístico Roca de Salvación',
  address: 'Gral. Vergara 1556, 8650124 Santiago, Renca, Región Metropolitana',
  schedules: [
    {
      id: 'sunday',
      dayKey: 'sunday',
      noteKey: 'sundayNote',
      inPersonTime: '10:30 h',
    },
    {
      id: 'tuesday',
      dayKey: 'tuesday',
      noteKey: 'tuesdayNote',
      inPersonTime: '19:30 h',
      streamTime: '20:00 h',
    },
    {
      id: 'thursday',
      dayKey: 'thursday',
      noteKey: 'thursdayNote',
      inPersonTime: '19:30 h',
      streamTime: '20:00 h',
    },
  ] as ScheduleItem[],
};

/** Completa estos datos con la cuenta oficial de MERS antes de publicar. */
export const TRANSFER_DETAILS: TransferDetails = {
  bank: 'Completa el banco',
  accountType: 'Cuenta Vista / Corriente',
  accountNumber: '0000000000',
  rut: '00.000.000-0',
  holder: CHURCH_INFO.fullName,
  email: 'ofrendas@mers.cl',
};

export const YOUTUBE_CHANNEL_ID = 'UCKSBvrHxhx7sM9ggestb9Yw';
export const YOUTUBE_CHANNEL_URL = `https://www.youtube.com/channel/${YOUTUBE_CHANNEL_ID}`;
export const YOUTUBE_LIVE_URL = `https://www.youtube.com/channel/${YOUTUBE_CHANNEL_ID}/live`;
export const YOUTUBE_RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;
export const MAX_RECENT_VIDEOS = 7;

/** Opcional: para probar el reproductor en vivo manualmente, pega un ID de 11 caracteres aquí. */
export const MANUAL_LIVE_VIDEO_ID = '';

/** Opcional: URL de backend con licencia autorizada RVR 1960. */
export const REMOTE_VERSE_API_URL = '';

export const SOCIAL_PROFILES: SocialProfile[] = [
  {
    key: 'youtube',
    label: 'YouTube',
    handle: '@merschile',
    url: YOUTUBE_CHANNEL_URL,
    icon: 'youtube',
    color: '#EF4444',
    bgTint: 'rgba(239, 68, 68, 0.14)',
  },
  {
    key: 'spotify',
    label: 'Spotify',
    handle: 'MERS',
    url: 'https://open.spotify.com/artist/2zbmoZ3sJy1en6X6yWhZnN',
    icon: 'spotify',
    color: '#22C55E',
    bgTint: 'rgba(34, 197, 94, 0.14)',
  },
  {
    key: 'instagram',
    label: 'Instagram',
    handle: '@mers_chile',
    url: 'https://www.instagram.com/mers_chile',
    icon: 'instagram',
    color: '#E85D75',
    bgTint: 'rgba(232, 93, 117, 0.14)',
  },
  {
    key: 'facebook',
    label: 'Facebook',
    handle: 'facebook.com/merscl',
    url: 'https://www.facebook.com/merscl',
    icon: 'facebook-f',
    color: '#3B82F6',
    bgTint: 'rgba(59, 130, 246, 0.14)',
  },
  {
    key: 'tiktok',
    label: 'TikTok',
    handle: '@merschile',
    url: 'https://www.tiktok.com/@merschile',
    icon: 'tiktok',
    color: '#38BDF8',
    bgTint: 'rgba(56, 189, 248, 0.14)',
  },
];

export const COMMUNITY_CATEGORY_META: Record<
  CommunityCategory,
  { color: string; bg: string; border: string }
> = {
  peticion: {
    color: '#FBBF24',
    bg: 'rgba(251, 191, 36, 0.14)',
    border: 'rgba(251, 191, 36, 0.34)',
  },
  agradecimiento: {
    color: '#34D399',
    bg: 'rgba(52, 211, 153, 0.14)',
    border: 'rgba(52, 211, 153, 0.34)',
  },
  sanidad: {
    color: '#38BDF8',
    bg: 'rgba(56, 189, 248, 0.14)',
    border: 'rgba(56, 189, 248, 0.34)',
  },
};

export const FALLBACK_VIDEOS: VideoItem[] = [
  {
    id: 'nnBmFzZfoDU',
    title: 'EN VIVO | Hna. Claudia Tapia | Martes 22 de Diciembre 2026 | MERS',
    publishedAt: '2026-12-23',
    duration: '1:11:06',
    url: 'https://www.youtube.com/watch?v=nnBmFzZfoDU',
    thumbnail: 'https://i.ytimg.com/vi/nnBmFzZfoDU/hqdefault.jpg',
  },
  {
    id: 'NrhOm4adjgk',
    title: 'EN VIVO | Ps. Genaro Quinteros | Domingo 20 de Diciembre 2026 | MERS',
    publishedAt: '2026-12-21',
    duration: '1:59:36',
    url: 'https://www.youtube.com/watch?v=NrhOm4adjgk',
    thumbnail: 'https://i.ytimg.com/vi/NrhOm4adjgk/hqdefault.jpg',
  },
  {
    id: 'PJZ0AXSaf1U',
    title: 'EN VIVO | Hno. Luis Melillan | Jueves 17 de Diciembre 2026 | MERS',
    publishedAt: '2026-12-18',
    duration: '1:19:41',
    url: 'https://www.youtube.com/watch?v=PJZ0AXSaf1U',
    thumbnail: 'https://i.ytimg.com/vi/PJZ0AXSaf1U/hqdefault.jpg',
  },
  {
    id: 'QFo7xQFhqPQ',
    title: 'EN VIVO | Hna. Marion Melillan | Martes 15 de Diciembre 2026 | MERS',
    publishedAt: '2026-12-16',
    duration: '1:07:51',
    url: 'https://www.youtube.com/watch?v=QFo7xQFhqPQ',
    thumbnail: 'https://i.ytimg.com/vi/QFo7xQFhqPQ/hqdefault.jpg',
  },
  {
    id: 'Zl74bdMATxs',
    title: 'EN VIVO | Ps. Juan Quinteros | Domingo 13 de Diciembre 2026 | MERS',
    publishedAt: '2026-12-14',
    duration: '2:14:51',
    url: 'https://www.youtube.com/watch?v=Zl74bdMATxs',
    thumbnail: 'https://i.ytimg.com/vi/Zl74bdMATxs/hqdefault.jpg',
  },
  {
    id: '5UyRs2GdOu0',
    title: 'EN VIVO | Hno. Felipe Quinteros | Jueves 10 de Diciembre 2026 | MERS',
    publishedAt: '2026-12-11',
    duration: '1:02:21',
    url: 'https://www.youtube.com/watch?v=5UyRs2GdOu0',
    thumbnail: 'https://i.ytimg.com/vi/5UyRs2GdOu0/hqdefault.jpg',
  },
  {
    id: 'lI9KhDEywf0',
    title: 'EN VIVO | Ps. Genaro Quinteros | Domingo 06 de Diciembre 2026 | MERS',
    publishedAt: '2026-12-07',
    duration: '2:07:31',
    url: 'https://www.youtube.com/watch?v=lI9KhDEywf0',
    thumbnail: 'https://i.ytimg.com/vi/lI9KhDEywf0/hqdefault.jpg',
  },
];

export const DAILY_VERSE_REFERENCES: DailyVerseItem[] = [
  {
    id: 'sal-23-1',
    reference: 'Salmos 23:1',
    version: 'RVR 1960',
    themes: {
      es: 'Cuidado y provisión',
      en: 'Care & provision',
      pt: 'Cuidado e provisão',
      fr: 'Soin et provision',
    },
    reflections: {
      es: 'Recordar quién guía el camino trae serenidad incluso en semanas exigentes o de incertidumbre.',
      en: 'Remembering who leads the path brings calm even through demanding or uncertain weeks.',
      pt: 'Lembrar quem guia o caminho traz serenidade mesmo em semanas difíceis.',
      fr: 'Se souvenir de qui guide le chemin apporte la paix même dans les moments exigeants.',
    },
  },
  {
    id: 'prov-3-5',
    reference: 'Proverbios 3:5',
    version: 'RVR 1960',
    themes: { es: 'Confianza', en: 'Trust', pt: 'Confiança', fr: 'Confiance' },
    reflections: {
      es: 'Cuando no alcanzamos a ver el panorama completo, apoyarnos en Dios ordena las decisiones.',
      en: 'When we cannot see the full picture, leaning on God brings clarity to our decisions.',
      pt: 'Quando não vemos o todo, apoiar-nos em Deus orienta nossas decisões.',
      fr: 'Quand nous ne voyons pas tout, nous appuyer sur Dieu éclaire nos choix.',
    },
  },
  {
    id: 'fil-4-13',
    reference: 'Filipenses 4:13',
    version: 'RVR 1960',
    themes: { es: 'Fortaleza', en: 'Strength', pt: 'Força', fr: 'Force' },
    reflections: {
      es: 'La fuerza para sostener la jornada viene de permanecer unidos a Cristo, no solo de nuestro esfuerzo.',
      en: 'Strength for the journey comes from abiding in Christ, not only from our own effort.',
      pt: 'A força para a caminhada vem de permanecer unido a Cristo.',
      fr: 'La force pour avancer vient de notre lien avec Christ.',
    },
  },
  {
    id: 'jos-1-9',
    reference: 'Josué 1:9',
    version: 'RVR 1960',
    themes: { es: 'Valentía', en: 'Courage', pt: 'Coragem', fr: 'Courage' },
    reflections: {
      es: 'Avanzar con ánimo firme frente a un nuevo desafío es posible sabiendo que no caminamos solos.',
      en: 'Stepping forward with steady courage is possible knowing we never walk alone.',
      pt: 'Seguir com coragem diante de novos desafios é possível sabendo que não estamos sós.',
      fr: 'Avancer avec courage est possible en sachant que nous ne marchons pas seuls.',
    },
  },
  {
    id: 'isa-41-10',
    reference: 'Isaías 41:10',
    version: 'RVR 1960',
    themes: { es: 'Respaldo', en: 'Support', pt: 'Amparo', fr: 'Soutien' },
    reflections: {
      es: 'En medio del cansancio o la preocupación, la presencia de Dios sostiene y afirma el corazón.',
      en: 'In the middle of weariness or worry, God’s presence sustains and steadies the heart.',
      pt: 'Em meio ao cansaço ou preocupação, a presença de Deus sustenta o coração.',
      fr: 'Au milieu de la fatigue ou du souci, la présence de Dieu soutient le cœur.',
    },
  },
  {
    id: 'jn-3-16',
    reference: 'Juan 3:16',
    version: 'RVR 1960',
    themes: {
      es: 'Amor y esperanza',
      en: 'Love & hope',
      pt: 'Amor e esperança',
      fr: 'Amour et espérance',
    },
    reflections: {
      es: 'El corazón del evangelio muestra un amor cercano que abre una oportunidad nueva para todos.',
      en: 'The heart of the gospel reveals a close love that opens a fresh start for everyone.',
      pt: 'O coração do evangelho revela um amor próximo que abre uma nova chance para todos.',
      fr: 'Le cœur de l’Évangile révèle un amour proche qui ouvre un nouveau départ pour tous.',
    },
  },
  {
    id: 'mt-11-28',
    reference: 'Mateo 11:28',
    version: 'RVR 1960',
    themes: { es: 'Descanso', en: 'Rest', pt: 'Descanso', fr: 'Repos' },
    reflections: {
      es: 'Cuando el peso emocional o diario se acumula, acudir a Jesús es un lugar seguro de reposo.',
      en: 'When daily burdens pile up, coming to Jesus is a safe place of rest.',
      pt: 'Quando o peso diário se acumula, buscar Jesus é um lugar seguro de descanso.',
      fr: 'Lorsque les fardeaux s’accumulent, venir à Jésus offre un refuge de repos.',
    },
  },
];

export const INITIAL_BROADCASTS: BroadcastPost[] = [
  {
    id: 'bc-welcome',
    tag: 'Anuncio',
    publishedAt: '2026-12-23',
    likes: 12,
    localized: {
      es: {
        title: 'Canal oficial de difusión MERS',
        body: 'Aquí encontrarás avisos de reuniones, los últimos cultos en YouTube y un espacio para compartir peticiones y agradecimientos.',
      },
      en: {
        title: 'Official MERS broadcast channel',
        body: 'Find meeting notices, the latest YouTube services, and a place to share prayers and thank-you notes.',
      },
      pt: {
        title: 'Canal oficial de transmissão MERS',
        body: 'Aqui você encontra avisos, os últimos cultos no YouTube e um espaço para pedidos de oração e gratidão.',
      },
      fr: {
        title: 'Canal officiel de diffusion MERS',
        body: 'Retrouvez ici les annonces, les derniers cultes sur YouTube et un espace pour vos prières et remerciements.',
      },
    },
  },
  {
    id: 'bc-tue-thu',
    tag: 'Transmisión',
    publishedAt: '2026-12-23',
    likes: 19,
    localized: {
      es: {
        title: 'Horarios de martes y jueves',
        body: 'Los cultos presenciales comienzan a las 19:30 h (7:30 pm) y las transmisiones en vivo a las 20:00 h (8:00 pm) por YouTube @merschile.',
      },
      en: {
        title: 'Tuesday & Thursday schedules',
        body: 'In-person services start at 7:30 PM and livestreams begin at 8:00 PM on YouTube @merschile.',
      },
      pt: {
        title: 'Horários de terça e quinta',
        body: 'Os cultos presenciais começam às 19:30 h e as transmissões ao vivo às 20:00 h pelo YouTube @merschile.',
      },
      fr: {
        title: 'Horaires du mardi et jeudi',
        body: 'Les cultes en présentiel débutent à 19h30 et les directs à 20h00 sur YouTube @merschile.',
      },
    },
  },
];

export function getVerseOfTheDayLocal(date = new Date()): DailyVerseItem {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return DAILY_VERSE_REFERENCES[dayOfYear % DAILY_VERSE_REFERENCES.length];
}

export async function fetchDailyVerse(): Promise<DailyVerseItem> {
  if (!REMOTE_VERSE_API_URL) return getVerseOfTheDayLocal();

  try {
    const response = await fetch(REMOTE_VERSE_API_URL);
    if (!response.ok) return getVerseOfTheDayLocal();
    const data = await response.json();
    if (data?.id && data?.reference) {
      const themeText = String(data.theme ?? 'Palabra del día');
      const reflectionText = String(data.reflection ?? '');
      return {
        id: String(data.id),
        reference: String(data.reference),
        version: 'RVR 1960',
        themes: { es: themeText, en: themeText, pt: themeText, fr: themeText },
        reflections: {
          es: reflectionText,
          en: reflectionText,
          pt: reflectionText,
          fr: reflectionText,
        },
        licensedText: data.licensedText ? String(data.licensedText) : undefined,
      };
    }
    return getVerseOfTheDayLocal();
  } catch {
    return getVerseOfTheDayLocal();
  }
}

export function getRvr1960ReadUrl(reference: string): string {
  return `https://www.biblegateway.com/passage/?search=${encodeURIComponent(reference)}&version=RVR1960`;
}

function decodeXml(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

export async function fetchLatestYouTubeVideos(
  limit = MAX_RECENT_VIDEOS
): Promise<{ videos: VideoItem[]; fromLiveFeed: boolean }> {
  try {
    const response = await fetch(YOUTUBE_RSS_URL);
    if (!response.ok) {
      return { videos: FALLBACK_VIDEOS.slice(0, limit), fromLiveFeed: false };
    }

    const xml = await response.text();
    const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? [];
    const parsed: VideoItem[] = [];

    for (const entry of entries) {
      const id = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1]?.trim();
      const rawTitle = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim();
      const published = entry.match(/<published>([^<]+)<\/published>/)?.[1]?.trim();

      if (!id || !rawTitle) continue;
      if (parsed.some((v) => v.id === id)) continue;

      parsed.push({
        id,
        title: decodeXml(rawTitle),
        publishedAt: published ?? '',
        url: `https://www.youtube.com/watch?v=${id}`,
        thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      });
    }

    parsed.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));

    if (parsed.length === 0) {
      return { videos: FALLBACK_VIDEOS.slice(0, limit), fromLiveFeed: false };
    }

    return { videos: parsed.slice(0, limit), fromLiveFeed: true };
  } catch {
    return { videos: FALLBACK_VIDEOS.slice(0, limit), fromLiveFeed: false };
  }
}

export async function checkYouTubeLiveStatus(): Promise<LiveStatusResult> {
  if (/^[a-zA-Z0-9_-]{11}$/.test(MANUAL_LIVE_VIDEO_ID)) {
    return {
      isLive: true,
      liveVideoId: MANUAL_LIVE_VIDEO_ID,
      liveTitle: 'EN VIVO | MERS Chile',
      checkedOk: true,
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const response = await fetch(YOUTUBE_LIVE_URL, {
      signal: controller.signal,
      headers: {
        'Accept-Language': 'es-CL,es;q=0.9,en;q=0.8',
      },
    });
    if (!response.ok) {
      return { isLive: false, liveVideoId: null, liveTitle: null, checkedOk: false };
    }

    const html = await response.text();
    const hasLiveNow = html.includes('"isLiveNow":true');
    const hasLiveFlag = html.includes('"isLive":true') && !html.includes('"isUpcoming":true');
    const isLive = hasLiveNow || hasLiveFlag;

    if (!isLive) {
      return { isLive: false, liveVideoId: null, liveTitle: null, checkedOk: true };
    }

    const canonicalMatch = html.match(
      /<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})"/
    );
    const idMatch = html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/);

    const liveVideoId = canonicalMatch?.[1] ?? idMatch?.[1] ?? null;
    const rawTitle = titleMatch?.[1] ? decodeXml(titleMatch[1].replace(/\s*-\s*YouTube\s*$/i, '').trim()) : null;

    return {
      isLive: Boolean(liveVideoId),
      liveVideoId,
      liveTitle: rawTitle,
      checkedOk: true,
    };
  } catch {
    return { isLive: false, liveVideoId: null, liveTitle: null, checkedOk: false };
  } finally {
    clearTimeout(timeout);
  }
}

export function formatDateEs(isoDate: string, lang: LanguageCode = 'es'): string {
  const datePart = isoDate.split('T')[0];
  const parts = datePart.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  const monthsByLang: Record<LanguageCode, string[]> = {
    es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
    fr: ['janv', 'févr', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'],
  };
  const idx = Number(month) - 1;
  return `${Number(day)} ${monthsByLang[lang]?.[idx] ?? month} ${year}`;
}

export function formatTimeShort(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
}
// === FICHAS DE LIBROS DE LA BIBLIA ===
export type BibleBookCategory =
  | 'pentateuch'
  | 'history'
  | 'poetry'
  | 'majorProphets'
  | 'minorProphets'
  | 'gospels'
  | 'acts'
  | 'pauline'
  | 'general'
  | 'apocalyptic';

export interface BibleBookInfoEntry {
  category: BibleBookCategory;
  author: Record<LanguageCode, string>;
  date: Record<LanguageCode, string>;
  summary: Record<LanguageCode, string>;
  extraReferences?: Partial<Record<LanguageCode, string[]>>;
}

export interface ResolvedBibleBookInfo {
  bookId: string;
  category: BibleBookCategory;
  categoryLabel: string;
  author: string;
  date: string;
  summary: string;
  bibliography: string[];
}

const loc = (es: string, en: string, pt: string, fr: string): Record<LanguageCode, string> => ({
  es,
  en,
  pt,
  fr,
});

export const CATEGORY_LABELS: Record<BibleBookCategory, Record<LanguageCode, string>> = {
  pentateuch: loc('Pentateuco', 'Pentateuch', 'Pentateuco', 'Pentateuque'),
  history: loc('Libros históricos', 'Historical Books', 'Livros Históricos', 'Livres historiques'),
  poetry: loc('Poéticos y sapienciales', 'Poetry & Wisdom', 'Poéticos e Sapienciais', 'Poétiques et sapientiaux'),
  majorProphets: loc('Profetas mayores', 'Major Prophets', 'Profetas Maiores', 'Grands prophètes'),
  minorProphets: loc('Profetas menores', 'Minor Prophets', 'Profetas Menores', 'Petits prophètes'),
  gospels: loc('Evangelios', 'Gospels', 'Evangelhos', 'Évangiles'),
  acts: loc('Historia de la iglesia', 'Church History', 'História da Igreja', "Histoire de l'Église"),
  pauline: loc('Epístolas paulinas', 'Pauline Epistles', 'Epístolas Paulinas', 'Épîtres pauliniennes'),
  general: loc('Epístolas generales', 'General Epistles', 'Epístolas Gerais', 'Épîtres générales'),
  apocalyptic: loc('Literatura apocalíptica', 'Apocalyptic Literature', 'Literatura Apocalíptica', 'Littérature apocalyptique'),
};

const OT_CORE_BIBLIO: Record<LanguageCode, string[]> = {
  es: [
    'Nuevo Comentario Bíblico: Siglo XXI (eds. D. A. Carson, R. T. France, J. A. Motyer, G. J. Wenham)',
    'Introducción al Antiguo Testamento (R. B. Dillard y T. Longman III)',
    'Diccionario Bíblico Ilustrado Holman',
  ],
  en: [
    'New Bible Commentary (eds. D. A. Carson, R. T. France, J. A. Motyer, G. J. Wenham)',
    'An Introduction to the Old Testament (T. Longman III & R. B. Dillard)',
    'IVP Bible Background Commentary: Old Testament (J. H. Walton, V. H. Matthews & M. W. Chavalas)',
  ],
  pt: [
    'Bíblia de Estudo de Genebra (SBB / Cultura Cristã)',
    'Introdução ao Antigo Testamento (R. B. Dillard e T. Longman III)',
    'Manual Bíblico Halley (H. H. Halley)',
  ],
  fr: [
    "La Bible d'étude Semeur (Excelsis / Bibli'O)",
    'Nouveau Commentaire Biblique (eds. D. A. Carson, R. T. France, J. A. Motyer, G. J. Wenham)',
    'Nouveau Dictionnaire Biblique (Emmaüs)',
  ],
};

const NT_CORE_BIBLIO: Record<LanguageCode, string[]> = {
  es: [
    'Nuevo Comentario Bíblico: Siglo XXI (eds. D. A. Carson, R. T. France, J. A. Motyer, G. J. Wenham)',
    'Introducción al Nuevo Testamento (D. A. Carson y D. J. Moo)',
    'Comentario Bíblico Mundo Hispano',
  ],
  en: [
    'New Bible Commentary (eds. D. A. Carson, R. T. France, J. A. Motyer, G. J. Wenham)',
    'An Introduction to the New Testament (D. A. Carson & D. J. Moo)',
    'IVP Bible Background Commentary: New Testament (C. S. Keener)',
  ],
  pt: [
    'Bíblia de Estudo Aplicação Pessoal (CPAD)',
    'Introdução ao Novo Testamento (D. A. Carson e D. J. Moo)',
    'Comentário Bíblico Vida Nova',
  ],
  fr: [
    "La Bible d'étude Semeur (Excelsis / Bibli'O)",
    'Nouveau Commentaire Biblique (eds. D. A. Carson, R. T. France, J. A. Motyer, G. J. Wenham)',
    'Introduction au Nouveau Testament (D. A. Carson et D. J. Moo)',
  ],
};

export const CATEGORY_BIBLIOGRAPHY: Record<BibleBookCategory, Record<LanguageCode, string[]>> = {
  pentateuch: OT_CORE_BIBLIO,
  history: OT_CORE_BIBLIO,
  poetry: OT_CORE_BIBLIO,
  majorProphets: OT_CORE_BIBLIO,
  minorProphets: OT_CORE_BIBLIO,
  gospels: NT_CORE_BIBLIO,
  acts: NT_CORE_BIBLIO,
  pauline: NT_CORE_BIBLIO,
  general: NT_CORE_BIBLIO,
  apocalyptic: {
    es: [
      ...NT_CORE_BIBLIO.es,
      'Diccionario Bíblico Ilustrado Holman (contexto del imperio romano y simbolismo apocalíptico)',
    ],
    en: [...NT_CORE_BIBLIO.en, 'The Book of Revelation (G. K. Beale)'],
    pt: [...NT_CORE_BIBLIO.pt, 'Bíblia de Estudo de Genebra (SBB / Cultura Cristã)'],
    fr: [...NT_CORE_BIBLIO.fr, 'Nouveau Dictionnaire Biblique (Emmaüs)'],
  },
};

const MOSES_AUTHOR = loc(
  'Tradicionalmente atribuido a Moisés (con posibles ediciones posteriores)',
  'Traditionally attributed to Moses (with possible later editorial additions)',
  'Tradicionalmente atribuído a Moisés (com possíveis edições posteriores)',
  'Traditionnellement attribué à Moïse (avec de possibles ajouts éditoriaux ultérieurs)'
);

const PENTATEUCH_DATE = loc(
  'c. 1445–1405 a. C. (fechas propuestas varían según datación)',
  'c. 1445–1405 BC (proposed dates vary among scholars)',
  'c. 1445–1405 a.C. (datas propostas variam entre estudiosos)',
  'v. 1445–1405 av. J.-C. (dates proposées variables selon les chercheurs)'
);

const ANONYMOUS_AUTHOR = loc('Anónimo', 'Anonymous', 'Anônimo', 'Anonyme');
const PAUL_AUTHOR = loc('Apóstol Pablo', 'Apostle Paul', 'Apóstolo Paulo', 'Apôtre Paul');
const JOHN_AUTHOR = loc(
  'Tradicionalmente atribuido al apóstol Juan',
  'Traditionally attributed to the Apostle John',
  'Tradicionalmente atribuído ao apóstolo João',
  "Traditionnellement attribué à l'apôtre Jean"
);

export const BIBLE_BOOKS_INFO: Record<string, BibleBookInfoEntry> = {
  // === ANTIGUO TESTAMENTO (39) ===
  GEN: { category: 'pentateuch', author: MOSES_AUTHOR, date: PENTATEUCH_DATE, summary: loc('Relata los orígenes de la creación, la caída humana, el diluvio y los patriarcas Abraham, Isaac, Jacob y José, donde nacen las promesas del pacto.', 'Recounts the origins of creation, the fall, the flood, and the patriarchs Abraham, Isaac, Jacob, and Joseph, where the covenant promises begin.', 'Relata as origens da criação, a queda humana, o dilúvio e os patriarcas Abraão, Isaque, Jacó e José, onde nascem as promessas da aliança.', "Relate les origines de la création, la chute, le déluge et les patriarches Abraham, Isaac, Jacob et Joseph, où naissent les promesses de l'alliance.") },
  EXO: { category: 'pentateuch', author: MOSES_AUTHOR, date: PENTATEUCH_DATE, summary: loc('Narra la liberación de Israel de Egipto, el paso del Mar Rojo, la entrega de la Ley en el Sinaí y la construcción del tabernáculo.', 'Narrates the deliverance of Israel from Egypt, the crossing of the Red Sea, the giving of the Law at Sinai, and the building of the tabernacle.', 'Narra a libertação de Israel do Egito, a travessia do Mar Vermelho, a entrega da Lei no Sinai e a construção do tabernáculo.', "Raconte la délivrance d'Israël hors d'Égypte, la traversée de la mer Rouge, le don de la Loi au Sinaï et la construction du tabernacle.") },
  LEV: { category: 'pentateuch', author: MOSES_AUTHOR, date: PENTATEUCH_DATE, summary: loc('Establece leyes sobre sacrificios, sacerdocio, pureza y santidad para que un pueblo redimido habite en comunión con un Dios santo.', 'Sets out laws on sacrifices, priesthood, purity, and holiness so a redeemed people can live in fellowship with a holy God.', 'Estabelece leis sobre sacrifícios, sacerdócio, pureza e santidade para que um povo redimido viva em comunhão com um Deus santo.', 'Établit des lois sur les sacrifices, le sacerdoce, la pureté et la sainteté afin qu’un peuple racheté vive en communion avec un Dieu saint.') },
  NUM: { category: 'pentateuch', author: MOSES_AUTHOR, date: PENTATEUCH_DATE, summary: loc('Registra los censos y los cuarenta años de peregrinación por el desierto desde el Sinaí hasta Moab, marcando la rebelión humana y la fidelidad divina.', 'Records the censuses and forty years of wilderness wandering from Sinai to Moab, contrasting human rebellion with divine faithfulness.', 'Registra os censos e os quarenta anos de peregrinação no deserto desde o Sinai até Moabe, contrastando a rebeldia humana com a fidelidade divina.', 'Relate les recensements et les quarante années au désert depuis le Sinaï jusqu’à Moab, opposant la rébellion humaine à la fidélité divine.') },
  DEU: { category: 'pentateuch', author: MOSES_AUTHOR, date: loc('c. 1406–1405 a. C.', 'c. 1406–1405 BC', 'c. 1406–1405 a.C.', 'v. 1406–1405 av. J.-C.'), summary: loc('Recoge los discursos finales de Moisés renovando el pacto con la nueva generación antes de entrar en la tierra prometida.', 'Gathers Moses’ final speeches renewing the covenant with the new generation before entering the promised land.', 'Reúne os discursos finais de Moisés renovando a aliança com a nova geração antes de entrar na terra prometida.', 'Rassemble les derniers discours de Moïse renouvelant l’alliance avec la nouvelle génération avant l’entrée en terre promise.') },
  JOS: { category: 'history', author: loc('Tradicionalmente atribuido a Josué (anónimo en el texto)', 'Traditionally attributed to Joshua (anonymous in the text)', 'Tradicionalmente atribuído a Josué (anônimo no texto)', 'Traditionnellement attribué à Josué (anonyme dans le texte)'), date: loc('c. 1400–1370 a. C. (compilación posterior posible)', 'c. 1400–1370 BC (later compilation possible)', 'c. 1400–1370 a.C. (compilação posterior possível)', 'v. 1400–1370 av. J.-C. (compilation ultérieure possible)'), summary: loc('Describe la entrada en Canaán, la conquista parcial de la tierra, su reparto entre las tribus y el llamado final a servir fielmente a Dios.', 'Describes the entry into Canaan, the conquest and division of the land among the tribes, and Joshua’s final call to serve God faithfully.', 'Descreve a entrada em Canaã, a conquista e divisão da terra entre as tribos e o apelo final de Josué para servir fielmente a Deus.', 'Décrit l’entrée en Canaan, la conquête et le partage du pays entre les tribus, ainsi que l’appel final à servir Dieu fidèlement.') },
  JDG: { category: 'history', author: loc('Anónimo (tradicionalmente atribuido a Samuel)', 'Anonymous (traditionally attributed to Samuel)', 'Anônimo (tradicionalmente atribuído a Samuel)', 'Anonyme (traditionnellement attribué à Samuel)'), date: loc('c. 1050–1000 a. C.', 'c. 1050–1000 BC', 'c. 1050–1000 a.C.', 'v. 1050–1000 av. J.-C.'), summary: loc('Muestra los ciclos reiterados de apostasía, opresión, clamor y liberación en Israel bajo líderes carismáticos antes de la monarquía.', 'Shows repeated cycles of apostasy, oppression, crying out, and deliverance in Israel under charismatic leaders before the monarchy.', 'Mostra os ciclos repetidos de apostasia, opressão, clamor e libertação em Israel sob líderes carismáticos antes da monarquia.', 'Montre les cycles répétés d’apostasie, d’oppression, de cri vers Dieu et de délivrance sous les juges avant la monarchie.') },
  RUT: { category: 'history', author: ANONYMOUS_AUTHOR, date: loc('c. 1010–930 a. C. (fechamiento debatido)', 'c. 1010–930 BC (date debated)', 'c. 1010–930 a.C. (data debatida)', 'v. 1010–930 av. J.-C. (datation débattue)'), summary: loc('Relata la lealtad de Rut la moabita hacia Noemí y su redención por Booz, conectando una historia cotidiana con el linaje del rey David.', 'Tells of Ruth the Moabite’s loyalty to Naomi and her redemption by Boaz, linking an everyday story to the lineage of King David.', 'Relata a lealdade de Rute, a moabita, a Noemi e sua redenção por Boaz, conectando uma história cotidiana à linhagem do rei Davi.', 'Raconte la loyauté de Ruth la Moabite envers Naomi et son rachat par Booz, reliant une histoire ordinaire à la lignée du roi David.') },
  '1SA': { category: 'history', author: loc('Anónimo (asociado a Samuel, Natán y Gad)', 'Anonymous (associated with Samuel, Nathan, and Gad)', 'Anônimo (associado a Samuel, Natã e Gade)', 'Anonyme (associé à Samuel, Nathan et Gad)'), date: loc('c. 930 a. C. en adelante', 'c. 930 BC onwards', 'c. 930 a.C. em diante', 'v. 930 av. J.-C. et après'), summary: loc('Abarca la transición de los jueces a la monarquía en Israel a través del ministerio de Samuel, el reinado de Saúl y el ascenso de David.', 'Covers Israel’s transition from judges to monarchy through Samuel’s ministry, Saul’s reign, and David’s rise.', 'Abrange a transição dos juízes para a monarquia em Israel através do ministério de Samuel, do reinado de Saul e da ascensão de Davi.', 'Couvre la transition des juges à la monarchie à travers le ministère de Samuel, le règne de Saül et l’ascension de David.') },
  '2SA': { category: 'history', author: loc('Anónimo (tradición ligada a Natán y Gad)', 'Anonymous (tradition linked to Nathan and Gad)', 'Anônimo (tradição ligada a Natã e Gade)', 'Anonyme (tradition liée à Nathan et Gad)'), date: loc('c. 930 a. C. en adelante', 'c. 930 BC onwards', 'c. 930 a.C. em diante', 'v. 930 av. J.-C. et après'), summary: loc('Narra el reinado de David, el pacto eterno prometido a su casa, su pecado con Betsabé y las tensiones familiares que marcaron su gobierno.', 'Narrates David’s reign, the everlasting covenant promised to his house, his sin with Bathsheba, and the family conflicts that shaped his rule.', 'Narra o reinado de Davi, a aliança eterna prometida à sua casa, seu pecado com Bate-Seba e as tensões familiares que marcaram seu governo.', 'Raconte le règne de David, l’alliance éternelle promise à sa maison, son péché avec Bath-Chéba et les tensions familiales de son règne.') },
  '1KI': { category: 'history', author: loc('Anónimo (tradicionalmente asociado a Jeremías)', 'Anonymous (traditionally associated with Jeremiah)', 'Anônimo (tradicionalmente associado a Jeremias)', 'Anonyme (traditionnellement associé à Jérémie)'), date: loc('c. 560–540 a. C. (compilación final)', 'c. 560–540 BC (final compilation)', 'c. 560–540 a.C. (compilação final)', 'v. 560–540 av. J.-C. (compilation finale)'), summary: loc('Cuenta el reinado de Salomón, la construcción del templo, la división en dos reinos (Israel y Judá) y el inicio del ministerio de Elías.', 'Tells of Solomon’s reign, the building of the temple, the division into two kingdoms (Israel and Judah), and the start of Elijah’s ministry.', 'Conta o reinado de Salomão, a construção do templo, a divisão em dois reinos (Israel e Judá) e o início do ministério de Elias.', 'Raconte le règne de Salomon, la construction du temple, la division en deux royaumes (Israël et Juda) et le début du ministère d’Élie.') },
  '2KI': { category: 'history', author: loc('Anónimo (tradicionalmente asociado a Jeremías)', 'Anonymous (traditionally associated with Jeremiah)', 'Anônimo (tradicionalmente associado a Jeremias)', 'Anonyme (traditionnellement associé à Jérémie)'), date: loc('c. 560–540 a. C.', 'c. 560–540 BC', 'c. 560–540 a.C.', 'v. 560–540 av. J.-C.'), summary: loc('Continúa la historia de ambos reinos desde Elías y Eliseo hasta la caída de Samaria ante Asiria y la destrucción de Jerusalén por Babilonia.', 'Continues the history of both kingdoms from Elijah and Elisha through Samaria’s fall to Assyria and Jerusalem’s destruction by Babylon.', 'Continua a história de ambos os reinos desde Elias e Eliseu até a queda de Samaria diante da Assíria e a destruição de Jerusalém pela Babilônia.', 'Poursuit l’histoire des deux royaumes d’Élie et Élisée jusqu’à la chute de Samarie devant l’Assyrie et la ruine de Jérusalem par Babylone.') },
  '1CH': { category: 'history', author: loc('Anónimo (tradicionalmente atribuido a Esdras)', 'Anonymous (traditionally attributed to Ezra)', 'Anônimo (tradicionalmente atribuído a Esdras)', 'Anonyme (traditionnellement attribué à Esdras)'), date: loc('c. 450–400 a. C.', 'c. 450–400 BC', 'c. 450–400 a.C.', 'v. 450–400 av. J.-C.'), summary: loc('Traza genealogías desde Adán hasta el exilio y presenta el reinado de David con énfasis en el culto, los levitas y la preparación del templo.', 'Traces genealogies from Adam to the exile and presents David’s reign with emphasis on worship, the Levites, and temple preparations.', 'Traça genealogias desde Adão até o exílio e apresenta o reinado de Davi com ênfase no culto, nos levitas e na preparação do templo.', 'Trace les généalogies d’Adam à l’exil et présente le règne de David en soulignant le culte, les lévites et la préparation du temple.') },
  '2CH': { category: 'history', author: loc('Anónimo (tradicionalmente atribuido a Esdras)', 'Anonymous (traditionally attributed to Ezra)', 'Anônimo (tradicionalmente atribuído a Esdras)', 'Anonyme (traditionnellement attribué à Esdras)'), date: loc('c. 450–400 a. C.', 'c. 450–400 BC', 'c. 450–400 a.C.', 'v. 450–400 av. J.-C.'), summary: loc('Revisa los reinados de Salomón y Judá destacando la fidelidad al templo, las reformas espirituales, el exilio y el decreto de Ciro para volver.', 'Reviews the reigns of Solomon and Judah highlighting faithfulness to the temple, spiritual reforms, the exile, and Cyrus’s decree to return.', 'Revisa os reinados de Salomão e Judá destacando a fidelidade ao templo, as reformas espirituais, o exílio e o decreto de Ciro para retornar.', 'Retrace les règnes de Salomon et de Juda en mettant en lumière la fidélité au temple, les réformes, l’exil et le décret de Cyrus.') },
  EZR: { category: 'history', author: loc('Anónimo (tradicionalmente atribuido a Esdras)', 'Anonymous (traditionally attributed to Ezra)', 'Anônimo (tradicionalmente atribuído a Esdras)', 'Anonyme (traditionnellement attribué à Esdras)'), date: loc('c. 440–400 a. C.', 'c. 440–400 BC', 'c. 440–400 a.C.', 'v. 440–400 av. J.-C.'), summary: loc('Relata el regreso de los exiliados desde Babilonia, la reconstrucción del templo y la reforma espiritual dirigida por el escriba Esdras.', 'Recounts the exiles’ return from Babylon, the rebuilding of the temple, and the spiritual renewal led by Ezra the scribe.', 'Relata o retorno dos exilados da Babilônia, a reconstrução do templo e a reforma espiritual conduzida pelo escriba Esdras.', 'Raconte le retour des exilés de Babylone, la reconstruction du temple et la réforme spirituelle conduite par le scribe Esdras.') },
  NEH: { category: 'history', author: loc('Nehemías (con secciones compiladas por un editor)', 'Nehemiah (with sections compiled by an editor)', 'Neemias (com seções compiladas por um editor)', 'Néhémie (avec sections compilées par un éditeur)'), date: loc('c. 430–400 a. C.', 'c. 430–400 BC', 'c. 430–400 a.C.', 'v. 430–400 av. J.-C.'), summary: loc('Narra la reedificación de las murallas de Jerusalén pese a la oposición y la renovación pública del pacto junto con Esdras.', 'Narrates the rebuilding of Jerusalem’s walls despite opposition and the public renewal of the covenant alongside Ezra.', 'Narra a reedificação dos muros de Jerusalém apesar da oposição e a renovação pública da aliança ao lado de Esdras.', 'Raconte la reconstruction des murailles de Jérusalem malgré l’opposition et le renouvellement public de l’alliance avec Esdras.') },
  EST: { category: 'history', author: ANONYMOUS_AUTHOR, date: loc('c. 460–400 a. C.', 'c. 460–400 BC', 'c. 460–400 a.C.', 'v. 460–400 av. J.-C.'), summary: loc('Muestra cómo la providencia de Dios protege al pueblo judío en Persia mediante el coraje de Ester y Mardoqueo, origen de la fiesta de Purim.', 'Shows how God’s providence preserves the Jewish people in Persia through the courage of Esther and Mordecai, founding the feast of Purim.', 'Mostra como a providência de Deus protege o povo judeu na Pérsia por meio da coragem de Ester e Mardoqueu, origem da festa de Purim.', 'Montre comment la providence de Dieu protège le peuple juif en Perse grâce au courage d’Esther et de Mardochée, à l’origine de Pourim.') },
  JOB: { category: 'poetry', author: ANONYMOUS_AUTHOR, date: loc('Fecha incierta (escenario patriarcal; redacción posterior posible)', 'Uncertain date (patriarchal setting; later composition possible)', 'Data incerta (cenário patriarcal; redação posterior possível)', 'Date incertaine (cadre patriarcal ; rédaction ultérieure possible)'), summary: loc('Explora poéticamente el sufrimiento del justo, los límites de la sabiduría humana y la soberanía incomprensible pero fiel de Dios.', 'Poetically explores the suffering of the righteous, the limits of human wisdom, and the sovereign yet faithful mystery of God.', 'Explora poeticamente o sofrimento do justo, os limites da sabedoria humana e a soberania insondável porém fiel de Deus.', 'Explore poétiquement la souffrance du juste, les limites de la sagesse humaine et la souveraineté mystérieuse mais fidèle de Dieu.') },
  PSA: { category: 'poetry', author: loc('David, Asaf, hijos de Coré, Salomón, Moisés y otros', 'David, Asaph, Sons of Korah, Solomon, Moses, and others', 'Davi, Asafe, filhos de Corá, Salomão, Moisés e outros', 'David, Asaph, fils de Qoré, Salomon, Moïse et autres'), date: loc('c. 1400–450 a. C. (compilación en 5 libros)', 'c. 1400–450 BC (compiled in 5 books)', 'c. 1400–450 a.C. (compilado em 5 livros)', 'v. 1400–450 av. J.-C. (compilé en 5 livres)'), summary: loc('El himnario y devocionario de Israel: reúne alabanzas, lamentos, súplicas, sabiduría y cantos reales que expresan toda emoción ante Dios.', 'Israel’s songbook and prayerbook, gathering praise, lament, petition, wisdom, and royal psalms voicing every human emotion before God.', 'O hinário e devocionário de Israel: reúne louvores, lamentos, súplicas, sabedoria e cânticos reais que expressam toda emoção diante de Deus.', 'Le recueil de chants et de prières d’Israël : louanges, lamentations, supplications, sagesse et psaumes royaux devant Dieu.') },
  PRO: { category: 'poetry', author: loc('Mayormente Salomón, junto con Agur y Lemuel', 'Primarily Solomon, along with Agur and Lemuel', 'Principalmente Salomão, além de Agur e Lemuel', 'Principalement Salomon, ainsi qu’Agour et Lémouel'), date: loc('c. 970–700 a. C.', 'c. 970–700 BC', 'c. 970–700 a.C.', 'v. 970–700 av. J.-C.'), summary: loc('Ofrece dichos prácticos y poemas que llaman a vivir con sabiduría, justicia, dominio propio y temor reverente del Señor.', 'Offers practical sayings and poems calling readers to live with wisdom, justice, self-control, and the fear of the Lord.', 'Oferece ditos práticos e poemas que chamam a viver com sabedoria, justiça, domínio próprio e temor do Senhor.', 'Propose des maximes pratiques et des poèmes appelant à vivre dans la sagesse, la justice, la maîtrise de soi et la crainte de l’Éternel.') },
  ECC: { category: 'poetry', author: loc('Qohelet ("el Predicador"), asociado tradicionalmente a Salomón', 'Qoheleth ("the Teacher"), traditionally linked to Solomon', 'Qohelet ("o Pregador"), tradicionalmente ligado a Salomão', 'Qohéleth (« l’Ecclésiaste »), traditionnellement lié à Salomon'), date: loc('c. 935 a. C. o periodo postexílico según expertos', 'c. 935 BC or post-exilic period depending on scholars', 'c. 935 a.C. ou período pós-exílico segundo estudiosos', 'v. 935 av. J.-C. ou époque postexilique selon les chercheurs'), summary: loc('Examina con franqueza lo fugaz de la vida "bajo el sol" para concluir que el sentido pleno se halla al disfrutar cada día temiendo a Dios.', 'Candidly examines the fleeting nature of life "under the sun," concluding that lasting meaning lies in fearing God and receiving life as a gift.', 'Examina com franqueza a brevidade da vida "debaixo do sol", concluindo que o sentido pleno está em temer a Deus e viver cada dia como dom.', 'Examine avec franchise la fugacité de la vie « sous le soleil » et conclut que le vrai sens réside dans la crainte de Dieu.') },
  SNG: { category: 'poetry', author: loc('Tradicionalmente atribuido a Salomón', 'Traditionally attributed to Solomon', 'Tradicionalmente atribuído a Salomão', 'Traditionnellement attribué à Salomon'), date: loc('c. 965 a. C. (compilación posterior debatida)', 'c. 965 BC (later compilation debated)', 'c. 965 a.C. (compilação posterior debatida)', 'v. 965 av. J.-C. (compilation ultérieure débattue)'), summary: loc('Colección de poemas líricos que celebra la belleza, el deseo y la fidelidad del amor conyugal como reflejo del amor de Dios.', 'A collection of lyric love poems celebrating the beauty, delight, and faithfulness of marital love.', 'Coleção de poemas líricos que celebra a beleza, o afeto e a fidelidade do amor conjugal.', 'Recueil de poèmes lyriques célébrant la beauté, le désir et la fidélité de l’amour conjugal.') },
  ISA: { category: 'majorProphets', author: loc('Isaías hijo de Amoz (con debate sobre unidad/edición)', 'Isaiah son of Amoz (with scholarly debate on compilation)', 'Isaías filho de Amoz (com debate sobre unidade/edição)', 'Ésaïe fils d’Amots (avec débat sur l’unité rédactionnelle)'), date: loc('c. 740–681 a. C. (y alcance hacia el exilio)', 'c. 740–681 BC (with sections addressing the exile)', 'c. 740–681 a.C. (com seções voltadas ao exílio)', 'v. 740–681 av. J.-C. (avec des sections visant l’exil)'), summary: loc('Anuncia juicio contra el pecado de Judá y las naciones, pero promete restauración, el Siervo sufriente y cielos nuevos y tierra nueva.', 'Proclaims judgment against Judah and the nations while promising restoration, the Suffering Servant, and a new heaven and new earth.', 'Anuncia juízo contra o pecado de Judá e das nações, mas promete restauração, o Servo sofredor e novos céus e nova terra.', 'Annonce le jugement contre Juda et les nations, tout en promettant la restauration, le Serviteur souffrant et de nouveaux cieux et une nouvelle terre.') },
  JER: { category: 'majorProphets', author: loc('Jeremías (registrado con ayuda de su escriba Baruc)', 'Jeremiah (recorded with help from his scribe Baruch)', 'Jeremias (registrado com auxílio do escriba Baruque)', 'Jérémie (consigné avec l’aide de son scribe Baruc)'), date: loc('c. 627–580 a. C.', 'c. 627–580 BC', 'c. 627–580 a.C.', 'v. 627–580 av. J.-C.'), summary: loc('Advierte durante décadas la caída inevitable de Jerusalén y anuncia en medio del dolor la promesa de un nuevo pacto escrito en el corazón.', 'Warns for decades of Jerusalem’s coming fall and proclaims amid sorrow the promise of a new covenant written on the heart.', 'Adverte por décadas sobre a queda iminente de Jerusalém e anuncia, em meio à dor, uma nova aliança escrita no coração.', 'Avertit pendant des décennies de la chute de Jérusalem et annonce, au cœur de la douleur, une nouvelle alliance écrite dans le cœur.') },
  LAM: { category: 'majorProphets', author: loc('Anónimo (tradicionalmente atribuido a Jeremías)', 'Anonymous (traditionally attributed to Jeremiah)', 'Anônimo (tradicionalmente atribuído a Jeremias)', 'Anonyme (traditionnellement attribué à Jérémie)'), date: loc('c. 586–570 a. C.', 'c. 586–570 BC', 'c. 586–570 a.C.', 'v. 586–570 av. J.-C.'), summary: loc('Cinco poemas acrósticos de duelo tras la destrucción de Jerusalén que sostienen la esperanza en la misericordia renovada cada mañana.', 'Five acrostic poems mourning Jerusalem’s destruction while clinging to God’s mercies, which are new every morning.', 'Cinco poemas acrósticos de luto após a destruição de Jerusalém que sustentam a esperança nas misericórdias renovadas cada manhã.', 'Cinq poèmes acrostiches pleurant la destruction de Jérusalem tout en s’accrochant aux compassions de Dieu renouvelées chaque matin.') },
  EZK: { category: 'majorProphets', author: loc('Profeta y sacerdote Ezequiel', 'Ezekiel the prophet and priest', 'Profeta e sacerdote Ezequiel', 'Ézéchiel, prophète et prêtre'), date: loc('c. 593–571 a. C.', 'c. 593–571 BC', 'c. 593–571 a.C.', 'v. 593–571 av. J.-C.'), summary: loc('Desde el exilio en Babilonia presenta visiones impactantes sobre la gloria de Dios, el juicio de Jerusalén y la promesa de un corazón nuevo y un templo restaurado.', 'From exile in Babylon, presents vivid visions of God’s glory, Jerusalem’s judgment, and the promise of a new heart and restored temple.', 'Do exílio na Babilônia apresenta visões impactantes da glória de Deus, do juízo sobre Jerusalém e da promessa de um novo coração e templo restaurado.', 'Depuis l’exil à Babylone, il livre des visions saisissantes de la gloire de Dieu, du jugement de Jérusalem et d’un cœur nouveau.') },
  DAN: { category: 'majorProphets', author: loc('Tradicionalmente atribuido a Daniel (compilación discutida)', 'Traditionally attributed to Daniel (date/compilation debated)', 'Tradicionalmente atribuído a Daniel (data/compilação debatida)', 'Traditionnellement attribué à Daniel (datation débattue)'), date: loc('c. 536–530 a. C. (algunos estudiosos proponen s. II a. C.)', 'c. 536–530 BC (some scholars propose 2nd century BC)', 'c. 536–530 a.C. (alguns estudiosos propõem séc. II a.C.)', 'v. 536–530 av. J.-C. (certains chercheurs proposent le IIe s. av. J.-C.)'), summary: loc('Combina relatos de fidelidad bajo imperios extranjeros y visiones apocalípticas que aseguran que el reino de Dios prevalecerá para siempre.', 'Combines stories of faithfulness under foreign empires with apocalyptic visions assuring that God’s kingdom will endure forever.', 'Combina relatos de fidelidade sob impérios estrangeiros e visões apocalípticas garantindo que o reino de Deus prevalecerá para sempre.', 'Mêle récits de fidélité sous des empires étrangers et visions apocalyptiques assurant que le royaume de Dieu subsistera à jamais.') },
  HOS: { category: 'minorProphets', author: loc('Profeta Oseas', 'Prophet Hosea', 'Profeta Oseias', 'Prophète Osée'), date: loc('c. 755–715 a. C.', 'c. 755–715 BC', 'c. 755–715 a.C.', 'v. 755–715 av. J.-C.'), summary: loc('Usa la metáfora del matrimonio de Oseas con Gomer para exponer la infidelidad de Israel y el amor redentor e insistente de Dios.', 'Uses Hosea’s marriage to Gomer to portray Israel’s unfaithfulness alongside God’s relentless, redeeming love.', 'Usa a metáfora do casamento de Oseias com Gômer para expor a infidelidade de Israel e o amor redentor e perseverante de Deus.', 'Utilise le mariage d’Osée avec Gomer pour exposer l’infidélité d’Israël et l’amour rédempteur et tenace de Dieu.') },
  JOL: { category: 'minorProphets', author: loc('Profeta Joel', 'Prophet Joel', 'Profeta Joel', 'Prophète Joël'), date: loc('Fecha debatida (entre s. IX y s. V a. C.)', 'Date debated (between 9th and 5th centuries BC)', 'Data debatida (entre séc. IX e V a.C.)', 'Date débattue (entre le IXe et le Ve s. av. J.-C.)'), summary: loc('A partir de una plaga de langostas llama al arrepentimiento y anuncia el Día del Señor y el derramamiento del Espíritu sobre toda carne.', 'Uses a locust plague to call the people to repentance, announcing the Day of the Lord and the outpouring of the Spirit on all people.', 'A partir de uma praga de gafanhotos chama ao arrependimento, anunciando o Dia do Senhor e o derramamento do Espírito sobre toda carne.', 'À partir d’une invasion de sauterelles, appelle à la repentance et annonce le Jour de l’Éternel et l’effusion de l’Esprit.') },
  AMO: { category: 'minorProphets', author: loc('Amós, pastor y cultivador de Tecoa', 'Amos, shepherd and farmer from Tekoa', 'Amós, pastor e agricultor de Tecoa', 'Amos, berger de Teqoa'), date: loc('c. 760–750 a. C.', 'c. 760–750 BC', 'c. 760–750 a.C.', 'v. 760–750 av. J.-C.'), summary: loc('Denuncia la injusticia social y la hipocresía religiosa del reino del norte, exigiendo que la justicia corra como río impetuoso.', 'Confronts social injustice and religious hypocrisy in the northern kingdom, calling for justice to roll down like waters.', 'Denuncia a injustiça social e a hipocrisia religiosa no reino do norte, clamando para que a justiça corra como um rio contínuo.', 'Dénonce l’injustice sociale et l’hypocrisie religieuse du royaume du Nord, réclamant que la justice coule comme un torrent.') },
  OBA: { category: 'minorProphets', author: loc('Profeta Abdías', 'Prophet Obadiah', 'Profeta Obadias', 'Prophète Abdias'), date: loc('c. 586–550 a. C. (fechamiento debatido)', 'c. 586–550 BC (date debated)', 'c. 586–550 a.C. (data debatida)', 'v. 586–550 av. J.-C. (datation débattue)'), summary: loc('El libro más breve del Antiguo Testamento: anuncia juicio contra el orgullo de Edom y la restauración final bajo el reino del Señor.', 'The shortest Old Testament book, pronouncing judgment on Edom’s pride and promising restoration under the Lord’s kingdom.', 'O menor livro do Antigo Testamento: anuncia juízo contra o orgulho de Edom e a restauração final sob o reino do Senhor.', 'Le plus court livre de l’Ancien Testament : il juge l’orgueil d’Édom et promet la restauration sous le règne de l’Éternel.') },
  JON: { category: 'minorProphets', author: loc('Anónimo (acerca del profeta Jonás)', 'Anonymous (about the prophet Jonah)', 'Anônimo (acerca do profeta Jonas)', 'Anonyme (à propos du prophète Jonas)'), date: loc('c. 760 a. C. (composición posterior posible)', 'c. 760 BC (later composition possible)', 'c. 760 a.C. (composição posterior possível)', 'v. 760 av. J.-C. (rédaction ultérieure possible)'), summary: loc('Narra la huida y obediencia reacia de Jonás en Nínive para revelar que la compasión de Dios alcanza incluso a los pueblos enemigos.', 'Tells of Jonah’s flight and reluctant preaching in Nineveh to reveal that God’s compassion extends even to Israel’s enemies.', 'Narra a fuga e a obediência relutante de Jonas em Nínive para revelar que a compaixão de Deus alcança até povos inimigos.', 'Raconte la fuite et l’obéissance réticente de Jonas à Ninive afin de révéler que la compassion de Dieu atteint même les nations ennemies.') },
  MIC: { category: 'minorProphets', author: loc('Miqueas de Moreset', 'Micah of Moresheth', 'Miqueias de Moresete', 'Michée de Morésheth'), date: loc('c. 735–700 a. C.', 'c. 735–700 BC', 'c. 735–700 a.C.', 'v. 735–700 av. J.-C.'), summary: loc('Alterna juicios contra líderes corruptos con promesas de paz y un gobernante nacido en Belén, resumiendo lo que Dios pide: justicia, misericordia y humildad.', 'Alternates judgment against corrupt leaders with promises of peace and a ruler from Bethlehem, summarizing God’s call to justice, mercy, and humility.', 'Alterna juízos contra líderes corruptos com promesas de paz e um governante de Belém, resumindo o chamado à justiça, misericórdia e humildade.', 'Alterne jugements contre des chefs corrompus et promesses de paix, annonçant le souverain né à Bethléem : justice, bonté et humilité.') },
  NAM: { category: 'minorProphets', author: loc('Nahúm de Elcos', 'Nahum of Elkosh', 'Naum de Elcos', 'Nahoum d’Elqosh'), date: loc('c. 663–612 a. C.', 'c. 663–612 BC', 'c. 663–612 a.C.', 'v. 663–612 av. J.-C.'), summary: loc('Declara el fin justo de Nínive, capital asiria opresora, trayendo consuelo al pueblo de Judá al reafirmar que Dios es refugio y juez.', 'Declares the righteous downfall of oppressive Nineveh, comforting Judah by affirming that God is both refuge and just judge.', 'Declara o fim justo de Nínive, capital assíria opressora, consolando Judá ao reafirmar que Deus é refúgio e justo juiz.', 'Proclame la chute juste de Ninive, capitale assyrienne oppressive, consolant Juda en rappelant que Dieu est refuge et juge.') },
  HAB: { category: 'minorProphets', author: loc('Profeta Habacuc', 'Prophet Habakkuk', 'Profeta Habacuque', 'Prophète Habacuc'), date: loc('c. 608–598 a. C.', 'c. 608–598 BC', 'c. 608–598 a.C.', 'v. 608–598 av. J.-C.'), summary: loc('Diálogo sincero con Dios frente a la injusticia y el avance babilónico que culmina en confianza: "el justo por su fe vivirá".', 'An honest dialogue with God amid injustice and Babylon’s rise, ending in trusting praise: "the righteous shall live by faith."', 'Diálogo sincero com Deus diante da injustiça e do avanço babilônico que culmina em confiança: "o justo viverá pela sua fé".', 'Dialogue sincère avec Dieu face à l’injustice et à la montée de Babylone, culminant dans la foi : « le juste vivra par sa foi ».') },
  ZEP: { category: 'minorProphets', author: loc('Profeta Sofonías', 'Prophet Zephaniah', 'Profeta Sofonias', 'Prophète Sophonie'), date: loc('c. 640–621 a. C.', 'c. 640–621 BC', 'c. 640–621 a.C.', 'v. 640–621 av. J.-C.'), summary: loc('Advierte sobre el Día del Señor como juicio purificador sobre Judá y las naciones, pero cierra con un canto sobre el gozo de Dios al restaurar a un remanente.', 'Warns of the Day of the Lord as refining judgment over Judah and the nations, ending with a song of God rejoicing over a restored remnant.', 'Adverte sobre o Dia do Senhor como juízo purificador sobre Judá e as nações, encerrando com um cântico da alegria de Deus ao restaurar o remanescente.', 'Avertit du Jour de l’Éternel comme jugement purificateur sur Juda et les nations, avant de célébrer la joie de Dieu restaurant un reste.') },
  HAG: { category: 'minorProphets', author: loc('Profeta Hageo', 'Prophet Haggai', 'Profeta Ageu', 'Prophète Aggée'), date: loc('520 a. C.', '520 BC', '520 a.C.', '520 av. J.-C.'), summary: loc('Exhorta a los repatriados de Babilonia a priorizar la reconstrucción del templo, prometiendo la presencia y gloria futura de Dios.', 'Urges returning exiles to prioritize rebuilding the temple, promising God’s abiding presence and greater future glory.', 'Exorta os repatriados da Babilônia a priorizar a reconstrução do templo, prometendo a presença e a glória futura de Deus.', 'Exhorte les rapatriés de Babylone à donner la priorité à la reconstruction du temple, en promettant la présence et la gloire de Dieu.') },
  ZEC: { category: 'minorProphets', author: loc('Profeta Zacarías', 'Prophet Zechariah', 'Profeta Zacarias', 'Prophète Zacharie'), date: loc('c. 520–480 a. C.', 'c. 520–480 BC', 'c. 520–480 a.C.', 'v. 520–480 av. J.-C.'), summary: loc('Alienta la restauración de Jerusalén mediante ocho visiones nocturnas y oráculos mesiánicos sobre el rey humilde y el reino venidero.', 'Encourages Jerusalem’s renewal through eight night visions and messianic oracles pointing to the humble king and coming kingdom.', 'Encoraja a restauração de Jerusalém por meio de oito visões noturnas e oráculos messiânicos sobre o rei humilde e o reino vindouro.', 'Encourage le relèvement de Jérusalem par huit visions nocturnes et des oracles messianiques annonçant le roi humble et son règne.') },
  MAL: { category: 'minorProphets', author: loc('Profeta Malaquías', 'Prophet Malachi', 'Profeta Malaquias', 'Prophète Malachie'), date: loc('c. 450–430 a. C.', 'c. 450–430 BC', 'c. 450–430 a.C.', 'v. 450–430 av. J.-C.'), summary: loc('Confronta la apatía espiritual tras el regreso del exilio mediante seis disputas y anuncia al mensajero que preparará el camino del Señor.', 'Confronts spiritual apathy after the exile through six disputations and promises the messenger who will prepare the Lord’s way.', 'Confronta a apatia espiritual pós-exílica por meio de seis disputas e anuncia o mensageiro que preparará o caminho do Senhor.', 'Confronte l’apathie spirituelle après l’exil au travers de six controverses et annonce le messager qui préparera le chemin du Seigneur.') },
  // === NUEVO TESTAMENTO (27) ===
  MAT: { category: 'gospels', author: loc('Tradicionalmente atribuido al apóstol Mateo (Leví)', 'Traditionally attributed to Matthew the apostle', 'Tradicionalmente atribuído ao apóstolo Mateus', 'Traditionnellement attribué à l’apôtre Matthieu'), date: loc('c. 55–70 d. C.', 'c. AD 55–70', 'c. 55–70 d.C.', 'v. 55–70 apr. J.-C.'), summary: loc('Presenta a Jesús como el Mesías prometido y Rey que cumple las Escrituras de Israel, reuniendo cinco grandes bloques de enseñanza.', 'Presents Jesus as the promised Messiah and King who fulfills Israel’s Scriptures, organized around five major teaching discourses.', 'Apresenta Jesus como o Messias prometido e Rei que cumpre as Escrituras de Israel, organizado em cinco grandes blocos de ensino.', 'Présente Jésus comme le Messie et Roi promis accomplissant les Écritures d’Israël, structuré autour de cinq grands discours.') },
  MRK: { category: 'gospels', author: loc('Tradicionalmente atribuido a Juan Marcos (vinculado a Pedro)', 'Traditionally attributed to John Mark (linked to Peter)', 'Tradicionalmente atribuído a João Marcos (ligado a Pedro)', 'Traditionnellement attribué à Jean-Marc (lié à Pierre)'), date: loc('c. 55–68 d. C.', 'c. AD 55–68', 'c. 55–68 d.C.', 'v. 55–68 apr. J.-C.'), summary: loc('Evangelio ágil y directo que retrata a Jesús como el Hijo de Dios y Siervo que actúa con poder y entrega su vida en rescate por muchos.', 'A fast-paced Gospel portraying Jesus as the Son of God and Servant who acts with authority and gives his life as a ransom for many.', 'Evangelho ágil e direto que retrata Jesus como o Filho de Deus e Servo que age com autoridade e dá sua vida em resgate por muitos.', 'Un Évangile vif qui dépeint Jésus comme le Fils de Dieu et Serviteur agissant avec autorité et donnant sa vie en rançon.') },
  LUK: { category: 'gospels', author: loc('Lucas, médico y compañero de viaje de Pablo', 'Luke, physician and traveling companion of Paul', 'Lucas, médico e companheiro de viagem de Paulo', 'Luc, médecin et compagnon de voyage de Paul'), date: loc('c. 60–65 d. C.', 'c. AD 60–65', 'c. 60–65 d.C.', 'v. 60–65 apr. J.-C.'), summary: loc('Relato ordenado e histórico que destaca la compasión universal de Jesús hacia pobres, marginados, mujeres y gentiles.', 'An orderly historical account highlighting Jesus’ universal compassion toward the poor, outsiders, women, and Gentiles.', 'Relato ordenado e histórico que destaca a compaixão universal de Jesus pelos pobres, marginalizados, mulheres e gentios.', 'Récit ordonné et historique soulignant la compassion universelle de Jésus envers les pauvres, les exclus, les femmes et les non-Juifs.') },
  JHN: { category: 'gospels', author: JOHN_AUTHOR, date: loc('c. 80–95 d. C.', 'c. AD 80–95', 'c. 80–95 d.C.', 'v. 80–95 apr. J.-C.'), summary: loc('A través de siete señales y declaraciones "Yo soy", muestra a Jesús como el Verbo eterno hecho carne para dar vida eterna a todo el que cree.', 'Through seven signs and "I am" statements, reveals Jesus as the eternal Word made flesh to bring eternal life to all who believe.', 'Por meio de sete sinais e declarações "Eu sou", revela Jesus como o Verbo eterno feito carne para dar vida eterna a todo o que crê.', 'À travers sept signes et les paroles « Je suis », révèle Jésus comme la Parole faite chair offrant la vie éternelle à quiconque croit.') },
  ACT: { category: 'acts', author: loc('Lucas (segunda parte de su obra junto al Evangelio)', 'Luke (sequel to the Gospel of Luke)', 'Lucas (continuação do Evangelho de Lucas)', 'Luc (suite de son Évangile)'), date: loc('c. 62–65 d. C.', 'c. AD 62–65', 'c. 62–65 d.C.', 'v. 62–65 apr. J.-C.'), summary: loc('Narra el nacimiento de la iglesia en Pentecostés y la expansión del evangelio guiada por el Espíritu Santo desde Jerusalén hasta Roma.', 'Narrates the birth of the church at Pentecost and the Spirit-led spread of the gospel from Jerusalem to Rome.', 'Narra o nascimento da igreja no Pentecostes e a expansão do evangelho guiada pelo Espírito Santo desde Jerusalém até Roma.', 'Raconte la naissance de l’Église à la Pentecôte et l’expansion de l’Évangile par l’Esprit depuis Jérusalem jusqu’à Rome.') },
  ROM: { category: 'pauline', author: PAUL_AUTHOR, date: loc('c. 57 d. C.', 'c. AD 57', 'c. 57 d.C.', 'v. 57 apr. J.-C.'), summary: loc('La exposición más amplia de Pablo sobre el evangelio: la justificación por la fe, la vida en el Espíritu, el propósito con Israel y la ética cristiana.', 'Paul’s fullest exposition of the gospel: justification by faith, life in the Spirit, God’s plan for Israel, and transformed Christian living.', 'A exposição mais ampla de Paulo sobre o evangelho: justificação pela fé, vida no Espírito, propósito com Israel e ética cristã.', 'L’exposé le plus complet de Paul sur l’Évangile : justification par la foi, vie par l’Esprit, plan pour Israël et vie chrétienne.') },
  '1CO': { category: 'pauline', author: PAUL_AUTHOR, date: loc('c. 55 d. C.', 'c. AD 55', 'c. 55 d.C.', 'v. 55 apr. J.-C.'), summary: loc('Responde a divisiones, dilemas morales, desorden en el culto y dudas sobre los dones y la resurrección a la luz de la cruz y el amor.', 'Addresses divisions, moral disputes, worship issues, spiritual gifts, and the resurrection in light of the cross and love.', 'Responde a divisões, dilemas morais, culto, dons espirituais e ressurreição à luz da cruz e do amor.', 'Répond aux divisions, questions morales, culte, dons spirituels et résurrection à la lumière de la croix et de l’amour.') },
  '2CO': { category: 'pauline', author: PAUL_AUTHOR, date: loc('c. 55–56 d. C.', 'c. AD 55–56', 'c. 55–56 d.C.', 'v. 55–56 apr. J.-C.'), summary: loc('Defiende con tono muy personal el ministerio apostólico de Pablo, subrayando la reconciliación y que el poder de Dios se perfecciona en la debilidad.', 'Deeply personal defense of Paul’s ministry, highlighting reconciliation and God’s power made perfect in weakness.', 'Defesa muito pessoal do ministério apostólico de Paulo, destacando a reconciliação e o poder de Deus aperfeiçoado na fraqueza.', 'Défense très personnelle du ministère de Paul, soulignant la réconciliation et la puissance de Dieu qui s’accomplit dans la faiblesse.') },
  GAL: { category: 'pauline', author: PAUL_AUTHOR, date: loc('c. 48–55 d. C.', 'c. AD 48–55', 'c. 48–55 d.C.', 'v. 48–55 apr. J.-C.'), summary: loc('Defiende vigorosamente que la salvación es por gracia mediante la fe en Cristo, sin exigir las obras de la ley, y describe el fruto del Espíritu.', 'Vigorously defends salvation by grace through faith in Christ rather than works of the law, culminating in life by the Spirit.', 'Defende vigorosamente que a salvação é pela graça mediante a fé em Cristo, sem obras da lei, e descreve o fruto do Espírito.', 'Défend avec force le salut par la grâce au moyen de la foi en Christ, et non par les œuvres de la loi, en présentant le fruit de l’Esprit.') },
  EPH: { category: 'pauline', author: loc('Pablo (autoría discutida por parte de la crítica moderna)', 'Paul (authorship debated by some modern scholars)', 'Paulo (autoria debatida por parte da crítica moderna)', 'Paul (paternité débattue par certains chercheurs)'), date: loc('c. 60–62 d. C.', 'c. AD 60–62', 'c. 60–62 d.C.', 'v. 60–62 apr. J.-C.'), summary: loc('Celebra la unidad de judíos y gentiles en Cristo, la riqueza de la gracia y el llamado a caminar en amor firmes con la armadura de Dios.', 'Celebrates the unity of Jews and Gentiles in Christ, the riches of grace, and the call to walk in love clothed in God’s armor.', 'Celebra a unidade de judeus e gentios em Cristo, as riquezas da graça e o chamado a andar em amor revestidos da armadura de Deus.', 'Célèbre l’unité des Juifs et des non-Juifs en Christ, la richesse de la grâce et l’appel à revêtir les armes de Dieu.') },
  PHP: { category: 'pauline', author: PAUL_AUTHOR, date: loc('c. 61–62 d. C.', 'c. AD 61–62', 'c. 61–62 d.C.', 'v. 61–62 apr. J.-C.'), summary: loc('Carta escrita desde prisión repleta de gratitud y gozo en Cristo, llamando a la humildad imitando el himno del siervo que se entregó.', 'A prison letter overflowing with gratitude and joy in Christ, urging humble unity modeled on Christ’s self-giving.', 'Carta da prisão repleta de gratidão e alegria em Cristo, exortando à humildade segundo o exemplo de Cristo.', 'Lettre de prison débordant de gratitude et de joie en Christ, appelant à l’humilité à l’image du Christ serviteur.') },
  COL: { category: 'pauline', author: loc('Pablo (autoría debatida por algunos críticos)', 'Paul (authorship debated by some scholars)', 'Paulo (autoria debatida por alguns críticos)', 'Paul (paternité débattue par certains chercheurs)'), date: loc('c. 60–62 d. C.', 'c. AD 60–62', 'c. 60–62 d.C.', 'v. 60–62 apr. J.-C.'), summary: loc('Proclama la supremacía y suficiencia absoluta de Cristo sobre toda creación y poder espiritual frente a enseñanzas sincretistas.', 'Proclaims Christ’s supreme lordship and full sufficiency over all creation and spiritual powers against syncretistic teachings.', 'Proclama a supremacia e suficiência plena de Cristo sobre toda criação e poderes espirituais contra ensinos sincretistas.', 'Proclame la suprématie et la pleine suffisance du Christ sur toute la création et les puissances spirituelles.') },
  '1TH': { category: 'pauline', author: PAUL_AUTHOR, date: loc('c. 50–51 d. C.', 'c. AD 50–51', 'c. 50–51 d.C.', 'v. 50–51 apr. J.-C.'), summary: loc('Una de las primeras cartas de Pablo: anima a una iglesia joven en medio de persecución y brinda esperanza sobre la segunda venida de Jesús.', 'One of Paul’s earliest letters, encouraging a young church amid persecution and offering hope regarding Christ’s return.', 'Uma das primeiras cartas de Paulo: encoraja uma igreja jovem em meio à perseguição e dá esperança quanto à volta de Jesus.', 'L’une des premières lettres de Paul : encourage une jeune Église persécutée et affermit l’espérance du retour du Christ.') },
  '2TH': { category: 'pauline', author: loc('Pablo (algunos estudiosos discuten su autoría)', 'Paul (authorship debated by some scholars)', 'Paulo (alguns estudiosos discutem a autoria)', 'Paul (paternité discutée par certains chercheurs)'), date: loc('c. 51–52 d. C.', 'c. AD 51–52', 'c. 51–52 d.C.', 'v. 51–52 apr. J.-C.'), summary: loc('Aclara confusiones sobre el Día del Señor, llama a permanecer firmes en la enseñanza recibida y exhorta al trabajo responsable.', 'Clarifies confusion about the Day of the Lord, urges steadfastness in sound teaching, and exhorts believers to work responsibly.', 'Esclarece dúvidas sobre o Dia do Senhor, chama a permanecer firme no ensino recebido e exorta ao trabalho responsável.', 'Clarifie les confusions sur le Jour du Seigneur, invite à tenir ferme dans l’enseignement reçu et exhorte au travail responsable.') },
  '1TI': { category: 'pauline', author: loc('Pablo (epístola pastoral; autoría debatida en crítica moderna)', 'Paul (Pastoral Epistle; authorship debated by some scholars)', 'Paulo (epístola pastoral; autoria debatida na crítica moderna)', 'Paul (épître pastorale ; paternité débattue par certains)'), date: loc('c. 62–65 d. C.', 'c. AD 62–65', 'c. 62–65 d.C.', 'v. 62–65 apr. J.-C.'), summary: loc('Orienta a Timoteo en Éfeso sobre la sana doctrina, la adoración, el carácter de los líderes y el cuidado práctico de la comunidad.', 'Guides Timothy in Ephesus on sound doctrine, worship, qualifications for leaders, and practical care for the congregation.', 'Orienta Timóteo em Éfeso sobre a sã doutrina, a adoração, o caráter dos líderes e o cuidado prático da comunidade.', 'Oriente Timothée à Éphèse sur la saine doctrine, le culte, la qualification des responsables et le soin de la communauté.') },
  '2TI': { category: 'pauline', author: loc('Pablo (epístola pastoral; autoría debatida en crítica moderna)', 'Paul (Pastoral Epistle; authorship debated by some scholars)', 'Paulo (epístola pastoral; autoria debatida na crítica moderna)', 'Paul (épître pastorale ; paternité débattue par certains)'), date: loc('c. 64–67 d. C.', 'c. AD 64–67', 'c. 64–67 d.C.', 'v. 64–67 apr. J.-C.'), summary: loc('Considerada el testamento final de Pablo: anima a Timoteo a no avergonzarse del evangelio, perseverar en las Escrituras y concluir fielmente la carrera.', 'Widely viewed as Paul’s farewell letter, urging Timothy to stand unashamed for the gospel, hold fast to Scripture, and finish faithfully.', 'Vista como a carta final de Paulo: encoraja Timóteo a não se envergonhar do evangelho, perseverar nas Escrituras e concluir fielmente a corrida.', 'Considérée comme le testament de Paul : exhorte Timothée à ne pas avoir honte de l’Évangile et à demeurer fidèle aux Écritures.') },
  TIT: { category: 'pauline', author: loc('Pablo (epístola pastoral; autoría debatida en crítica moderna)', 'Paul (Pastoral Epistle; authorship debated by some scholars)', 'Paulo (epístola pastoral; autoria debatida na crítica moderna)', 'Paul (épître pastorale ; paternité débattue par certains)'), date: loc('c. 62–65 d. C.', 'c. AD 62–65', 'c. 62–65 d.C.', 'v. 62–65 apr. J.-C.'), summary: loc('Instruye a Tito en Creta para nombrar ancianos íntegros y unir la gracia salvadora de Dios con una vida abundante en buenas obras.', 'Instructs Titus in Crete to appoint faithful elders and connect God’s saving grace with a life rich in good works.', 'Instrui Tito em Creta a nomear presbíteros íntegros e unir a graça salvadora de Deus a uma vida abundante em boas obras.', 'Instruit Tite en Crète pour établir des anciens intègres et relier la grâce salvatrice de Dieu à une vie riche en bonnes œuvres.') },
  PHM: { category: 'pauline', author: PAUL_AUTHOR, date: loc('c. 60–62 d. C.', 'c. AD 60–62', 'c. 60–62 d.C.', 'v. 60–62 apr. J.-C.'), summary: loc('Breve apelación a Filemón para recibir nuevamente a Onésimo no ya como esclavo, sino como hermano amado en Cristo.', 'A brief personal appeal to Philemon to welcome back Onesimus no longer as a slave, but as a beloved brother in Christ.', 'Breve apelo a Filemom para receber novamente Onésimo não mais como escravo, mas como irmão amado em Cristo.', 'Bref appel personnel à Philémon pour accueillir Onésime non plus comme esclave, mais comme un frère bien-aimé en Christ.') },
  HEB: { category: 'general', author: loc('Anónimo (atribuido históricamente a Pablo, Bernabé, Apolos o Priscila)', 'Anonymous (historically linked to Paul, Barnabas, Apollos, or Priscilla)', 'Anônimo (ligado historicamente a Paulo, Barnabé, Apolo ou Priscila)', 'Anonyme (associé historiquement à Paul, Barnabas, Apollos ou Priscille)'), date: loc('c. 60–70 d. C.', 'c. AD 60–70', 'c. 60–70 d.C.', 'v. 60–70 apr. J.-C.'), summary: loc('Homilía teológica que exalta la superioridad de Cristo como Sumo Sacerdote y mediador del nuevo pacto, llamando a perseverar en la fe.', 'A theological sermon exalting Christ’s supremacy as Great High Priest of the new covenant, urging steadfast perseverance in faith.', 'Sermão teológico que exalta a supremacia de Cristo como Sumo Sacerdote da nova aliança, chamando a perseverar na fé.', 'Sermon théologique exaltant la supériorité du Christ, Grand Prêtre de la nouvelle alliance, et appelant à persévérer dans la foi.') },
  JAS: { category: 'general', author: loc('Tradicionalmente Santiago, hermano de Jesús', 'Traditionally James, brother of Jesus', 'Tradicionalmente Tiago, irmão de Jesus', 'Traditionnellement Jacques, frère de Jésus'), date: loc('c. 45–62 d. C.', 'c. AD 45–62', 'c. 45–62 d.C.', 'v. 45–62 apr. J.-C.'), summary: loc('Sabiduría cristiana práctica que enseña que la fe genuina se demuestra en obras, dominio de la lengua, oración y cuidado de los vulnerables.', 'Practical Christian wisdom teaching that genuine faith shows itself in works, disciplined speech, prayer, and care for the vulnerable.', 'Sabedoria cristã prática ensinando que a fé genuína se demonstra em obras, domínio da língua, oração e cuidado com os vulneráveis.', 'Sagesse chrétienne pratique enseignant qu’une foi véritable s’exprime par les œuvres, la maîtrise des paroles, la prière et le soin des faibles.') },
  '1PE': { category: 'general', author: loc('Apóstol Pedro (con ayuda de Silvano; autoría a veces debatida)', 'Apostle Peter (assisted by Silvanus; sometimes debated)', 'Apóstolo Pedro (com auxílio de Silvano; às vezes debatida)', 'Apôtre Pierre (avec Silvain ; parfois débattue)'), date: loc('c. 62–65 d. C.', 'c. AD 62–65', 'c. 62–65 d.C.', 'v. 62–65 apr. J.-C.'), summary: loc('Anima a creyentes dispersos que enfrentan rechazo a sostener una esperanza viva, vivir con integridad y seguir las pisadas de Cristo en el sufrimiento.', 'Encourages scattered believers facing hostility to cling to living hope, live honorably, and follow Christ’s example amid suffering.', 'Encoraja crentes dispersos que enfrentam rejeição a manter esperança viva, viver com integridade e seguir os passos de Cristo no sofrimento.', 'Encourage des croyants dispersés face à l’hostilité à garder une espérance vivante et à suivre l’exemple du Christ dans l’épreuve.') },
  '2PE': { category: 'general', author: loc('Atribuida al apóstol Pedro (autoría debatida por expertos)', 'Attributed to the Apostle Peter (authorship debated by scholars)', 'Atribuída ao apóstolo Pedro (autoria debatida por estudiosos)', 'Attribuée à l’apôtre Pierre (paternité débattue)'), date: loc('c. 65–68 d. C. (o posterior según crítica)', 'c. AD 65–68 (or later per critical views)', 'c. 65–68 d.C. (ou posterior segundo críticos)', 'v. 65–68 apr. J.-C. (ou plus tard selon certains)'), summary: loc('Exhorta a crecer en el conocimiento de Cristo, refuta a falsos maestros y reafirma con certeza el cumplimiento de la promesa de su regreso.', 'Calls believers to grow in knowing Christ, warns against false teachers, and reaffirms the certainty of his promised return.', 'Exorta a crescer no conhecimento de Cristo, refuta falsos mestres e reafirma a certeza da promessa de seu retorno.', 'Invite à croître dans la connaissance du Christ, met en garde contre les faux docteurs et réaffirme la promesse de son retour.') },
  '1JN': { category: 'general', author: JOHN_AUTHOR, date: loc('c. 85–95 d. C.', 'c. AD 85–95', 'c. 85–95 d.C.', 'v. 85–95 apr. J.-C.'), summary: loc('Ofrece seguridad espiritual basada en tres señales: confesar a Jesús venido en carne, caminar en obediencia y amar de verdad a los hermanos.', 'Offers spiritual assurance grounded in three tests: confessing Jesus come in the flesh, walking in obedience, and truly loving one another.', 'Oferece segurança espiritual baseada em três sinais: confessar Jesus vindo em carne, andar em obediência e amar verdadeiramente os irmãos.', 'Apporte l’assurance spirituelle fondée sur la confession de Jésus venu en chair, l’obéissance et l’amour sincère envers les frères.') },
  '2JN': { category: 'general', author: loc('"El Anciano" (tradicionalmente el apóstol Juan)', '"The Elder" (traditionally the Apostle John)', '"O Presbítero" (tradicionalmente o apóstolo João)', '« L’Ancien » (traditionnellement l’apôtre Jean)'), date: loc('c. 85–95 d. C.', 'c. AD 85–95', 'c. 85–95 d.C.', 'v. 85–95 apr. J.-C.'), summary: loc('Carta breve que equilibra el mandamiento del amor mutuo con el discernimiento firme frente a quienes niegan la encarnación de Cristo.', 'A short letter balancing the command of mutual love with firm discernment toward those who deny Christ’s incarnation.', 'Carta breve que equilibra o mandamento do amor mútuo com discernimento firme diante dos que negam a encarnação de Cristo.', 'Courte lettre conciliant l’amour mutuel et le discernement ferme face à ceux qui nient l’incarnation du Christ.') },
  '3JN': { category: 'general', author: loc('"El Anciano" (tradicionalmente el apóstol Juan)', '"The Elder" (traditionally the Apostle John)', '"O Presbítero" (tradicionalmente o apóstolo João)', '« L’Ancien » (traditionnellement l’apôtre Jean)'), date: loc('c. 85–95 d. C.', 'c. AD 85–95', 'c. 85–95 d.C.', 'v. 85–95 apr. J.-C.'), summary: loc('Elogia la hospitalidad de Gayo con los obreros itinerantes y reprende la ambición egoísta de Diótrefes en la iglesia local.', 'Commends Gaius for his hospitality toward traveling teachers while rebuking Diotrephes’ selfish ambition in the local church.', 'Elogia a hospitalidade de Gaio para com obreiros itinerantes e repreende a ambição egoísta de Diótrefes na igreja local.', 'Félicite Gaïus pour son hospitalité envers les messagers itinérants et reproche l’ambition de Diotrèphe dans l’Église locale.') },
  JUD: { category: 'general', author: loc('Judas, hermano de Santiago (tradicionalmente hermano de Jesús)', 'Jude, brother of James (traditionally brother of Jesus)', 'Judas, irmão de Tiago (tradicionalmente irmão de Jesus)', 'Jude, frère de Jacques (traditionnellement frère de Jésus)'), date: loc('c. 65–80 d. C.', 'c. AD 65–80', 'c. 65–80 d.C.', 'v. 65–80 apr. J.-C.'), summary: loc('Exhorta con urgencia a contender por la fe entregada una vez a los santos frente a quienes convierten la gracia en libertinaje.', 'Urgently exhorts believers to contend for the faith once delivered to the saints against those who turn grace into license.', 'Exorta com urgência a batalhar pela fé uma vez entregue aos santos contra os que transformam a graça em libertinagem.', 'Exhorte avec urgence à combattre pour la foi transmise une fois pour toutes contre ceux qui détournent la grâce en débauche.') },
  REV: { category: 'apocalyptic', author: loc('Juan en la isla de Patmos (tradicionalmente identificado con el apóstol Juan)', 'John on the island of Patmos (traditionally identified with the Apostle John)', 'João na ilha de Patmos (tradicionalmente identificado com o apóstolo João)', 'Jean sur l’île de Patmos (traditionnellement identifié à l’apôtre Jean)'), date: loc('c. 95 d. C. bajo Domiciano (algunos proponen c. 68–70 d. C.)', 'c. AD 95 under Domitian (some propose c. AD 68–70)', 'c. 95 d.C. sob Domiciano (alguns propõem c. 68–70 d.C.)', 'v. 95 apr. J.-C. sous Domitien (certains proposent v. 68–70)'), summary: loc('Dirigido a siete iglesias de Asia Menor, descorre mediante visiones simbólicas la victoria definitiva de Cristo el Cordero y la promesa de la nueva creación.', 'Addressed to seven churches of Asia Minor, uses symbolic visions to unveil the final victory of Christ the Lamb and the new creation.', 'Dirigido a sete igrejas da Ásia Menor, revela por meio de visões simbólicas a vitória definitiva de Cristo, o Cordeiro, e a nova criação.', 'Adressé aux sept Églises d’Asie Mineure, dévoile en visions symboliques la victoire finale du Christ l’Agneau et la nouvelle création.') },
};

export function getBibleBookInfo(
  bookId: string,
  language: LanguageCode
): ResolvedBibleBookInfo | null {
  const normalized = bookId.trim().toUpperCase();
  const entry = BIBLE_BOOKS_INFO[normalized];
  if (!entry) return null;

  const baseBiblio = CATEGORY_BIBLIOGRAPHY[entry.category][language] ?? [];
  const extraBiblio = entry.extraReferences?.[language] ?? [];
  const bibliography = [...baseBiblio, ...extraBiblio];

  return {
    bookId: normalized,
    category: entry.category,
    categoryLabel: CATEGORY_LABELS[entry.category][language],
    author: entry.author[language],
    date: entry.date[language],
    summary: entry.summary[language],
    bibliography,
  };
}
