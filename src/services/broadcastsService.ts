import { BroadcastPost } from '../data/mersData';
import { isSupabaseConfigured, supabase } from './supabaseClient';

interface BroadcastRow {
  id: string;
  tag: string;
  title: string;
  body: string;
  published_at: string;
  likes: number | null;
  is_pastors_only: boolean | null;
}

function normalizeTag(raw: string): BroadcastPost['tag'] {
  if (raw === 'Culto' || raw === 'Transmisión') return raw;
  return 'Anuncio';
}

function mapRowToBroadcast(row: BroadcastRow): BroadcastPost {
  const localizedEntry = { title: row.title, body: row.body };
  return {
    id: row.id,
    tag: normalizeTag(row.tag),
    publishedAt: row.published_at,
    likes: row.likes ?? 0,
    isPastorsOnly: Boolean(row.is_pastors_only),
    localized: {
      es: localizedEntry,
      en: localizedEntry,
      pt: localizedEntry,
      fr: localizedEntry,
    },
  };
}

/** Devuelve `null` si Supabase no está configurado o falló la red, para no borrar caché local. */
export async function fetchRemoteBroadcasts(
  limit = 30
): Promise<BroadcastPost[] | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  try {
    const { data, error } = await supabase
      .from('broadcasts')
      .select('id, tag, title, body, published_at, likes, is_pastors_only')
      .order('published_at', { ascending: false })
      .limit(limit);

    if (error || !data) return null;
    return (data as BroadcastRow[]).map(mapRowToBroadcast);
  } catch {
    return null;
  }
}

export async function createRemoteBroadcast(input: {
  tag: BroadcastPost['tag'];
  title: string;
  body: string;
  isPastorsOnly?: boolean;
}): Promise<{ ok: boolean; post?: BroadcastPost; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase no está configurado en .env.' };
  }

  try {
    const { data, error } = await supabase
      .from('broadcasts')
      .insert({
        tag: normalizeTag(input.tag),
        title: input.title,
        body: input.body,
        is_pastors_only: Boolean(input.isPastorsOnly),
      })
      .select('id, tag, title, body, published_at, likes, is_pastors_only')
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: error?.message ?? 'No se pudo guardar la difusión en Supabase.',
      };
    }

    return { ok: true, post: mapRowToBroadcast(data as BroadcastRow) };
  } catch {
    return {
      ok: false,
      error: 'Error de conexión al publicar la difusión en Supabase.',
    };
  }
}

export async function deleteRemoteBroadcast(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase no está configurado en .env.' };
  }

  try {
    const { error } = await supabase
      .from('broadcasts')
      .delete()
      .eq('id', id);

    if (error) {
      return {
        ok: false,
        error: error.message ?? 'No se pudo eliminar la difusión en Supabase.',
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Error de conexión al eliminar la difusión en Supabase.',
    };
  }
}