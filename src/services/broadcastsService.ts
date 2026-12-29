import { BroadcastPost } from '../data/mersData';
import { isSupabaseConfigured, supabase } from './supabaseClient';

export const WHATSAPP_CHANNEL_URL =
  'https://whatsapp.com/channel/0029Vb8J9r9Jpe8XUA1Y7g0i';

interface BroadcastRow {
  id: string;
  tag: string;
  title: string;
  body: string;
  image_url?: string | null;
  published_at: string | null;
  likes: number | null;
  is_pastors_only: boolean | null;
}

function normalizeTag(raw: string): BroadcastPost['tag'] {
  if (raw === 'Culto' || raw === 'Transmisión') return raw;
  return 'Anuncio';
}

function mapRowToBroadcast(row: BroadcastRow): BroadcastPost {
  const localizedEntry = { title: row.title, body: row.body };
  const validDate =
    row.published_at && !Number.isNaN(Date.parse(row.published_at))
      ? row.published_at
      : new Date().toISOString();

  return {
    id: row.id,
    tag: normalizeTag(row.tag),
    publishedAt: validDate,
    likes: typeof row.likes === 'number' && Number.isFinite(row.likes) ? Math.max(0, row.likes) : 0,
    isPastorsOnly: Boolean(row.is_pastors_only),
    imageUrl: row.image_url ?? undefined,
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

  const safeLimit = Math.min(100, Math.max(1, Math.floor(limit)));

  try {
    const { data, error } = await supabase
      .from('broadcasts')
      .select('id, tag, title, body, image_url, published_at, likes, is_pastors_only')
      .order('published_at', { ascending: false })
      .limit(safeLimit);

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
  imageUrl?: string;
  isPastorsOnly?: boolean;
}): Promise<{ ok: boolean; post?: BroadcastPost; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase no está configurado en .env.' };
  }

  const title = input.title.trim().slice(0, 120);
  const body = input.body.trim().slice(0, 800);

  if (title.length < 3) {
    return { ok: false, error: 'Escribe un título breve para el aviso.' };
  }
  if (body.length < 5) {
    return { ok: false, error: 'Escribe el mensaje para la comunidad.' };
  }

  try {
    const insertPayload: Record<string, unknown> = {
      tag: normalizeTag(input.tag),
      title,
      body,
      is_pastors_only: Boolean(input.isPastorsOnly),
    };
    if (input.imageUrl) {
      insertPayload.image_url = input.imageUrl;
    }

    const { data, error } = await supabase
      .from('broadcasts')
      .insert(insertPayload)
      .select('id, tag, title, body, image_url, published_at, likes, is_pastors_only')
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

/** Preferir `adjustRemoteBroadcastLikes` (RPC atómico) cuando ejecutes la migración SQL. */
export async function updateRemoteBroadcastLikes(
  id: string,
  likes: number
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase no está configurado en .env.' };
  }

  try {
    const { data, error } = await supabase
      .from('broadcasts')
      .update({ likes: Math.max(0, Math.floor(likes)) })
      .eq('id', id)
      .select('id');

    if (error) {
      return { ok: false, error: error.message };
    }
    if (!data || data.length === 0) {
      return {
        ok: false,
        error: 'No se actualizó la difusión en Supabase (revisa políticas RLS o ID).',
      };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Error de red al actualizar likes.' };
  }
}

/** Actualización atómica (+1 / -1) usando el RPC `adjust_broadcast_likes` en Supabase. */
export async function adjustRemoteBroadcastLikes(
  id: string,
  delta: 1 | -1
): Promise<{ ok: boolean; likes?: number; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase no está configurado en .env.' };
  }

  try {
    const { data, error } = await supabase.rpc('adjust_broadcast_likes', {
      target_id: id,
      delta,
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    return {
      ok: true,
      likes: typeof data === 'number' && Number.isFinite(data) ? data : undefined,
    };
  } catch {
    return { ok: false, error: 'Error de red al actualizar likes.' };
  }
}

export async function deleteRemoteBroadcast(
  id: string
): Promise<{ ok: boolean; error?: string; notFound?: boolean; isLocalOnly?: boolean }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase no está configurado en .env.' };
  }

  try {
    const { data, error } = await supabase
      .from('broadcasts')
      .delete()
      .eq('id', id)
      .select('id');

    if (error) {
      if (error.code === '22P02') {
        return {
          ok: false,
          notFound: true,
          isLocalOnly: true,
          error: 'Este aviso parece ser solo local (su ID no existe en Supabase).',
        };
      }
      return {
        ok: false,
        error: error.message ?? 'No se pudo eliminar la difusión en Supabase.',
      };
    }

    if (!data || data.length === 0) {
      return {
        ok: false,
        notFound: true,
        isLocalOnly: false,
        error:
          'Supabase no eliminó ningún registro. Revisa la política DELETE de RLS en la tabla broadcasts o si el aviso era solo local.',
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