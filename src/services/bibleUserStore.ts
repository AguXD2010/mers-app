import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useRef, useState } from "react";
import type { LanguageCode } from "../i18n/translations";

const STORAGE_KEY = "mers_bible_user_state_v1";

export type HighlightColor = "gold" | "green" | "blue" | "purple" | "coral";

export interface HighlightEntry {
  color: HighlightColor;
  bookId: string;
  chapter: number;
  verse: number;
  text: string;
  version: string;
  updatedAt: string;
}

export interface BookmarkEntry {
  id: string;
  bookId: string;
  chapter: number;
  verse: number;
  text: string;
  version: string;
  createdAt: string;
}

export interface NoteEntry {
  bookId: string;
  chapter: number;
  verse: number;
  verseText: string;
  version: string;
  content: string;
  updatedAt: string;
}

export interface HistoryEntry {
  bookId: string;
  chapter: number;
  version: string;
  readAt: string;
}

export interface ReaderPrefs {
  fontSize: number;
  lineHeightScale: number;
  serif: boolean;
  showVerseNumbers: boolean;
  versePerLine: boolean;
}

export interface BibleUserState {
  highlights: Record<string, HighlightEntry>;
  bookmarks: BookmarkEntry[];
  notes: Record<string, NoteEntry>;
  history: HistoryEntry[];
  lastPosition: { bookId: string; chapter: number; version: string };
  recentSearches: string[];
  readerPrefs: ReaderPrefs;
  planProgress: Record<string, number[]>;
  streak: { count: number; lastDate: string };
}

export const HIGHLIGHT_COLORS: Array<{
  id: HighlightColor;
  hex: string;
  bgDark: string;
  bgLight: string;
  label: Record<LanguageCode, string>;
}> = [
  {
    id: "gold",
    hex: "#FBBF24",
    bgDark: "rgba(251, 191, 36, 0.22)",
    bgLight: "rgba(251, 191, 36, 0.28)",
    label: { es: "Dorado", en: "Gold", pt: "Dourado", fr: "Or" },
  },
  {
    id: "green",
    hex: "#34D399",
    bgDark: "rgba(52, 211, 153, 0.22)",
    bgLight: "rgba(52, 211, 153, 0.24)",
    label: { es: "Verde", en: "Green", pt: "Verde", fr: "Vert" },
  },
  {
    id: "blue",
    hex: "#60A5FA",
    bgDark: "rgba(96, 165, 250, 0.24)",
    bgLight: "rgba(96, 165, 250, 0.24)",
    label: { es: "Azul", en: "Blue", pt: "Azul", fr: "Bleu" },
  },
  {
    id: "purple",
    hex: "#A78BFA",
    bgDark: "rgba(167, 139, 250, 0.24)",
    bgLight: "rgba(167, 139, 250, 0.24)",
    label: { es: "Lila", en: "Purple", pt: "Lilás", fr: "Violet" },
  },
  {
    id: "coral",
    hex: "#FB7185",
    bgDark: "rgba(251, 113, 133, 0.22)",
    bgLight: "rgba(251, 113, 133, 0.22)",
    label: { es: "Coral", en: "Coral", pt: "Coral", fr: "Corail" },
  },
];

export const HIGHLIGHT_BY_ID = new Map(HIGHLIGHT_COLORS.map((c) => [c.id, c]));

export function verseKey(
  bookId: string,
  chapter: number,
  verse: number,
): string {
  return `${bookId}:${chapter}:${verse}`;
}

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(now = new Date()): string {
  const d = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    12,
    0,
    0,
    0,
  );
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

const DEFAULT_LAST_POSITION = { bookId: "JHN", chapter: 3, version: "rvr" };
const DEFAULT_READER_PREFS: ReaderPrefs = {
  fontSize: 18,
  lineHeightScale: 1.58,
  serif: false,
  showVerseNumbers: true,
  versePerLine: true,
};

