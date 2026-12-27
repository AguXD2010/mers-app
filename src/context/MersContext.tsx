import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, Platform } from 'react-native';
import {
  DEFAULT_THEME_ID,
  MERS_THEMES,
  MersTheme,
  ThemeId,
} from '../constants/mersTheme';
import {
  BroadcastPost,
  CommunityCategory,
  CommunityPost,
  DailyVerseItem,
  FALLBACK_VIDEOS,
  INITIAL_BROADCASTS,
  MAX_RECENT_VIDEOS,
  VideoItem,
  checkYouTubeLiveStatus,
  fetchDailyVerse,
  fetchLatestYouTubeVideos,
  getVerseOfTheDayLocal,
} from '../data/mersData';
import {
  LanguageCode,
  TRANSLATIONS,
  TranslationPack,
} from '../i18n/translations';
import {
  createRemoteBroadcast,
  deleteRemoteBroadcast,
  fetchRemoteBroadcasts,
} from '../services/broadcastsService';
import {
  DEFAULT_NOTIFICATION_PREFS,
  NOTIFICATION_COPY,
  NotificationPrefs,
  notifyInstantAlert,
  requestNotificationPermissions,
  syncMersReminders,
} from '../services/notifications';
import { isSupabaseConfigured } from '../services/supabaseClient';

const STORAGE_KEY = '@mers_app_state_v1';
const SESSION_STORE_KEY = 'mers_session_account_v1';
const CREDS_STORE_KEY = 'mers_saved_credentials_v1';
const AUTO_SYNC_INTERVAL_MS = 5 * 60 * 1000;

export const MERS_STAFF_CONFIG = {
  adminIdentifiers: ['admin', 'admin_mers'] as string[],
  pastorIdentifiers: ['pastor_1'] as string[],
  moderatorIdentifiers: ['moderador_1'] as string[],
  moderatorCode: 'Mod_MERS_1',
  pastorCode: 'Pastor',
  adminCode: 'Admin_mers',
};

export type UserRole = 'user' | 'moderator' | 'pastor' | 'admin';
export type UiScaleOption = 1 | 1.12 | 1.22;

export const UI_SCALE_OPTIONS: {
  value: UiScaleOption;
  labelKey: 'normal' | 'large' | 'xlarge';
}[] = [
  { value: 1, labelKey: 'normal' },
  { value: 1.12, labelKey: 'large' },
  { value: 1.22, labelKey: 'xlarge' },
];

interface StaffSeedAccount {
  id: string;
  displayName: string;
  username: string;
  password: string;
  role: Exclude<UserRole, 'user'>;
  bio: string;
  accentColor: string;
}

const STAFF_SEED_ACCOUNTS: StaffSeedAccount[] = [
  {
    id: 'staff-admin',
    displayName: 'Administrador MERS',
    username: 'admin',
    password: MERS_STAFF_CONFIG.adminCode,
    role: 'admin',
    bio: 'Cuenta administradora MERS',
    accentColor: '#F59E0B',
  },
  {
    id: 'staff-pastor-1',
    displayName: 'Pastor 1',
    username: 'pastor_1',
    password: MERS_STAFF_CONFIG.pastorCode,
    role: 'pastor',
    bio: 'Equipo pastoral MERS',
    accentColor: '#3B82F6',
  },
  {
    id: 'staff-moderador-1',
    displayName: 'Moderador 1',
    username: 'moderador_1',
    password: MERS_STAFF_CONFIG.moderatorCode,
    role: 'moderator',
    bio: 'Equipo de moderación MERS',
    accentColor: '#10B981',
  },
];

export interface SavedCredentials {
  username: string;
  password: string;
}

export interface ActiveVideoPayload {
  videoId: string;
  title: string;
  isLive?: boolean;
  startAudioOnly?: boolean;
  directStreamUrl?: string | null;
  audioOnlyUrl?: string | null;
}

