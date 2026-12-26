import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { LanguageCode } from '../i18n/translations';

const STORAGE_KEY = 'mers_bible_user_state_v1';

export type HighlightColor = 'gold' | 'green' | 'blue' | 'purple' | 'coral';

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
    id: 'gold',
    hex: '#FBBF24',
    bgDark: 'rgba(251, 191, 36, 0.22)',
    bgLight: 'rgba(251, 191, 36, 0.28)',
    label: { es: 'Dorado', en: 'Gold', pt: 'Dourado', fr: 'Or' },
  },
  {
    id: 'green',
    hex: '#34D399',
    bgDark: 'rgba(52, 211, 153, 0.22)',
    bgLight: 'rgba(52, 211, 153, 0.24)',
    label: { es: 'Verde', en: 'Green', pt: 'Verde', fr: 'Vert' },
  },
  {
    id: 'blue',
    hex: '#60A5FA',
    bgDark: 'rgba(96, 165, 250, 0.24)',
    bgLight: 'rgba(96, 165, 250, 0.24)',
    label: { es: 'Azul', en: 'Blue', pt: 'Azul', fr: 'Bleu' },
  },
  {
    id: 'purple',
    hex: '#A78BFA',
    bgDark: 'rgba(167, 139, 250, 0.24)',
    bgLight: 'rgba(167, 139, 250, 0.24)',
    label: { es: 'Lila', en: 'Purple', pt: 'Lilás', fr: 'Violet' },
  },
  {
    id: 'coral',
    hex: '#FB7185',
    bgDark: 'rgba(251, 113, 133, 0.22)',
    bgLight: 'rgba(251, 113, 133, 0.22)',
    label: { es: 'Coral', en: 'Coral', pt: 'Coral', fr: 'Corail' },
  },
];

export const HIGHLIGHT_BY_ID = new Map(HIGHLIGHT_COLORS.map((c) => [c.id, c]));

export function verseKey(bookId: string, chapter: number, verse: number): string {
  return `${bookId}:${chapter}:${verse}`;
}

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

const DEFAULT_STATE: BibleUserState = {
  highlights: {},
  bookmarks: [],
  notes: {},
  history: [],
  lastPosition: { bookId: 'JHN', chapter: 3, version: 'rvr' },
  recentSearches: [],
  readerPrefs: {
    fontSize: 18,
    lineHeightScale: 1.58,
    serif: false,
    showVerseNumbers: true,
    versePerLine: true,
  },
  planProgress: {},
  streak: { count: 0, lastDate: '' },
};

export function useBibleUserStore() {
  const [state, setState] = useState<BibleUserState>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);
  const stateRef = useRef<BibleUserState>(DEFAULT_STATE);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (cancelled) return;
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<BibleUserState>;
          const merged: BibleUserState = {
            ...DEFAULT_STATE,
            ...parsed,
            readerPrefs: {
              ...DEFAULT_STATE.readerPrefs,
              ...(parsed.readerPrefs ?? {}),
            },
            lastPosition: {
              ...DEFAULT_STATE.lastPosition,
              ...(parsed.lastPosition ?? {}),
            },
            streak: {
              ...DEFAULT_STATE.streak,
              ...(parsed.streak ?? {}),
            },
          };
          stateRef.current = merged;
          setState(merged);
        }
      })
      .catch(() => {
        // Mantiene estado por defecto
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const commit = useCallback((updater: (prev: BibleUserState) => BibleUserState) => {
    const next = updater(stateRef.current);
    stateRef.current = next;
    setState(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {
      // Mantiene cambios en memoria si falla almacenamiento
    });
  }, []);

  const setHighlight = useCallback(
    (
      items: Array<{ bookId: string; chapter: number; verse: number; text: string; version: string }>,
      color: HighlightColor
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
    [commit]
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
    [commit]
  );

  const toggleBookmark = useCallback(
    (item: { bookId: string; chapter: number; verse: number; text: string; version: string }) => {
      const id = verseKey(item.bookId, item.chapter, item.verse);
      commit((prev) => {
        const exists = prev.bookmarks.some((b) => b.id === id);
        return {
          ...prev,
          bookmarks: exists
            ? prev.bookmarks.filter((b) => b.id !== id)
            : [{ id, ...item, createdAt: new Date().toISOString() }, ...prev.bookmarks],
        };
      });
    },
    [commit]
  );

  const removeBookmark = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        bookmarks: prev.bookmarks.filter((b) => b.id !== id),
      }));
    },
    [commit]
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
    [commit]
  );

  const deleteNote = useCallback(
    (key: string) => {
      commit((prev) => {
        const nextNotes = { ...prev.notes };
        delete nextNotes[key];
        return { ...prev, notes: nextNotes };
      });
    },
    [commit]
  );

  const recordChapterRead = useCallback(
    (bookId: string, chapter: number, version: string) => {
      const today = getLocalDateKey();
      const yesterday = getYesterdayKey();
      const nowIso = new Date().toISOString();

      commit((prev) => {
        const filtered = prev.history.filter(
          (h) => !(h.bookId === bookId && h.chapter === chapter)
        );
        const nextHistory: HistoryEntry[] = [
          { bookId, chapter, version, readAt: nowIso },
          ...filtered,
        ].slice(0, 30);

        let nextStreak = prev.streak;
        if (prev.streak.lastDate !== today) {
          const count = prev.streak.lastDate === yesterday ? prev.streak.count + 1 : 1;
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
    [commit]
  );

  const addRecentSearch = useCallback(
    (query: string) => {
      const trimmed = query.trim();
      if (trimmed.length < 3) return;
      commit((prev) => ({
        ...prev,
        recentSearches: [
          trimmed,
          ...prev.recentSearches.filter((q) => q.toLowerCase() !== trimmed.toLowerCase()),
        ].slice(0, 10),
      }));
    },
    [commit]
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
    [commit]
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
    [commit]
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