import {
  CommunityCategory,
  CommunityComment,
  CommunityPost,
} from '../data/mersData';
import { isSupabaseConfigured, supabase } from './supabaseClient';

export type CountrySourceValue = 'ip' | 'manual' | 'locale';

export interface RemoteCommunityPost extends CommunityPost {
  countryCode?: string;
  countryName?: string;
  countryFlag?: string;
  countrySource?: CountrySourceValue;
}

interface CommunityRow {
  id: string;
  category: string;
  author_id: string;
  author_name: string;
  author_username: string;
  is_anonymous: boolean | null;
  is_pastors_only: boolean | null;
  text: string;
  created_at: string | null;
  support_count: number | null;
  supported_by_user_ids: string[] | null;
  comments: CommunityComment[] | null;
  reported_by_user_ids: string[] | null;
  country_code: string | null;
  country_name: string | null;
  country_flag: string | null;
  country_source: string | null;
}

const COMMUNITY_COLUMNS =
  'id, category, author_id, author_name, author_username, is_anonymous, is_pastors_only, text, created_at, support_count, supported_by_user_ids, comments, reported_by_user_ids, country_code, country_name, country_flag, country_source';

function normalizeCategory(raw: string): CommunityCategory {
  if (raw === 'agradecimiento' || raw === 'sanidad') return raw;
  return 'peticion';
}

function normalizeCountrySource(raw: string | null): CountrySourceValue | undefined {
  if (raw === 'ip' || raw === 'manual' || raw === 'locale') return raw;
  return undefined;
}

function mapRowToPost(row: CommunityRow): RemoteCommunityPost {
  const supportedIds = Array.isArray(row.supported_by_user_ids)
    ? row.supported_by_user_ids.filter((x): x is string => typeof x === 'string')
    : [];
  const comments = Array.isArray(row.comments) ? row.comments : [];
  const reportedIds = Array.isArray(row.reported_by_user_ids)
    ? row.reported_by_user_ids.filter((x): x is string => typeof x === 'string')
    : [];

  return {
    id: row.id,
    category: normalizeCategory(row.category),
    authorId: row.author_id,
    authorName: row.author_name,
    authorUsername: row.author_username,
    isAnonymous: Boolean(row.is_anonymous),
    isPrivateForPastors: Boolean(row.is_pastors_only),
    text: row.text,
    createdAt: row.created_at ?? new Date().toISOString(),
    supportCount: row.support_count ?? supportedIds.length,
    supportedByUserIds: supportedIds,
    comments,
    reportedByUserIds: reportedIds,
    countryCode: row.country_code ?? undefined,
    countryName: row.country_name ?? undefined,
    countryFlag: row.country_flag ?? undefined,
    countrySource: normalizeCountrySource(row.country_source),
  };
}

/** Devuelve `null` si Supabase no está configurado o falló la red, para conservar caché local. */
export async function fetchRemoteCommunityPosts(
  limit = 60
): Promise<RemoteCommunityPost[] | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  try {
    const { data, error } = await supabase
      .from('community_posts')
      .select(COMMUNITY_COLUMNS)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !data) return null;
    return (data as CommunityRow[]).map(mapRowToPost);
  } catch {
    return null;
  }
}

export async function createRemoteCommunityPost(input: {
  category: CommunityCategory;
  authorId: string;
  authorName: string;
  authorUsername: string;
  isAnonymous: boolean;
  isPrivateForPastors: boolean;
  text: string;
  countryCode?: string;
  countryName?: string;
  countryFlag?: string;
  countrySource?: CountrySourceValue;
}): Promise<{ ok: boolean; post?: RemoteCommunityPost; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase no está configurado en .env.' };
  }

  try {
    const { data, error } = await supabase
      .from('community_posts')
      .insert({
        category: input.category,
        author_id: input.authorId,
        author_name: input.authorName,
        author_username: input.authorUsername,
        is_anonymous: input.isAnonymous,
        is_pastors_only: input.isPrivateForPastors,
        text: input.text.trim(),
        support_count: 0,
        supported_by_user_ids: [],
        comments: [],
        reported_by_user_ids: [],
        country_code: input.countryCode ?? null,
        country_name: input.countryName ?? null,
        country_flag: input.countryFlag ?? null,
        country_source: input.countrySource ?? null,
      })
      .select(COMMUNITY_COLUMNS)
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: error?.message ?? 'No se pudo guardar la publicación en Supabase.',
      };
    }

    return { ok: true, post: mapRowToPost(data as CommunityRow) };
  } catch {
    return {
      ok: false,
      error: 'Error de conexión al guardar la publicación en Supabase.',
    };
  }
}

export async function updateRemoteCommunitySupport(
  id: string,
  supportedByUserIds: string[]
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase no está configurado en .env.' };
  }

  try {
    const { data, error } = await supabase
      .from('community_posts')
      .update({
        supported_by_user_ids: supportedByUserIds,
        support_count: supportedByUserIds.length,
      })
      .eq('id', id)
      .select('id');

    if (error) return { ok: false, error: error.message };
    if (!data || data.length === 0) {
      return { ok: false, error: 'No se actualizó el apoyo en Supabase (RLS o ID).' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Error de red al actualizar apoyo.' };
  }
}

export async function updateRemoteCommunityComments(
  id: string,
  comments: CommunityComment[]
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase no está configurado en .env.' };
  }

  try {
    const { data, error } = await supabase
      .from('community_posts')
      .update({ comments })
      .eq('id', id)
      .select('id');

    if (error) return { ok: false, error: error.message };
    if (!data || data.length === 0) {
      return { ok: false, error: 'No se guardó el comentario en Supabase (RLS o ID).' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Error de red al guardar comentario.' };
  }
}

export async function updateRemoteCommunityReports(
  id: string,
  reportedByUserIds: string[]
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase no está configurado en .env.' };
  }

  try {
    const { data, error } = await supabase
      .from('community_posts')
      .update({ reported_by_user_ids: reportedByUserIds })
      .eq('id', id)
      .select('id');

    if (error) return { ok: false, error: error.message };
    if (!data || data.length === 0) {
      return { ok: false, error: 'No se actualizó el reporte en Supabase (RLS o ID).' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Error de red al actualizar reporte.' };
  }
}

export async function deleteRemoteCommunityPost(
  id: string
): Promise<{ ok: boolean; error?: string; notFound?: boolean }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase no está configurado en .env.' };
  }

  try {
    const { data, error } = await supabase
      .from('community_posts')
      .delete()
      .eq('id', id)
      .select('id');

    if (error) {
      if (error.code === '22P02') {
        return {
          ok: false,
          notFound: true,
          error: 'Esta publicación parece ser solo local (su ID no existe en Supabase).',
        };
      }
      return {
        ok: false,
        error: error.message ?? 'No se pudo eliminar la publicación en Supabase.',
      };
    }

    if (!data || data.length === 0) {
      return {
        ok: false,
        notFound: true,
        error:
          'Supabase no eliminó ningún registro. Revisa la política DELETE de RLS en community_posts o si la publicación era solo local.',
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Error de conexión al eliminar la publicación en Supabase.',
    };
  }
}