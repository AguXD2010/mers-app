import AsyncStorage from "@react-native-async-storage/async-storage";

const WORKER_URL = "https://mers-ig-api.sonidomers.workers.dev/";
const CACHE_KEY = "mers_latest_ig_post_v2";
const CACHE_TTL_MS = 30 * 60 * 1000;
const FETCH_TIMEOUT_MS = 10000;

export interface InstagramMediaItem {
  id: string;
  type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM" | string;
  url: string;
}

export interface InstagramPost {
  id: string;
  type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM" | string;
  thumbnailUrl: string | null;
  mediaItems: InstagramMediaItem[];
  caption: string;
  permalink: string | null;
  timestamp: string | null;
}

export interface InstagramResult {
  post: InstagramPost | null;
  error: string | null;
}

interface CachedPost {
  savedAt: number;
  post: InstagramPost;
}

function toSafeHttpsUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!/^https:\/\/[^/\s]+/i.test(trimmed)) return null;
  return trimmed;
}

function parseMediaItems(
  rawItems: unknown,
  fallbackId: string,
  fallbackType: string,
  fallbackThumb: string | null
): InstagramMediaItem[] {
  const parsed: InstagramMediaItem[] = [];

  if (Array.isArray(rawItems)) {
    rawItems.forEach((entry, index) => {
      if (!entry || typeof entry !== "object") return;
      const item = entry as Record<string, unknown>;
      const url = toSafeHttpsUrl(item.url);
      if (!url) return;
      parsed.push({
        id:
          typeof item.id === "string" || typeof item.id === "number"
            ? String(item.id)
            : `${fallbackId}_${index}`,
        type: typeof item.type === "string" ? item.type : "IMAGE",
        url,
      });
    });
  }

  if (parsed.length === 0 && fallbackThumb) {
    parsed.push({
      id: `${fallbackId}_cover`,
      type: fallbackType,
      url: fallbackThumb,
    });
  }

  return parsed;
}

function parsePost(raw: unknown): InstagramPost | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Record<string, unknown>;
  if (typeof item.id !== "string" && typeof item.id !== "number") return null;
  const id = String(item.id).trim();
  if (!id) return null;

  const type = typeof item.type === "string" ? item.type : "IMAGE";
  const thumbnailUrl = toSafeHttpsUrl(item.thumbnailUrl);
  const mediaItems = parseMediaItems(
    item.mediaItems,
    id,
    type,
    thumbnailUrl
  );

  return {
    id,
    type,
    thumbnailUrl: mediaItems[0]?.url ?? thumbnailUrl,
    mediaItems,
    caption: typeof item.caption === "string" ? item.caption.trim() : "",
    permalink: toSafeHttpsUrl(item.permalink),
    timestamp: typeof item.timestamp === "string" ? item.timestamp : null,
  };
}

async function readCache(): Promise<CachedPost | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedPost>;
    if (typeof parsed.savedAt !== "number" || !Number.isFinite(parsed.savedAt)) {
      return null;
    }
    const post = parsePost(parsed.post);
    if (!post) return null;
    return { savedAt: parsed.savedAt, post };
  } catch {
    return null;
  }
}

async function writeCache(post: InstagramPost): Promise<void> {
  try {
    await AsyncStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), post } satisfies CachedPost)
    );
  } catch {
    // Si falla AsyncStorage, igual devolvemos el post descargado
  }
}

export async function fetchLatestInstagramPost(
  forceRefresh = false
): Promise<InstagramResult> {
  const cached = await readCache();

  if (!forceRefresh && cached && Date.now() - cached.savedAt < CACHE_TTL_MS) {
    return { post: cached.post, error: null };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(WORKER_URL, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    const json: unknown = await res.json().catch(() => null);

    if (!res.ok) {
      const workerMsg =
        json &&
        typeof json === "object" &&
        "error" in json &&
        typeof (json as Record<string, unknown>).error === "string"
          ? String((json as Record<string, unknown>).error)
          : `Worker respondió HTTP ${res.status}`;
      return {
        post: forceRefresh ? null : (cached?.post ?? null),
        error: workerMsg,
      };
    }

    const post = parsePost(json);
    if (!post) {
      return {
        post: forceRefresh ? null : (cached?.post ?? null),
        error: "Formato inesperado del Worker",
      };
    }

    await writeCache(post);
    return { post, error: null };
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === "AbortError";
    const message = isTimeout
      ? "Tiempo de espera agotado al consultar Instagram"
      : err instanceof Error
        ? err.message
        : "Error de red al consultar Worker";
    return {
      post: forceRefresh ? null : (cached?.post ?? null),
      error: message,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}