import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import type { LanguageCode } from '../i18n/translations';
import { isSupabaseConfigured, supabase } from './supabaseClient';

export type WeekDay = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export const WEEK_DAYS_ORDER: WeekDay[] = [
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat',
  'sun',
];

export interface UnifiedScheduleItem {
  id: string;
  sortOrder: number;
  day: WeekDay;
  title: string;
  note: string;
  inPersonTime: string;
  streamTime?: string;
  dayKey?: 'sunday' | 'tuesday' | 'thursday';
  noteKey?: 'sundayNote' | 'tuesdayNote' | 'thursdayNote';
  isDefault?: boolean;
}

export const DAY_LABELS: Record<
  LanguageCode,
  {
    full: Record<WeekDay, string>;
    short: Record<WeekDay, string>;
  }
> = {
  es: {
    full: {
      mon: 'Lunes',
      tue: 'Martes',
      wed: 'Miércoles',
      thu: 'Jueves',
      fri: 'Viernes',
      sat: 'Sábado',
      sun: 'Domingo',
    },
    short: {
      mon: 'Lun',
      tue: 'Mar',
      wed: 'Mié',
      thu: 'Jue',
      fri: 'Vie',
      sat: 'Sáb',
      sun: 'Dom',
    },
  },
  en: {
    full: {
      mon: 'Monday',
      tue: 'Tuesday',
      wed: 'Wednesday',
      thu: 'Thursday',
      fri: 'Friday',
      sat: 'Saturday',
      sun: 'Sunday',
    },
    short: {
      mon: 'Mon',
      tue: 'Tue',
      wed: 'Wed',
      thu: 'Thu',
      fri: 'Fri',
      sat: 'Sat',
      sun: 'Sun',
    },
  },
  pt: {
    full: {
      mon: 'Segunda',
      tue: 'Terça',
      wed: 'Quarta',
      thu: 'Quinta',
      fri: 'Sexta',
      sat: 'Sábado',
      sun: 'Domingo',
    },
    short: {
      mon: 'Seg',
      tue: 'Ter',
      wed: 'Qua',
      thu: 'Qui',
      fri: 'Sex',
      sat: 'Sáb',
      sun: 'Dom',
    },
  },
  fr: {
    full: {
      mon: 'Lundi',
      tue: 'Mardi',
      wed: 'Mercredi',
      thu: 'Jeudi',
      fri: 'Vendredi',
      sat: 'Samedi',
      sun: 'Dimanche',
    },
    short: {
      mon: 'Lun',
      tue: 'Mar',
      wed: 'Mer',
      thu: 'Jeu',
      fri: 'Ven',
      sat: 'Sam',
      sun: 'Dim',
    },
  },
};

export const DEFAULT_SCHEDULE_ITEMS: UnifiedScheduleItem[] = [
  {
    id: 'default-sunday',
    sortOrder: 0,
    day: 'sun',
    title: '',
    note: '',
    inPersonTime: '10:30 h',
    dayKey: 'sunday',
    noteKey: 'sundayNote',
    isDefault: true,
  },
  {
    id: 'default-tuesday',
    sortOrder: 1,
    day: 'tue',
    title: '',
    note: '',
    inPersonTime: '19:30 h',
    streamTime: '20:00 h',
    dayKey: 'tuesday',
    noteKey: 'tuesdayNote',
    isDefault: true,
  },
  {
    id: 'default-thursday',
    sortOrder: 2,
    day: 'thu',
    title: '',
    note: '',
    inPersonTime: '19:30 h',
    streamTime: '20:00 h',
    dayKey: 'thursday',
    noteKey: 'thursdayNote',
    isDefault: true,
  },
];

interface ScheduleRow {
  id: string;
  sort_order: number | null;
  day: string;
  title: string | null;
  note: string | null;
  in_person_time: string | null;
  stream_time: string | null;
  day_key: string | null;
  note_key: string | null;
  is_default: boolean | null;
}

const STORAGE_KEY = 'mers_unified_schedule_v2';

let memoryItems: UnifiedScheduleItem[] = [...DEFAULT_SCHEDULE_ITEMS];
let initialized = false;
const listeners = new Set<(items: UnifiedScheduleItem[]) => void>();

function normalizeDay(raw: string): WeekDay {
  if (WEEK_DAYS_ORDER.includes(raw as WeekDay)) return raw as WeekDay;
  return 'sun';
}

function normalizeDayKey(
  raw: string | null
): UnifiedScheduleItem['dayKey'] {
  if (raw === 'sunday' || raw === 'tuesday' || raw === 'thursday') return raw;
  return undefined;
}

function normalizeNoteKey(
  raw: string | null
): UnifiedScheduleItem['noteKey'] {
  if (raw === 'sundayNote' || raw === 'tuesdayNote' || raw === 'thursdayNote') {
    return raw;
  }
  return undefined;
}

function sortAndReindex(list: UnifiedScheduleItem[]): UnifiedScheduleItem[] {
  return [...list]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((item, idx) => ({ ...item, sortOrder: idx }));
}

function emit(next: UnifiedScheduleItem[]) {
  memoryItems = sortAndReindex(next);
  listeners.forEach((cb) => cb(memoryItems));
}

async function saveLocal(items: UnifiedScheduleItem[]) {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Mantiene estado en memoria si falla almacenamiento local
  }
}

function mapToRow(item: UnifiedScheduleItem) {
  return {
    id: item.id,
    sort_order: item.sortOrder,
    day: item.day,
    title: item.title,
    note: item.note,
    in_person_time: item.inPersonTime,
    stream_time: item.streamTime ?? null,
    day_key: item.dayKey ?? null,
    note_key: item.noteKey ?? null,
    is_default: Boolean(item.isDefault),
    updated_at: new Date().toISOString(),
  };
}

