import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { LanguageCode } from '../i18n/translations';

export type WeekdayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Lunes ... 6 = Domingo

export interface WeeklyActivity {
  id: string;
  day: WeekdayIndex;
  title: string;
  note?: string;
  inPersonTime: string;
  streamTime?: string;
  createdByRole: 'moderator' | 'pastor';
  createdByName?: string;
  createdAt: string;
}

export interface WeeklyActivityInput {
  day: WeekdayIndex;
  title: string;
  note?: string;
  inPersonTime: string;
  streamTime?: string;
  createdByRole: 'moderator' | 'pastor';
  createdByName?: string;
}

export const DAY_LABELS: Record<
  LanguageCode,
  { short: string[]; full: string[] }
> = {
  es: {
    short: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
    full: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
  },
  en: {
    short: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    full: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  },
  pt: {
    short: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
    full: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'],
  },
  fr: {
    short: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    full: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'],
  },
};

const STORAGE_KEY = 'mers_weekly_activities_v1';

let memoryActivities: WeeklyActivity[] = [];
let hydrated = false;
let hydratingPromise: Promise<void> | null = null;
const listeners = new Set<(items: WeeklyActivity[]) => void>();

function parseTimeMinutes(time: string): number {
  const match = time.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return 9999;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function normalizeTimeInput(raw: string): string | null {
  let cleaned = raw.trim().replace(/\./g, ':');
  if (!cleaned) return null;

  if (/^\d{3,4}$/.test(cleaned)) {
    cleaned = `${cleaned.slice(0, -2)}:${cleaned.slice(-2)}`;
  }

  const match = cleaned.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;

  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;

  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function sortActivities(list: WeeklyActivity[]): WeeklyActivity[] {
  return [...list].sort(
    (a, b) =>
      a.day - b.day ||
      parseTimeMinutes(a.inPersonTime) - parseTimeMinutes(b.inPersonTime) ||
      a.createdAt.localeCompare(b.createdAt)
  );
}

function emit() {
  for (const listener of listeners) {
    listener(memoryActivities);
  }
}

function isValidActivity(value: unknown): value is WeeklyActivity {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<WeeklyActivity>;
  return (
    typeof item.id === 'string' &&
    typeof item.day === 'number' &&
    item.day >= 0 &&
    item.day <= 6 &&
    typeof item.title === 'string' &&
    typeof item.inPersonTime === 'string'
  );
}

async function persist(next: WeeklyActivity[]) {
  hydrated = true;
  memoryActivities = sortActivities(next);
  emit();
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(memoryActivities));
  } catch {
    // Mantiene el estado en memoria si el almacenamiento falla.
  }
}

export function hydrateWeeklyActivities(): Promise<void> {
  if (hydrated) return Promise.resolve();
  if (hydratingPromise) return hydratingPromise;

  hydratingPromise = (async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (hydrated) return;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          memoryActivities = sortActivities(parsed.filter(isValidActivity));
        }
      }
      hydrated = true;
      emit();
    } catch {
      hydrated = true;
      emit();
    } finally {
      hydratingPromise = null;
    }
  })();

  return hydratingPromise;
}

export async function addWeeklyActivity(
  input: WeeklyActivityInput
): Promise<WeeklyActivity> {
  const newItem: WeeklyActivity = {
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    day: input.day,
    title: input.title.trim(),
    note: input.note?.trim() || undefined,
    inPersonTime: input.inPersonTime,
    streamTime: input.streamTime || undefined,
    createdByRole: input.createdByRole,
    createdByName: input.createdByName,
    createdAt: new Date().toISOString(),
  };
  await persist([...memoryActivities, newItem]);
  return newItem;
}

export async function updateWeeklyActivity(
  id: string,
  patch: Partial<
    Pick<WeeklyActivity, 'day' | 'title' | 'note' | 'inPersonTime' | 'streamTime'>
  >
) {
  const next = memoryActivities.map((item) => {
    if (item.id !== id) return item;
    return {
      ...item,
      ...patch,
      title: patch.title !== undefined ? patch.title.trim() : item.title,
      note:
        patch.note !== undefined ? patch.note.trim() || undefined : item.note,
      streamTime:
        'streamTime' in patch ? patch.streamTime || undefined : item.streamTime,
    };
  });
  await persist(next);
}

export async function deleteWeeklyActivity(id: string) {
  const next = memoryActivities.filter((item) => item.id !== id);
  await persist(next);
}

export function useWeeklyActivities() {
  const [activities, setActivities] = useState<WeeklyActivity[]>(memoryActivities);
  const [isHydrated, setIsHydrated] = useState<boolean>(hydrated);

  useEffect(() => {
    const listener = (items: WeeklyActivity[]) => {
      setActivities(items);
      setIsHydrated(true);
    };
    listeners.add(listener);
    if (hydrated) {
      setActivities(memoryActivities);
      setIsHydrated(true);
    } else {
      hydrateWeeklyActivities().catch(() => undefined);
    }
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return {
    activities,
    isHydrated,
    addActivity: addWeeklyActivity,
    updateActivity: updateWeeklyActivity,
    deleteActivity: deleteWeeklyActivity,
  };
}