export interface PastorPostMeta {
  attended: boolean;
  note?: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface UserAccount {
  id: string;
  email: string;
  provider: 'google' | 'local';
  role: UserRole;
  passwordHash?: string;
  passwordSalt?: string;
  displayName: string;
  username: string;
  bio: string;
  accentColor: string;
  avatarUri: string | null;
  likedVideoIds: string[];
  savedVideoIds: string[];
  favoriteVideoId: string | null;
  likedVerseIds: string[];
  favoriteVerseId: string | null;
  likedBroadcastIds: string[];
  createdAt: string;
}

interface PersistedState {
  accounts: UserAccount[];
  currentAccountId: string | null;
  communityPosts: CommunityPost[];
  customBroadcasts?: BroadcastPost[];
  pastorMeta: Record<string, PastorPostMeta>;
  broadcastLikesDelta: Record<string, number>;
  language?: LanguageCode;
  themeId?: ThemeId;
  uiScale?: UiScaleOption;
  notificationPrefs?: NotificationPrefs;
}

interface ActionResult {
  ok: boolean;
  error?: string;
  requiresAuth?: boolean;
}

interface MersContextValue {
  isHydrated: boolean;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: TranslationPack;
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
  theme: MersTheme;
  uiScale: UiScaleOption;
  setUiScale: (scale: UiScaleOption) => void;
  scFont: (size: number) => number;
  scSpace: (size: number) => number;
  notificationPrefs: NotificationPrefs;
  setNotificationPrefs: (next: Partial<NotificationPrefs>) => Promise<ActionResult>;
  accounts: UserAccount[];
  currentAccount: UserAccount | null;
  savedCredentials: SavedCredentials | null;
  isAdmin: boolean;
  isModerator: boolean;
  isPastor: boolean;
  activeVideo: ActiveVideoPayload | null;
  openInAppVideo: (video: ActiveVideoPayload) => void;
  closeInAppVideo: () => void;
  videos: VideoItem[];
  videosFromLiveFeed: boolean;
  isSyncingVideos: boolean;
  lastVideosSync: string | null;
  isLive: boolean;
  liveVideoId: string | null;
  liveTitle: string | null;
  isCheckingLive: boolean;
  refreshLiveStatus: () => Promise<void>;
  dailyVerse: DailyVerseItem;
  broadcasts: BroadcastPost[];
  communityPosts: CommunityPost[];
  visibleCommunityPosts: CommunityPost[];
  publicCommunityPosts: CommunityPost[];
  reportedCommunityPosts: CommunityPost[];
  privatePastorPosts: CommunityPost[];
  pastorMeta: Record<string, PastorPostMeta>;
  refreshAll: () => Promise<void>;
  registerAccount: (input: {
    displayName: string;
    username: string;
    password: string;
    email?: string;
    avatarUri?: string | null;
    rememberCredentials?: boolean;
  }) => Promise<ActionResult>;
  loginWithCredentials: (input: {
    identifier: string;
    password: string;
    rememberCredentials?: boolean;
  }) => Promise<ActionResult>;
  linkGoogleAccount: (input: {
    email: string;
    displayName: string;
    username: string;
    avatarUri?: string | null;
  }) => ActionResult;
  activateStaffMode: (target: 'moderator' | 'pastor', code: string) => ActionResult;
  resetRoleToUser: () => ActionResult;
  switchAccount: (accountId: string) => void;
  signOut: () => Promise<void>;
  clearSavedCredentials: () => Promise<void>;
  updateProfile: (updates: {
    displayName: string;
    username: string;
    bio: string;
    accentColor: string;
    avatarUri?: string | null;
  }) => ActionResult;
  updateAvatar: (avatarUri: string | null) => ActionResult;
  toggleVideoLike: (videoId: string) => ActionResult;
  toggleSavedVideo: (videoId: string) => ActionResult;
  toggleFavoriteVideo: (videoId: string) => ActionResult;
  toggleVerseLike: (verseId: string) => ActionResult;
  toggleFavoriteVerse: (verseId: string) => ActionResult;
  toggleBroadcastLike: (broadcastId: string) => ActionResult;
  publishBroadcast: (input: {
    tag: BroadcastPost['tag'];
    title: string;
    body: string;
    isPastorsOnly?: boolean;
  }) => Promise<ActionResult>;
  deleteBroadcast: (broadcastId: string) => Promise<ActionResult>;
  addCommunityPost: (input: {
    category: CommunityCategory;
    text: string;
    isAnonymous: boolean;
    isPrivateForPastors: boolean;
  }) => ActionResult;
  togglePostSupport: (postId: string) => ActionResult;
  addPostComment: (postId: string, text: string) => ActionResult;
  reportPost: (postId: string) => ActionResult;
  deleteOwnPost: (postId: string) => ActionResult;
  deletePostAsModerator: (postId: string) => ActionResult;
  dismissPostReports: (postId: string) => ActionResult;
  savePastorMeta: (postId: string, attended: boolean, note?: string) => ActionResult;
}

const MersContext = createContext<MersContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function sanitizeUsername(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9._]/g, '');
}

async function generateSalt(): Promise<string> {
  try {
    const bytes = await Crypto.getRandomBytesAsync(12);
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return `${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;
  }
}

async function hashPassword(password: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${password}`
  );
}

async function ensureStaffAccounts(baseAccounts: UserAccount[]): Promise<UserAccount[]> {
  const result = [...baseAccounts];

  for (const seed of STAFF_SEED_ACCOUNTS) {
    const salt = `mers-seed-${seed.id}-v1`;
    const passwordHash = await hashPassword(seed.password, salt);

    const existingIdx = result.findIndex(
      (a) => a.id === seed.id || a.username === seed.username
    );

    if (existingIdx >= 0) {
      const existing = result[existingIdx];
      result[existingIdx] = {
        ...existing,
        role: seed.role,
        passwordSalt: salt,
        passwordHash,
      };
    } else {
      result.push({
        id: seed.id,
        email: '',
        provider: 'local',
        role: seed.role,
        passwordSalt: salt,
        passwordHash,
        displayName: seed.displayName,
        username: seed.username,
        bio: seed.bio,
        accentColor: seed.accentColor,
        avatarUri: null,
        likedVideoIds: [],
        savedVideoIds: [],
        favoriteVideoId: null,
        likedVerseIds: [],
        favoriteVerseId: null,
        likedBroadcastIds: [],
        createdAt: new Date().toISOString(),
      });
    }
  }

  return result;
}

async function secureSet(key: string, value: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      await AsyncStorage.setItem(`@sec_${key}`, value);
    } else {
      await SecureStore.setItemAsync(key, value);
    }
  } catch {
    // Silencioso si el almacenamiento seguro no está disponible
  }
}

async function secureGet(key: string): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return await AsyncStorage.getItem(`@sec_${key}`);
    }
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function secureDelete(key: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      await AsyncStorage.removeItem(`@sec_${key}`);
    } else {
      await SecureStore.deleteItemAsync(key);
    }
  } catch {
    // Silencioso
  }
}

function inferRole(username: string, email: string, existing?: UserRole): UserRole {
  const u = username.trim().toLowerCase();
  const e = email.trim().toLowerCase();
  const match = (list: string[]) =>
    list.some((x) => {
      const k = x.trim().toLowerCase();
      return Boolean(k) && (k === u || k === e);
    });

  if (existing === 'admin' || match(MERS_STAFF_CONFIG.adminIdentifiers)) return 'admin';
  if (existing === 'pastor' || match(MERS_STAFF_CONFIG.pastorIdentifiers)) return 'pastor';
  if (existing === 'moderator' || match(MERS_STAFF_CONFIG.moderatorIdentifiers)) return 'moderator';
  return 'user';
}

