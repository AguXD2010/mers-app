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