function createDefaultState(): BibleUserState {
  return {
    highlights: {},
    bookmarks: [],
    notes: {},
    history: [],
    lastPosition: { ...DEFAULT_LAST_POSITION },
    recentSearches: [],
    readerPrefs: { ...DEFAULT_READER_PREFS },
    planProgress: {},
    streak: { count: 0, lastDate: "" },
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function isPositiveInt(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 1;
}

function sanitizeBibleUserState(raw: unknown): BibleUserState {
  const base = createDefaultState();
  if (!isPlainObject(raw)) return base;

  if (isPlainObject(raw.highlights)) {
    const highlights: Record<string, HighlightEntry> = {};
    for (const [k, v] of Object.entries(raw.highlights)) {
      if (
        isPlainObject(v) &&
        typeof v.color === "string" &&
        HIGHLIGHT_BY_ID.has(v.color as HighlightColor) &&
        typeof v.bookId === "string" &&
        isPositiveInt(v.chapter) &&
        isPositiveInt(v.verse) &&
        typeof v.text === "string" &&
        typeof v.version === "string" &&
        typeof v.updatedAt === "string"
      ) {
        highlights[k] = {
          color: v.color as HighlightColor,
          bookId: v.bookId,
          chapter: Math.floor(v.chapter),
          verse: Math.floor(v.verse),
          text: v.text,
          version: v.version,
          updatedAt: v.updatedAt,
        };
      }
    }
    base.highlights = highlights;
  }

  if (Array.isArray(raw.bookmarks)) {
    base.bookmarks = raw.bookmarks
      .filter(
        (v): v is BookmarkEntry =>
          isPlainObject(v) &&
          typeof v.id === "string" &&
          typeof v.bookId === "string" &&
          isPositiveInt(v.chapter) &&
          isPositiveInt(v.verse) &&
          typeof v.text === "string" &&
          typeof v.version === "string" &&
          typeof v.createdAt === "string",
      )
      .map((v) => ({
        ...v,
        chapter: Math.floor(v.chapter),
        verse: Math.floor(v.verse),
      }));
  }

  if (isPlainObject(raw.notes)) {
    const notes: Record<string, NoteEntry> = {};
    for (const [k, v] of Object.entries(raw.notes)) {
      if (
        isPlainObject(v) &&
        typeof v.bookId === "string" &&
        isPositiveInt(v.chapter) &&
        isPositiveInt(v.verse) &&
        typeof v.verseText === "string" &&
        typeof v.version === "string" &&
        typeof v.content === "string" &&
        typeof v.updatedAt === "string"
      ) {
        notes[k] = {
          bookId: v.bookId,
          chapter: Math.floor(v.chapter),
          verse: Math.floor(v.verse),
          verseText: v.verseText,
          version: v.version,
          content: v.content,
          updatedAt: v.updatedAt,
        };
      }
    }
    base.notes = notes;
  }

  if (Array.isArray(raw.history)) {
    base.history = raw.history
      .filter(
        (v): v is HistoryEntry =>
          isPlainObject(v) &&
          typeof v.bookId === "string" &&
          isPositiveInt(v.chapter) &&
          typeof v.version === "string" &&
          typeof v.readAt === "string",
      )
      .map((v) => ({ ...v, chapter: Math.floor(v.chapter) }))
      .slice(0, 30);
  }

  if (isPlainObject(raw.lastPosition)) {
    const lp = raw.lastPosition;
    base.lastPosition = {
      bookId:
        typeof lp.bookId === "string" && lp.bookId.trim()
          ? lp.bookId
          : DEFAULT_LAST_POSITION.bookId,
      chapter: isPositiveInt(lp.chapter)
        ? Math.floor(lp.chapter)
        : DEFAULT_LAST_POSITION.chapter,
      version:
        typeof lp.version === "string" && lp.version.trim()
          ? lp.version
          : DEFAULT_LAST_POSITION.version,
    };
  }

  if (Array.isArray(raw.recentSearches)) {
    base.recentSearches = raw.recentSearches
      .filter((q): q is string => typeof q === "string" && q.trim().length > 0)
      .slice(0, 10);
  }

  if (isPlainObject(raw.readerPrefs)) {
    const rp = raw.readerPrefs;
    base.readerPrefs = {
      fontSize:
        typeof rp.fontSize === "number" &&
        Number.isFinite(rp.fontSize) &&
        rp.fontSize >= 10 &&
        rp.fontSize <= 48
          ? rp.fontSize
          : DEFAULT_READER_PREFS.fontSize,
      lineHeightScale:
        typeof rp.lineHeightScale === "number" &&
        Number.isFinite(rp.lineHeightScale) &&
        rp.lineHeightScale >= 1.1 &&
        rp.lineHeightScale <= 2.5
          ? rp.lineHeightScale
          : DEFAULT_READER_PREFS.lineHeightScale,
      serif:
        typeof rp.serif === "boolean" ? rp.serif : DEFAULT_READER_PREFS.serif,
      showVerseNumbers:
        typeof rp.showVerseNumbers === "boolean"
          ? rp.showVerseNumbers
          : DEFAULT_READER_PREFS.showVerseNumbers,
      versePerLine:
        typeof rp.versePerLine === "boolean"
          ? rp.versePerLine
          : DEFAULT_READER_PREFS.versePerLine,
    };
  }

  if (isPlainObject(raw.planProgress)) {
    const planProgress: Record<string, number[]> = {};
    for (const [planId, days] of Object.entries(raw.planProgress)) {
      if (Array.isArray(days)) {
        const cleanDays = Array.from(
          new Set(days.filter(isPositiveInt).map((d) => Math.floor(d))),
        ).sort((a, b) => a - b);
        planProgress[planId] = cleanDays;
      }
    }
    base.planProgress = planProgress;
  }

  if (isPlainObject(raw.streak)) {
    const count =
      typeof raw.streak.count === "number" &&
      Number.isFinite(raw.streak.count) &&
      raw.streak.count >= 0
        ? Math.floor(raw.streak.count)
        : 0;
    const lastDate =
      typeof raw.streak.lastDate === "string" ? raw.streak.lastDate : "";
    base.streak = { count, lastDate };
  }

  return base;
}

export function useBibleUserStore(accountId?: string | null) {
  const storageKey =
    accountId && accountId.trim()
      ? `${STORAGE_KEY}:${accountId.trim()}`
      : STORAGE_KEY;

  const [state, setState] = useState<BibleUserState>(() =>
    createDefaultState(),
  );
  const [loaded, setLoaded] = useState(false);

  const stateRef = useRef<BibleUserState>(state);
  const loadedRef = useRef(false);
  const storageKeyRef = useRef(storageKey);
  const pendingQueueRef = useRef<
    Array<(prev: BibleUserState) => BibleUserState>
  >([]);
  const latestPayloadByKeyRef = useRef(new Map());
  const writeInFlightRef = useRef(false);

  const flushWrites = useCallback(function run() {
    if (writeInFlightRef.current) return;
    const nextEntry = latestPayloadByKeyRef.current.entries().next();
    if (nextEntry.done) return;
    const [targetKey, payload] = nextEntry.value;
    latestPayloadByKeyRef.current.delete(keyOrTarget(targetKey));
    writeInFlightRef.current = true;
    AsyncStorage.setItem(targetKey, payload)
      .catch(() => {
        // Mantiene cambios en memoria si falla almacenamiento
      })
      .finally(() => {
        writeInFlightRef.current = false;
        run();
      });
  }, []);

  const enqueueWrite = useCallback(
    (key: string, payload: string) => {
      latestPayloadByKeyRef.current.set(key, payload);
      flushWrites();
    },
    [flushWrites],
  );

  useEffect(() => {
    let cancelled = false;
    storageKeyRef.current = storageKey;
    loadedRef.current = false;
    pendingQueueRef.current = [];

    const initial = createDefaultState();
    stateRef.current = initial;
    setState(initial);
    setLoaded(false);

    AsyncStorage.getItem(storageKey)
      .then((raw) => {
        if (cancelled) return;
        let next = createDefaultState();
        if (raw) {
          try {
            next = sanitizeBibleUserState(JSON.parse(raw));
          } catch {
            next = createDefaultState();
          }
        }
        if (pendingQueueRef.current.length > 0) {
          for (const updater of pendingQueueRef.current) {
            next = updater(next);
          }
          pendingQueueRef.current = [];
          enqueueWrite(storageKey, JSON.stringify(next));
        }
        stateRef.current = next;
        setState(next);
      })
      .catch(() => {
        if (cancelled) return;
        // Si falló la lectura, conserva mutaciones en memoria sin pisar almacenamiento
        let next = createDefaultState();
        if (pendingQueueRef.current.length > 0) {
          for (const updater of pendingQueueRef.current) {
            next = updater(next);
          }
          pendingQueueRef.current = [];
        }
        stateRef.current = next;
        setState(next);
      })
      .finally(() => {
        if (!cancelled) {
          loadedRef.current = true;
          setLoaded(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [storageKey, enqueueWrite]);

  const commit = useCallback(
    (updater: (prev: BibleUserState) => BibleUserState) => {
      const next = updater(stateRef.current);
      stateRef.current = next;
      setState(next);
      if (!loadedRef.current) {
        pendingQueueRef.current.push(updater);
        return;
      }
      enqueueWrite(storageKeyRef.current, JSON.stringify(next));
    },
    [enqueueWrite],
  );

  const setHighlight = useCallback(
    (
      items: Array<{
        bookId: string;
        chapter: number;
        verse: number;
        text: string;
        version: string;
      }>,
      color: HighlightColor,
    ) => {
      const now = new Date().toISOString();
      commit((prev) => {
        const nextHighlights = { ...prev.highlights };
        for (const item of items) {
          nextHighlights[verseKey(item.bookId, item.chapter, item.verse)] = {
            color,
            ...item,
            updatedAt: now,
          };
        }
        return { ...prev, highlights: nextHighlights };
      });
    },
    [commit],
  );

  const clearHighlight = useCallback(
    (keys: string[]) => {
      commit((prev) => {
        const nextHighlights = { ...prev.highlights };
        for (const key of keys) {
          delete nextHighlights[key];
        }
        return { ...prev, highlights: nextHighlights };
      });
    },
    [commit],
  );

  const toggleBookmark = useCallback(
    (item: {
      bookId: string;
      chapter: number;
      verse: number;
      text: string;
      version: string;
    }) => {
      const id = verseKey(item.bookId, item.chapter, item.verse);
      commit((prev) => {
        const exists = prev.bookmarks.some((b) => b.id === id);
        return {
          ...prev,
          bookmarks: exists
            ? prev.bookmarks.filter((b) => b.id !== id)
            : [
                { id, ...item, createdAt: new Date().toISOString() },
                ...prev.bookmarks,
              ],
        };
      });
    },
    [commit],
  );

  const removeBookmark = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        bookmarks: prev.bookmarks.filter((b) => b.id !== id),
      }));
    },
    [commit],
  );

  const saveNote = useCallback(
    (item: {
      bookId: string;
      chapter: number;
      verse: number;
      verseText: string;
      version: string;
      content: string;
    }) => {
      const trimmed = item.content.trim();
      const key = verseKey(item.bookId, item.chapter, item.verse);
      commit((prev) => {
        const nextNotes = { ...prev.notes };
        if (!trimmed) {
          delete nextNotes[key];
        } else {
          nextNotes[key] = {
            ...item,
            content: trimmed,
            updatedAt: new Date().toISOString(),
          };
        }
        return { ...prev, notes: nextNotes };
      });
    },
    [commit],
  );

  const deleteNote = useCallback(
    (key: string) => {
      commit((prev) => {
        const nextNotes = { ...prev.notes };
        delete nextNotes[key];
        return { ...prev, notes: nextNotes };
      });
    },
    [commit],
  );

  const recordChapterRead = useCallback(
    (bookId: string, chapter: number, version: string) => {
      const now = new Date();
      const today = getLocalDateKey(now);
      const yesterday = getYesterdayKey(now);
      const nowIso = now.toISOString();

      commit((prev) => {
        const filtered = prev.history.filter(
          (h) => !(h.bookId === bookId && h.chapter === chapter),
        );
        const nextHistory: HistoryEntry[] = [
          { bookId, chapter, version, readAt: nowIso },
          ...filtered,
        ].slice(0, 30);

        let nextStreak = prev.streak;
        if (prev.streak.lastDate !== today) {
          const count =
            prev.streak.lastDate === yesterday ? prev.streak.count + 1 : 1;
          nextStreak = { count, lastDate: today };
        }

        return {
          ...prev,
          lastPosition: { bookId, chapter, version },
          history: nextHistory,
          streak: nextStreak,
        };
      });
    },
    [commit],
  );

  const addRecentSearch = useCallback(
    (query: string) => {
      const trimmed = query.trim();
      if (trimmed.length < 3) return;
      commit((prev) => ({
        ...prev,
        recentSearches: [
          trimmed,
          ...prev.recentSearches.filter(
            (q) => q.toLowerCase() !== trimmed.toLowerCase(),
          ),
        ].slice(0, 10),
      }));
    },
    [commit],
  );

  const clearRecentSearches = useCallback(() => {
    commit((prev) => ({ ...prev, recentSearches: [] }));
  }, [commit]);

  const updatePrefs = useCallback(
    (patch: Partial<ReaderPrefs>) => {
      commit((prev) => ({
        ...prev,
        readerPrefs: { ...prev.readerPrefs, ...patch },
      }));
    },
    [commit],
  );

  const togglePlanDay = useCallback(
    (planId: string, day: number) => {
      commit((prev) => {
        const current = prev.planProgress[planId] ?? [];
        const exists = current.includes(day);
        const nextDays = exists
          ? current.filter((d) => d !== day)
          : [...current, day].sort((a, b) => a - b);
        return {
          ...prev,
          planProgress: { ...prev.planProgress, [planId]: nextDays },
        };
      });
    },
    [commit],
  );

  return {
    state,
    loaded,
    setHighlight,
    clearHighlight,
    toggleBookmark,
    removeBookmark,
    saveNote,
    deleteNote,
    recordChapterRead,
    addRecentSearch,
    clearRecentSearches,
    updatePrefs,
    togglePlanDay,
  };
}

function keyOrTarget(key: string): string {
  return key;
}