const SEED_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'msg-seed-1',
    category: 'agradecimiento',
    authorId: 'system-mers',
    authorName: 'Comunidad MERS',
    authorUsername: 'mers_chile',
    isAnonymous: false,
    isPrivateForPastors: false,
    text: 'Este espacio está disponible para agradecer a Dios, pedir oración por una situación personal o levantar una oración por sanidad.',
    createdAt: '2026-12-23T12:00:00.000Z',
    supportCount: 4,
    supportedByUserIds: [],
    comments: [],
    reportedByUserIds: [],
  },
];

export function MersProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [language, setLanguage] = useState<LanguageCode>('es');
  const [themeId, setThemeId] = useState<ThemeId>(DEFAULT_THEME_ID);
  const [uiScale, setUiScale] = useState<UiScaleOption>(1);
  const [notificationPrefs, setNotificationPrefsState] = useState<NotificationPrefs>(
    DEFAULT_NOTIFICATION_PREFS
  );
  const [accounts, setAccounts] = useState<UserAccount[]>([]);
  const [currentAccountId, setCurrentAccountId] = useState<string | null>(null);
  const [savedCredentials, setSavedCredentials] = useState<SavedCredentials | null>(null);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(SEED_COMMUNITY_POSTS);
  const [customBroadcasts, setCustomBroadcasts] = useState<BroadcastPost[]>([]);
  const [pastorMeta, setPastorMeta] = useState<Record<string, PastorPostMeta>>({});
  const [broadcastLikesDelta, setBroadcastLikesDelta] = useState<Record<string, number>>({});

  const [activeVideo, setActiveVideo] = useState<ActiveVideoPayload | null>(null);

  const [videos, setVideos] = useState<VideoItem[]>(FALLBACK_VIDEOS.slice(0, MAX_RECENT_VIDEOS));
  const [videosFromLiveFeed, setVideosFromLiveFeed] = useState(false);
  const [isSyncingVideos, setIsSyncingVideos] = useState(false);
  const [lastVideosSync, setLastVideosSync] = useState<string | null>(null);

  const [isLive, setIsLive] = useState(false);
  const [liveVideoId, setLiveVideoId] = useState<string | null>(null);
  const [liveTitle, setLiveTitle] = useState<string | null>(null);
  const [isCheckingLive, setIsCheckingLive] = useState(false);

  const [dailyVerse, setDailyVerse] = useState<DailyVerseItem>(() => getVerseOfTheDayLocal());

  const notifPrefsRef = useRef<NotificationPrefs>(DEFAULT_NOTIFICATION_PREFS);
  const languageRef = useRef<LanguageCode>('es');
  const isHydratedRef = useRef(false);
  const lastNotifiedLiveRef = useRef<string | null>(null);

  useEffect(() => {
    notifPrefsRef.current = notificationPrefs;
  }, [notificationPrefs]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    isHydratedRef.current = isHydrated;
  }, [isHydrated]);

  const t = useMemo(() => TRANSLATIONS[language], [language]);
  const theme = useMemo(() => MERS_THEMES[themeId], [themeId]);

  const scFont = useCallback(
    (size: number) => Math.round(size * uiScale * 10) / 10,
    [uiScale]
  );

  const scSpace = useCallback(
    (size: number) => Math.round(size * (1 + (uiScale - 1) * 0.42)),
    [uiScale]
  );

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [raw, secSession, secCreds] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          secureGet(SESSION_STORE_KEY),
          secureGet(CREDS_STORE_KEY),
        ]);

        if (secCreds && active) {
          try {
            const parsedCreds = JSON.parse(secCreds) as SavedCredentials;
            if (parsedCreds.username && parsedCreds.password) {
              setSavedCredentials(parsedCreds);
            }
          } catch {
            // Ignora credenciales dañadas
          }
        }

        let loadedAccounts: UserAccount[] = [];
        let pendingAccountId: string | null = null;

        if (raw && active) {
          try {
            const parsed = JSON.parse(raw) as Partial<PersistedState>;
            loadedAccounts = Array.isArray(parsed.accounts)
              ? parsed.accounts.map((acc) => ({
                  ...acc,
                  email: acc.email ?? '',
                  provider: acc.provider ?? 'local',
                  role: inferRole(acc.username, acc.email ?? '', acc.role),
                  avatarUri: acc.avatarUri ?? null,
                  savedVideoIds: Array.isArray(acc.savedVideoIds) ? acc.savedVideoIds : [],
                }))
              : [];

            if (typeof parsed.currentAccountId === 'string') {
              pendingAccountId = parsed.currentAccountId;
            }

            if (Array.isArray(parsed.communityPosts) && parsed.communityPosts.length > 0) {
              setCommunityPosts(parsed.communityPosts);
            }
            if (Array.isArray(parsed.customBroadcasts) && parsed.customBroadcasts.length > 0) {
              setCustomBroadcasts(parsed.customBroadcasts);
            }
            if (parsed.pastorMeta && typeof parsed.pastorMeta === 'object') {
              setPastorMeta(parsed.pastorMeta);
            }
            if (parsed.broadcastLikesDelta && typeof parsed.broadcastLikesDelta === 'object') {
              setBroadcastLikesDelta(parsed.broadcastLikesDelta);
            }
            if (parsed.language && parsed.language in TRANSLATIONS) {
              setLanguage(parsed.language);
              languageRef.current = parsed.language;
            }
            if (parsed.themeId && parsed.themeId in MERS_THEMES) {
              setThemeId(parsed.themeId);
            }
            if (parsed.uiScale === 1 || parsed.uiScale === 1.12 || parsed.uiScale === 1.22) {
              setUiScale(parsed.uiScale);
            }
            if (parsed.notificationPrefs && typeof parsed.notificationPrefs === 'object') {
              const merged = { ...DEFAULT_NOTIFICATION_PREFS, ...parsed.notificationPrefs };
              setNotificationPrefsState(merged);
              notifPrefsRef.current = merged;
            }
          } catch {
            loadedAccounts = [];
          }
        }

        const ensuredAccounts = await ensureStaffAccounts(loadedAccounts);
        if (active) {
          setAccounts(ensuredAccounts);

          if (secSession && ensuredAccounts.some((a) => a.id === secSession)) {
            setCurrentAccountId(secSession);
          } else if (
            pendingAccountId &&
            ensuredAccounts.some((a) => a.id === pendingAccountId)
          ) {
            setCurrentAccountId(pendingAccountId);
          }
        }
      } catch {
        // Estado limpio si falló la lectura inicial.
      } finally {
        if (active) setIsHydrated(true);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    const payload: PersistedState = {
      accounts,
      currentAccountId,
      communityPosts,
      customBroadcasts,
      pastorMeta,
      broadcastLikesDelta,
      language,
      themeId,
      uiScale,
      notificationPrefs,
    };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => undefined);
  }, [
    accounts,
    currentAccountId,
    communityPosts,
    customBroadcasts,
    pastorMeta,
    broadcastLikesDelta,
    language,
    themeId,
    uiScale,
    notificationPrefs,
    isHydrated,
  ]);

  useEffect(() => {
    if (!isHydrated || !notificationPrefs.enabled) return;
    syncMersReminders(notificationPrefs, language).catch(() => undefined);
  }, [isHydrated, language, notificationPrefs]);

  const setNotificationPrefs = useCallback(
    async (next: Partial<NotificationPrefs>): Promise<ActionResult> => {
      const candidate: NotificationPrefs = {
        ...notifPrefsRef.current,
        ...next,
      };

      if (next.enabled === true && !notifPrefsRef.current.enabled) {
        const granted = await requestNotificationPermissions();
        if (!granted) {
          return {
            ok: false,
            error: NOTIFICATION_COPY[languageRef.current].permissionDenied,
          };
        }
      }

      setNotificationPrefsState(candidate);
      notifPrefsRef.current = candidate;
      await syncMersReminders(candidate, languageRef.current);
      return { ok: true };
    },
    []
  );

  const openInAppVideo = useCallback((video: ActiveVideoPayload) => {
    setActiveVideo(video);
  }, []);

  const closeInAppVideo = useCallback(() => {
    setActiveVideo(null);
  }, []);

  const maybeNotifyLive = useCallback(
    (live: { isLive: boolean; liveVideoId: string | null; liveTitle: string | null }) => {
      if (!isHydratedRef.current) return;
      if (!live.isLive || !live.liveVideoId) return;
      if (live.liveVideoId === lastNotifiedLiveRef.current) return;
      lastNotifiedLiveRef.current = live.liveVideoId;

      const prefs = notifPrefsRef.current;
      if (prefs.enabled && prefs.enVivo) {
        const copy = NOTIFICATION_COPY[languageRef.current];
        notifyInstantAlert(copy.liveNowTitle, live.liveTitle || copy.liveNowBody, 'cultos').catch(
          () => undefined
        );
      }
    },
    []
  );

  const refreshLiveStatus = useCallback(async () => {
    setIsCheckingLive(true);
    try {
      const live = await checkYouTubeLiveStatus();
      setIsLive(live.isLive);
      setLiveVideoId(live.liveVideoId);
      setLiveTitle(live.liveTitle);
      maybeNotifyLive(live);
    } finally {
      setIsCheckingLive(false);
    }
  }, [maybeNotifyLive]);

  const refreshAll = useCallback(async () => {
    setIsSyncingVideos(true);
    setIsCheckingLive(true);
    try {
      const [ytResult, verse, live, remoteBroadcasts] = await Promise.all([
        fetchLatestYouTubeVideos(MAX_RECENT_VIDEOS),
        fetchDailyVerse(),
        checkYouTubeLiveStatus(),
        fetchRemoteBroadcasts(30),
      ]);
      setVideos(ytResult.videos);
      setVideosFromLiveFeed(ytResult.fromLiveFeed);
      setDailyVerse(verse);
      setIsLive(live.isLive);
      setLiveVideoId(live.liveVideoId);
      setLiveTitle(live.liveTitle);
      if (remoteBroadcasts !== null) {
        setCustomBroadcasts(remoteBroadcasts);
      }
      setLastVideosSync(new Date().toISOString());
      maybeNotifyLive(live);
    } finally {
      setIsSyncingVideos(false);
      setIsCheckingLive(false);
    }
  }, [maybeNotifyLive]);

  useEffect(() => {
    refreshAll();
    const timer = setInterval(() => {
      refreshAll();
    }, AUTO_SYNC_INTERVAL_MS);

    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        refreshAll();
      }
    });

    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [refreshAll]);

  const currentAccount = useMemo(
    () => accounts.find((acc) => acc.id === currentAccountId) ?? null,
    [accounts, currentAccountId]
  );

  const isAdmin = currentAccount?.role === 'admin';
  const isModerator =
    currentAccount?.role === 'moderator' || currentAccount?.role === 'admin';
  const isPastor =
    currentAccount?.role === 'pastor' || currentAccount?.role === 'admin';

  const visibleCommunityPosts = useMemo(
    () =>
      communityPosts.filter((post) => {
        if (!post.isPrivateForPastors) return true;
        if (isPastor) return true;
        return Boolean(currentAccount && post.authorId === currentAccount.id);
      }),
    [communityPosts, currentAccount, isPastor]
  );

  const publicCommunityPosts = useMemo(
    () => communityPosts.filter((post) => !post.isPrivateForPastors),
    [communityPosts]
  );

  const reportedCommunityPosts = useMemo(
    () =>
      communityPosts.filter(
        (post) => !post.isPrivateForPastors && post.reportedByUserIds.length > 0
      ),
    [communityPosts]
  );

  const privatePastorPosts = useMemo(
    () => communityPosts.filter((post) => post.isPrivateForPastors),
    [communityPosts]
  );

  const broadcasts = useMemo(() => {
    const remoteIds = new Set(customBroadcasts.map((p) => p.id));
    return [
      ...customBroadcasts,
      ...INITIAL_BROADCASTS.filter((p) => !remoteIds.has(p.id)),
    ]
      .filter((post) => !post.isPastorsOnly || isPastor)
      .map((post) => ({
        ...post,
        likes: post.likes + (broadcastLikesDelta[post.id] ?? 0),
      }));
  }, [broadcastLikesDelta, customBroadcasts, isPastor]);

  const mutateCurrentAccount = useCallback(
    (updater: (acc: UserAccount) => UserAccount): ActionResult => {
      if (!currentAccountId) {
        return { ok: false, requiresAuth: true, error: t.errors.signInToSave };
      }
      setAccounts((prev) =>
        prev.map((acc) => (acc.id === currentAccountId ? updater(acc) : acc))
      );
      return { ok: true };
    },
    [currentAccountId, t.errors.signInToSave]
  );

  const registerAccount = useCallback(
    async (input: {
      displayName: string;
      username: string;
      password: string;
      email?: string;
      avatarUri?: string | null;
      rememberCredentials?: boolean;
    }): Promise<ActionResult> => {
      const displayName = input.displayName.trim();
      const username = sanitizeUsername(input.username);
      const email = (input.email ?? '').trim().toLowerCase();
      const password = input.password;

      if (!displayName) {
        return { ok: false, error: 'Escribe tu nombre visible.' };
      }
      if (username.length < 3) {
        return { ok: false, error: 'El usuario debe tener al menos 3 caracteres.' };
      }
      if (password.length < 6) {
        return { ok: false, error: 'La contraseña debe tener al menos 6 caracteres.' };
      }
      if (accounts.some((a) => a.username === username)) {
        return { ok: false, error: `El usuario @${username} ya existe.` };
      }
      if (email && accounts.some((a) => a.email && a.email === email)) {
        return { ok: false, error: 'Ese correo ya está registrado.' };
      }

      const salt = await generateSalt();
      const passwordHash = await hashPassword(password, salt);

      const newAcc: UserAccount = {
        id: makeId('usr'),
        email,
        provider: 'local',
        role: inferRole(username, email),
        passwordSalt: salt,
        passwordHash,
        displayName,
        username,
        bio: 'MERS · Un lugar de refugio',
        accentColor: theme.primary,
        avatarUri: input.avatarUri ?? null,
        likedVideoIds: [],
        savedVideoIds: [],
        favoriteVideoId: null,
        likedVerseIds: [],
        favoriteVerseId: null,
        likedBroadcastIds: [],
        createdAt: new Date().toISOString(),
      };

      setAccounts((prev) => [newAcc, ...prev]);
      setCurrentAccountId(newAcc.id);
      await secureSet(SESSION_STORE_KEY, newAcc.id);

      if (input.rememberCredentials !== false) {
        const creds = { username, password };
        setSavedCredentials(creds);
        await secureSet(CREDS_STORE_KEY, JSON.stringify(creds));
      } else {
        setSavedCredentials(null);
        await secureDelete(CREDS_STORE_KEY);
      }

      return { ok: true };
    },
    [accounts, theme.primary]
  );

  const loginWithCredentials = useCallback(
    async (input: {
      identifier: string;
      password: string;
      rememberCredentials?: boolean;
    }): Promise<ActionResult> => {
      const raw = input.identifier.trim().toLowerCase();
      const normalizedUser = sanitizeUsername(raw);

      if (!raw || !input.password) {
        return { ok: false, error: 'Ingresa tu usuario y contraseña.' };
      }

      const account = accounts.find(
        (a) => a.username === normalizedUser || (a.email && a.email === raw)
      );

      if (!account) {
        return { ok: false, error: 'No existe una cuenta con ese usuario.' };
      }
      if (!account.passwordHash || !account.passwordSalt) {
        return { ok: false, error: 'Esta cuenta no tiene contraseña registrada.' };
      }

      const computed = await hashPassword(input.password, account.passwordSalt);
      if (computed !== account.passwordHash) {
        return { ok: false, error: 'Contraseña incorrecta.' };
      }

      setCurrentAccountId(account.id);
      await secureSet(SESSION_STORE_KEY, account.id);

      if (input.rememberCredentials) {
        const creds = { username: account.username, password: input.password };
        setSavedCredentials(creds);
        await secureSet(CREDS_STORE_KEY, JSON.stringify(creds));
      } else {
        setSavedCredentials(null);
        await secureDelete(CREDS_STORE_KEY);
      }

      return { ok: true };
    },
    [accounts]
  );

  const linkGoogleAccount = useCallback(
    (input: {
      email: string;
      displayName: string;
      username: string;
      avatarUri?: string | null;
    }): ActionResult => {
      const email = input.email.trim().toLowerCase();
      const displayName = input.displayName.trim();
      const username = sanitizeUsername(input.username);

      if (!email || !email.includes('@')) {
        return { ok: false, error: t.errors.invalidEmail };
      }
      if (!displayName) {
        return { ok: false, error: t.errors.emptyName };
      }
      if (username.length < 3) {
        return { ok: false, error: t.errors.shortUsername };
      }

      const existingByEmail = accounts.find((a) => a.email === email);
      if (existingByEmail) {
        setCurrentAccountId(existingByEmail.id);
        secureSet(SESSION_STORE_KEY, existingByEmail.id).catch(() => undefined);
        return { ok: true };
      }

      if (accounts.some((a) => a.username === username)) {
        return { ok: false, error: t.errors.usernameTakenLocal(username) };
      }

      const newAcc: UserAccount = {
        id: makeId('usr'),
        email,
        provider: 'google',
        role: inferRole(username, email),
        displayName,
        username,
        bio: 'MERS · Un lugar de refugio',
        accentColor: theme.primary,
        avatarUri: input.avatarUri ?? null,
        likedVideoIds: [],
        savedVideoIds: [],
        favoriteVideoId: null,
        likedVerseIds: [],
        favoriteVerseId: null,
        likedBroadcastIds: [],
        createdAt: new Date().toISOString(),
      };

      setAccounts((prev) => [newAcc, ...prev]);
      setCurrentAccountId(newAcc.id);
      secureSet(SESSION_STORE_KEY, newAcc.id).catch(() => undefined);
      return { ok: true };
    },
    [accounts, t.errors, theme.primary]
  );

  const activateStaffMode = useCallback(
    (target: 'moderator' | 'pastor', code: string): ActionResult => {
      if (!currentAccountId) {
        return { ok: false, error: 'Inicia sesión primero.' };
      }
      const clean = code.trim();
      if (!clean) {
        return { ok: false, error: 'Ingresa el código de acceso.' };
      }

      if (clean === MERS_STAFF_CONFIG.adminCode) {
        mutateCurrentAccount((acc) => ({ ...acc, role: 'admin' }));
        return { ok: true };
      }
      if (target === 'moderator' && clean === MERS_STAFF_CONFIG.moderatorCode) {
        mutateCurrentAccount((acc) => ({
          ...acc,
          role: acc.role === 'admin' || acc.role === 'pastor' ? 'admin' : 'moderator',
        }));
        return { ok: true };
      }
      if (target === 'pastor' && clean === MERS_STAFF_CONFIG.pastorCode) {
        mutateCurrentAccount((acc) => ({
          ...acc,
          role: acc.role === 'admin' || acc.role === 'moderator' ? 'admin' : 'pastor',
        }));
        return { ok: true };
      }

      return { ok: false, error: 'Código incorrecto.' };
    },
    [currentAccountId, mutateCurrentAccount]
  );

  const resetRoleToUser = useCallback(
    () => mutateCurrentAccount((acc) => ({ ...acc, role: 'user' })),
    [mutateCurrentAccount]
  );

  const switchAccount = useCallback((accountId: string) => {
    setCurrentAccountId(accountId);
    secureSet(SESSION_STORE_KEY, accountId).catch(() => undefined);
  }, []);

  const signOut = useCallback(async () => {
    setCurrentAccountId(null);
    await secureDelete(SESSION_STORE_KEY);
  }, []);

  const clearSavedCredentials = useCallback(async () => {
    setSavedCredentials(null);
    await secureDelete(CREDS_STORE_KEY);
  }, []);

  const updateProfile = useCallback(
    (updates: {
      displayName: string;
      username: string;
      bio: string;
      accentColor: string;
      avatarUri?: string | null;
    }): ActionResult => {
      if (!currentAccountId) {
        return { ok: false, requiresAuth: true, error: t.errors.signInFirst };
      }
      const displayName = updates.displayName.trim();
      const username = sanitizeUsername(updates.username);
      const bio = updates.bio.trim().slice(0, 140);

      if (!displayName) return { ok: false, error: t.errors.emptyName };
      if (username.length < 3) return { ok: false, error: t.errors.shortUsername };

      const taken = accounts.some(
        (a) => a.id !== currentAccountId && a.username === username
      );
      if (taken) return { ok: false, error: t.errors.usernameTaken(username) };

      return mutateCurrentAccount((acc) => ({
        ...acc,
        displayName,
        username,
        bio,
        accentColor: updates.accentColor,
        avatarUri: updates.avatarUri !== undefined ? updates.avatarUri : acc.avatarUri,
      }));
    },
    [accounts, currentAccountId, mutateCurrentAccount, t.errors]
  );

  const updateAvatar = useCallback(
    (avatarUri: string | null) =>
      mutateCurrentAccount((acc) => ({ ...acc, avatarUri })),
    [mutateCurrentAccount]
  );

  const toggleVideoLike = useCallback(
    (videoId: string) =>
      mutateCurrentAccount((acc) => {
        const exists = acc.likedVideoIds.includes(videoId);
        return {
          ...acc,
          likedVideoIds: exists
            ? acc.likedVideoIds.filter((id) => id !== videoId)
            : [videoId, ...acc.likedVideoIds],
        };
      }),
    [mutateCurrentAccount]
  );

  const toggleSavedVideo = useCallback(
    (videoId: string) =>
      mutateCurrentAccount((acc) => {
        const exists = acc.savedVideoIds.includes(videoId);
        return {
          ...acc,
          savedVideoIds: exists
            ? acc.savedVideoIds.filter((id) => id !== videoId)
            : [videoId, ...acc.savedVideoIds],
        };
      }),
    [mutateCurrentAccount]
  );

  const toggleFavoriteVideo = useCallback(
    (videoId: string) =>
      mutateCurrentAccount((acc) => ({
        ...acc,
        favoriteVideoId: acc.favoriteVideoId === videoId ? null : videoId,
      })),
    [mutateCurrentAccount]
  );

  const toggleVerseLike = useCallback(
    (verseId: string) =>
      mutateCurrentAccount((acc) => {
        const exists = acc.likedVerseIds.includes(verseId);
        return {
          ...acc,
          likedVerseIds: exists
            ? acc.likedVerseIds.filter((id) => id !== verseId)
            : [verseId, ...acc.likedVerseIds],
        };
      }),
    [mutateCurrentAccount]
  );

  const toggleFavoriteVerse = useCallback(
    (verseId: string) =>
      mutateCurrentAccount((acc) => ({
        ...acc,
        favoriteVerseId: acc.favoriteVerseId === verseId ? null : verseId,
      })),
    [mutateCurrentAccount]
  );

  const toggleBroadcastLike = useCallback(
    (broadcastId: string): ActionResult => {
      if (!currentAccountId) {
        return { ok: false, requiresAuth: true, error: t.errors.signInToReact };
      }
      const alreadyLiked = currentAccount?.likedBroadcastIds.includes(broadcastId) ?? false;
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.id === currentAccountId
            ? {
                ...acc,
                likedBroadcastIds: alreadyLiked
                  ? acc.likedBroadcastIds.filter((id) => id !== broadcastId)
                  : [...acc.likedBroadcastIds, broadcastId],
              }
            : acc
        )
      );
      setBroadcastLikesDelta((prev) => ({
        ...prev,
        [broadcastId]: (prev[broadcastId] ?? 0) + (alreadyLiked ? -1 : 1),
      }));
      return { ok: true };
    },
    [currentAccount?.likedBroadcastIds, currentAccountId, t.errors.signInToReact]
  );

  const publishBroadcast = useCallback(
    async (input: {
      tag: BroadcastPost['tag'];
      title: string;
      body: string;
      isPastorsOnly?: boolean;
    }): Promise<ActionResult> => {
      if (!currentAccount) {
        return { ok: false, requiresAuth: true, error: t.errors.signInToPost };
      }
      if (!isPastor && !isModerator && !isAdmin) {
        return {
          ok: false,
          error: 'Solo pastores, moderadores y administradores pueden publicar avisos.',
        };
      }

      const title = input.title.trim().slice(0, 120);
      const body = input.body.trim().slice(0, 800);
      const isPastorsOnly = Boolean(input.isPastorsOnly);

      if (title.length < 3) {
        return { ok: false, error: 'Escribe un título breve para el aviso.' };
      }
      if (body.length < 5) {
        return { ok: false, error: 'Escribe el mensaje para la comunidad.' };
      }

      if (isSupabaseConfigured) {
        const remoteRes = await createRemoteBroadcast({
          tag: input.tag,
          title,
          body,
          isPastorsOnly,
        });
        if (!remoteRes.ok || !remoteRes.post) {
          return {
            ok: false,
            error: remoteRes.error ?? 'No se pudo publicar el aviso en la nube.',
          };
        }

        const savedPost = remoteRes.post;
        setCustomBroadcasts((prev) => [
          savedPost,
          ...prev.filter((p) => p.id !== savedPost.id),
        ]);
        return { ok: true };
      }

      const localizedEntry = { title, body };
      const newPost: BroadcastPost = {
        id: makeId('brd'),
        tag: input.tag,
        publishedAt: new Date().toISOString(),
        likes: 0,
        isPastorsOnly,
        localized: {
          es: localizedEntry,
          en: localizedEntry,
          pt: localizedEntry,
          fr: localizedEntry,
        },
      };

      setCustomBroadcasts((prev) => [newPost, ...prev]);
      return { ok: true };
    },
    [currentAccount, isAdmin, isModerator, isPastor, t.errors.signInToPost]
  );

  const deleteBroadcast = useCallback(
    async (broadcastId: string): Promise<ActionResult> => {
      if (!currentAccount) {
        return { ok: false, requiresAuth: true, error: t.errors.signInToPost };
      }
      if (!isModerator && !isPastor && !isAdmin) {
        return {
          ok: false,
          error: 'Solo pastores, moderadores y administradores pueden eliminar difusiones.',
        };
      }

      if (isSupabaseConfigured) {
        const res = await deleteRemoteBroadcast(broadcastId);
        if (!res.ok) {
          return {
            ok: false,
            error: res.error ?? 'No se pudo eliminar la difusión en la nube.',
          };
        }
      }

      setCustomBroadcasts((prev) => prev.filter((post) => post.id !== broadcastId));
      return { ok: true };
    },
    [currentAccount, isAdmin, isModerator, isPastor, t.errors.signInToPost]
  );

  const addCommunityPost = useCallback(
    (input: {
      category: CommunityCategory;
      text: string;
      isAnonymous: boolean;
      isPrivateForPastors: boolean;
    }): ActionResult => {
      if (!currentAccount) {
        return { ok: false, requiresAuth: true, error: t.errors.signInToPost };
      }
      const trimmed = input.text.trim();
      if (trimmed.length < 5) {
        return { ok: false, error: t.errors.shortMessage };
      }

      const newPost: CommunityPost = {
        id: makeId('msg'),
        category: input.category,
        authorId: currentAccount.id,
        authorName: currentAccount.displayName,
        authorUsername: currentAccount.username,
        isAnonymous: input.isAnonymous,
        isPrivateForPastors: input.isPrivateForPastors,
        text: trimmed.slice(0, 500),
        createdAt: new Date().toISOString(),
        supportCount: 0,
        supportedByUserIds: [],
        comments: [],
        reportedByUserIds: [],
      };

      setCommunityPosts((prev) => [newPost, ...prev]);
      return { ok: true };
    },
    [currentAccount, t.errors.shortMessage, t.errors.signInToPost]
  );

  const togglePostSupport = useCallback(
    (postId: string): ActionResult => {
      if (!currentAccountId) {
        return { ok: false, requiresAuth: true, error: t.errors.signInToSupport };
      }
      setCommunityPosts((prev) =>
        prev.map((post) => {
          if (post.id !== postId) return post;
          const exists = post.supportedByUserIds.includes(currentAccountId);
          return {
            ...post,
            supportCount: Math.max(0, post.supportCount + (exists ? -1 : 1)),
            supportedByUserIds: exists
              ? post.supportedByUserIds.filter((id) => id !== currentAccountId)
              : [...post.supportedByUserIds, currentAccountId],
          };
        })
      );
      return { ok: true };
    },
    [currentAccountId, t.errors.signInToSupport]
  );

  const addPostComment = useCallback(
    (postId: string, text: string): ActionResult => {
      if (!currentAccount) {
        return { ok: false, requiresAuth: true, error: t.errors.signInToComment };
      }
      const trimmed = text.trim();
      if (!trimmed) return { ok: false, error: t.errors.emptyComment };

      setCommunityPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                comments: [
                  ...post.comments,
                  {
                    id: makeId('cmt'),
                    authorId: currentAccount.id,
                    authorLabel: `@${currentAccount.username}`,
                    text: trimmed.slice(0, 260),
                    createdAt: new Date().toISOString(),
                  },
                ],
              }
            : post
        )
      );
      return { ok: true };
    },
    [currentAccount, t.errors.emptyComment, t.errors.signInToComment]
  );

  const reportPost = useCallback(
    (postId: string): ActionResult => {
      if (!currentAccountId) {
        return { ok: false, requiresAuth: true, error: t.errors.signInToReport };
      }
      setCommunityPosts((prev) =>
        prev.map((post) =>
          post.id === postId && !post.reportedByUserIds.includes(currentAccountId)
            ? { ...post, reportedByUserIds: [...post.reportedByUserIds, currentAccountId] }
            : post
        )
      );
      return { ok: true };
    },
    [currentAccountId, t.errors.signInToReport]
  );

  const deleteOwnPost = useCallback(
    (postId: string): ActionResult => {
      if (!currentAccountId) return { ok: false, requiresAuth: true };
      setCommunityPosts((prev) =>
        prev.filter((post) => !(post.id === postId && post.authorId === currentAccountId))
      );
      return { ok: true };
    },
    [currentAccountId]
  );

  const deletePostAsModerator = useCallback(
    (postId: string): ActionResult => {
      if (!isModerator && !isPastor && !isAdmin) {
        return {
          ok: false,
          error: 'Solo pastores, moderadores y administradores pueden eliminar mensajes.',
        };
      }
      setCommunityPosts((prev) => prev.filter((post) => post.id !== postId));
      return { ok: true };
    },
    [isAdmin, isModerator, isPastor]
  );

  const dismissPostReports = useCallback(
    (postId: string): ActionResult => {
      if (!isModerator) return { ok: false, error: 'Requiere modo moderador.' };
      setCommunityPosts((prev) =>
        prev.map((post) =>
          post.id === postId ? { ...post, reportedByUserIds: [] } : post
        )
      );
      return { ok: true };
    },
    [isModerator]
  );

  const savePastorMeta = useCallback(
    (postId: string, attended: boolean, note?: string): ActionResult => {
      if (!isPastor || !currentAccount) {
        return { ok: false, error: 'Requiere modo pastores.' };
      }
      setPastorMeta((prev) => ({
        ...prev,
        [postId]: {
          attended,
          note: note !== undefined ? note.trim().slice(0, 300) : prev[postId]?.note,
          updatedAt: new Date().toISOString(),
          updatedBy: currentAccount.displayName,
        },
      }));
      return { ok: true };
    },
    [currentAccount, isPastor]
  );

  const value = useMemo(
    () => ({
      isHydrated,
      language,
      setLanguage,
      t,
      themeId,
      setThemeId,
      theme,
      uiScale,
      setUiScale,
      scFont,
      scSpace,
      notificationPrefs,
      setNotificationPrefs,
      accounts,
      currentAccount,
      savedCredentials,
      isAdmin,
      isModerator,
      isPastor,
      activeVideo,
      openInAppVideo,
      closeInAppVideo,
      videos,
      videosFromLiveFeed,
      isSyncingVideos,
      lastVideosSync,
      isLive,
      liveVideoId,
      liveTitle,
      isCheckingLive,
      refreshLiveStatus,
      dailyVerse,
      broadcasts,
      communityPosts,
      visibleCommunityPosts,
      publicCommunityPosts,
      reportedCommunityPosts,
      privatePastorPosts,
      pastorMeta,
      refreshAll,
      registerAccount,
      loginWithCredentials,
      linkGoogleAccount,
      activateStaffMode,
      resetRoleToUser,
      switchAccount,
      signOut,
      clearSavedCredentials,
      updateProfile,
      updateAvatar,
      toggleVideoLike,
      toggleSavedVideo,
      toggleFavoriteVideo,
      toggleVerseLike,
      toggleFavoriteVerse,
      toggleBroadcastLike,
      publishBroadcast,
      deleteBroadcast,
      addCommunityPost,
      togglePostSupport,
      addPostComment,
      reportPost,
      deleteOwnPost,
      deletePostAsModerator,
      dismissPostReports,
      savePastorMeta,
    }),
    [
      isHydrated,
      language,
      t,
      themeId,
      theme,
      uiScale,
      scFont,
      scSpace,
      notificationPrefs,
      setNotificationPrefs,
      accounts,
      currentAccount,
      savedCredentials,
      isAdmin,
      isModerator,
      isPastor,
      activeVideo,
      openInAppVideo,
      closeInAppVideo,
      videos,
      videosFromLiveFeed,
      isSyncingVideos,
      lastVideosSync,
      isLive,
      liveVideoId,
      liveTitle,
      isCheckingLive,
      refreshLiveStatus,
      dailyVerse,
      broadcasts,
      communityPosts,
      visibleCommunityPosts,
      publicCommunityPosts,
      reportedCommunityPosts,
      privatePastorPosts,
      pastorMeta,
      refreshAll,
      registerAccount,
      loginWithCredentials,
      linkGoogleAccount,
      activateStaffMode,
      resetRoleToUser,
      switchAccount,
      signOut,
      clearSavedCredentials,
      updateProfile,
      updateAvatar,
      toggleVideoLike,
      toggleSavedVideo,
      toggleFavoriteVideo,
      toggleVerseLike,
      toggleFavoriteVerse,
      toggleBroadcastLike,
      publishBroadcast,
      deleteBroadcast,
      addCommunityPost,
      togglePostSupport,
      addPostComment,
      reportPost,
      deleteOwnPost,
      deletePostAsModerator,
      dismissPostReports,
      savePastorMeta,
    ]
  );

  return <MersContext.Provider value={value}>{children}</MersContext.Provider>;
}

export function useMers(): MersContextValue {
  const ctx = useContext(MersContext);
  if (!ctx) throw new Error('useMers debe usarse dentro de MersProvider');
  return ctx;
}