function mapFromRow(row: ScheduleRow): UnifiedScheduleItem {
  return {
    id: row.id,
    sortOrder: row.sort_order ?? 0,
    day: normalizeDay(row.day),
    title: row.title ?? '',
    note: row.note ?? '',
    inPersonTime: row.in_person_time ?? '',
    streamTime: row.stream_time ?? undefined,
    dayKey: normalizeDayKey(row.day_key),
    noteKey: normalizeNoteKey(row.note_key),
    isDefault: Boolean(row.is_default),
  };
}

async function syncAllToSupabase(items: UnifiedScheduleItem[]): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    const payload = items.map(mapToRow);
    if (payload.length > 0) {
      await supabase.from('schedule_items').upsert(payload, { onConflict: 'id' });
    }
  } catch {
    // Mantiene copia local si falla red
  }
}

export async function refreshScheduleStore(): Promise<UnifiedScheduleItem[]> {
  if (!initialized) {
    initialized = true;
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as UnifiedScheduleItem[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          emit(parsed);
        }
      }
    } catch {
      // Usa valores base si falla lectura local
    }
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('schedule_items')
        .select(
          'id, sort_order, day, title, note, in_person_time, stream_time, day_key, note_key, is_default'
        )
        .order('sort_order', { ascending: true });

      if (!error && Array.isArray(data) && data.length > 0) {
        const remote = (data as ScheduleRow[]).map(mapFromRow);
        emit(remote);
        await saveLocal(memoryItems);
      }
    } catch {
      // Sin conexión: conserva los datos locales
    }
  }

  return memoryItems;
}

export async function addScheduleItem(input: {
  day: WeekDay;
  title: string;
  note: string;
  inPersonTime: string;
  streamTime?: string;
}): Promise<UnifiedScheduleItem> {
  const newItem: UnifiedScheduleItem = {
    id: `sch-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    sortOrder: memoryItems.length,
    day: input.day,
    title: input.title.trim(),
    note: input.note.trim(),
    inPersonTime: input.inPersonTime.trim(),
    streamTime: input.streamTime?.trim() || undefined,
    isDefault: false,
  };

  const next = [...memoryItems, newItem];
  emit(next);
  await saveLocal(memoryItems);
  await syncAllToSupabase([newItem]);
  return newItem;
}

export async function updateScheduleItem(
  id: string,
  patch: Partial<
    Pick<
      UnifiedScheduleItem,
      'day' | 'title' | 'note' | 'inPersonTime' | 'streamTime'
    >
  >
): Promise<void> {
  let updated: UnifiedScheduleItem | null = null;
  const next = memoryItems.map((item) => {
    if (item.id !== id) return item;
    updated = {
      ...item,
      ...(patch.day !== undefined ? { day: patch.day } : {}),
      ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
      ...(patch.note !== undefined ? { note: patch.note.trim() } : {}),
      ...(patch.inPersonTime !== undefined
        ? { inPersonTime: patch.inPersonTime.trim() }
        : {}),
      ...(patch.streamTime !== undefined
        ? { streamTime: patch.streamTime.trim() || undefined }
        : {}),
    };
    return updated;
  });

  if (!updated) return;
  emit(next);
  await saveLocal(memoryItems);
  await syncAllToSupabase([updated]);
}

export async function reorderScheduleItems(
  orderedItems: UnifiedScheduleItem[]
): Promise<void> {
  const reindexed = orderedItems.map((item, idx) => ({
    ...item,
    sortOrder: idx,
  }));
  emit(reindexed);
  await saveLocal(memoryItems);
  await syncAllToSupabase(memoryItems);
}

export async function deleteScheduleItem(id: string): Promise<{
  ok: boolean;
  error?: string;
}> {
  const next = memoryItems.filter((item) => item.id !== id);
  emit(next);
  await saveLocal(memoryItems);

  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase
        .from('schedule_items')
        .delete()
        .eq('id', id);
      if (error) {
        return { ok: false, error: error.message };
      }
    } catch {
      return { ok: false, error: 'Error de red al eliminar horario en Supabase.' };
    }
  }
  return { ok: true };
}

export async function resetScheduleToDefaults(): Promise<void> {
  const previousIds = memoryItems.map((x) => x.id);
  const fresh = DEFAULT_SCHEDULE_ITEMS.map((item, idx) => ({
    ...item,
    sortOrder: idx,
  }));
  emit(fresh);
  await saveLocal(memoryItems);

  if (isSupabaseConfigured && supabase) {
    try {
      const toRemove = previousIds.filter(
        (id) => !fresh.some((f) => f.id === id)
      );
      if (toRemove.length > 0) {
        await supabase.from('schedule_items').delete().in('id', toRemove);
      }
      await syncAllToSupabase(fresh);
    } catch {
      // Mantiene valores restaurados localmente
    }
  }
}

export function useUnifiedSchedule() {
  const [items, setItems] = useState<UnifiedScheduleItem[]>(memoryItems);

  useEffect(() => {
    listeners.add(setItems);
    void refreshScheduleStore();
    return () => {
      listeners.delete(setItems);
    };
  }, []);

  return {
    items,
    refreshSchedule: refreshScheduleStore,
    addScheduleItem,
    updateScheduleItem,
    reorderScheduleItems,
    deleteScheduleItem,
    resetScheduleToDefaults,
  };
}

/** Compatibilidad con la versión anterior de `index.tsx` */
export function useWeeklyActivities() {
  const { items } = useUnifiedSchedule();
  return {
    activities: items.filter((item) => !item.isDefault),
  };
}