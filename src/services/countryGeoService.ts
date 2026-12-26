import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LanguageCode } from '../i18n/translations';

export interface CountryItem {
  code: string; // ISO 3166-1 alpha-2, ej. "CL"
  flag: string; // Bandera emoji, ej. "🇨🇱"
  dialCode?: string;
  names: Record<LanguageCode, string>;
}

export interface DetectedCountryResult {
  code: string;
  source: 'ip' | 'locale' | 'default';
}

const IP_CACHE_KEY = 'mers_ip_country_cache_v1';
const IP_CACHE_TTL_MS = 12 * 60 * 60 * 1000;

export function flagFromCountryCode(code: string): string {
  const clean = code.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(clean)) return '🌐';
  const offset = 127397;
  return String.fromCodePoint(
    clean.charCodeAt(0) + offset,
    clean.charCodeAt(1) + offset
  );
}

export const COUNTRIES: CountryItem[] = [
  { code: 'CL', flag: '🇨🇱', names: { es: 'Chile', en: 'Chile', pt: 'Chile', fr: 'Chili' } },
  { code: 'AR', flag: '🇦🇷', names: { es: 'Argentina', en: 'Argentina', pt: 'Argentina', fr: 'Argentine' } },
  { code: 'PE', flag: '🇵🇪', names: { es: 'Perú', en: 'Peru', pt: 'Peru', fr: 'Pérou' } },
  { code: 'CO', flag: '🇨🇴', names: { es: 'Colombia', en: 'Colombia', pt: 'Colômbia', fr: 'Colombie' } },
  { code: 'MX', flag: '🇲🇽', names: { es: 'México', en: 'Mexico', pt: 'México', fr: 'Mexique' } },
  { code: 'ES', flag: '🇪🇸', names: { es: 'España', en: 'Spain', pt: 'Espanha', fr: 'Espagne' } },
  { code: 'US', flag: '🇺🇸', names: { es: 'Estados Unidos', en: 'United States', pt: 'Estados Unidos', fr: 'États-Unis' } },
  { code: 'BR', flag: '🇧🇷', names: { es: 'Brasil', en: 'Brazil', pt: 'Brasil', fr: 'Brésil' } },
  { code: 'PT', flag: '🇵🇹', names: { es: 'Portugal', en: 'Portugal', pt: 'Portugal', fr: 'Portugal' } },
  { code: 'FR', flag: '🇫🇷', names: { es: 'Francia', en: 'France', pt: 'França', fr: 'France' } },
  { code: 'UY', flag: '🇺🇾', names: { es: 'Uruguay', en: 'Uruguay', pt: 'Uruguai', fr: 'Uruguay' } },
  { code: 'PY', flag: '🇵🇾', names: { es: 'Paraguay', en: 'Paraguay', pt: 'Paraguai', fr: 'Paraguay' } },
  { code: 'BO', flag: '🇧🇴', names: { es: 'Bolivia', en: 'Bolivia', pt: 'Bolívia', fr: 'Bolivie' } },
  { code: 'EC', flag: '🇪🇨', names: { es: 'Ecuador', en: 'Ecuador', pt: 'Equador', fr: 'Équateur' } },
  { code: 'VE', flag: '🇻🇪', names: { es: 'Venezuela', en: 'Venezuela', pt: 'Venezuela', fr: 'Venezuela' } },
  { code: 'CR', flag: '🇨🇷', names: { es: 'Costa Rica', en: 'Costa Rica', pt: 'Costa Rica', fr: 'Costa Rica' } },
  { code: 'PA', flag: '🇵🇦', names: { es: 'Panamá', en: 'Panama', pt: 'Panamá', fr: 'Panama' } },
  { code: 'DO', flag: '🇩🇴', names: { es: 'República Dominicana', en: 'Dominican Republic', pt: 'República Dominicana', fr: 'République dominicaine' } },
  { code: 'CA', flag: '🇨🇦', names: { es: 'Canadá', en: 'Canada', pt: 'Canadá', fr: 'Canada' } },
  { code: 'GB', flag: '🇬🇧', names: { es: 'Reino Unido', en: 'United Kingdom', pt: 'Reino Unido', fr: 'Royaume-Uni' } },
  { code: 'DE', flag: '🇩🇪', names: { es: 'Alemania', en: 'Germany', pt: 'Alemanha', fr: 'Allemagne' } },
  { code: 'IT', flag: '🇮🇹', names: { es: 'Italia', en: 'Italy', pt: 'Itália', fr: 'Italie' } },
  { code: 'JP', flag: '🇯🇵', names: { es: 'Japón', en: 'Japan', pt: 'Japão', fr: 'Japon' } },
  { code: 'KR', flag: '🇰🇷', names: { es: 'Corea del Sur', en: 'South Korea', pt: 'Coreia do Sul', fr: 'Corée du Sud' } },
];

const COUNTRY_MAP = new Map(COUNTRIES.map((c) => [c.code, c]));

export function getCountryItem(code?: string | null): CountryItem {
  const upper = (code ?? '').trim().toUpperCase();
  const known = COUNTRY_MAP.get(upper);
  if (known) return known;
  if (/^[A-Z]{2}$/.test(upper)) {
    return {
      code: upper,
      flag: flagFromCountryCode(upper),
      names: { es: upper, en: upper, pt: upper, fr: upper },
    };
  }
  return COUNTRY_MAP.get('CL')!;
}

function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function searchCountries(query: string, language: LanguageCode): CountryItem[] {
  const q = normalizeSearch(query);
  if (!q) return COUNTRIES;
  return COUNTRIES.filter((c) => {
    const localized = normalizeSearch(c.names[language]);
    const spanish = normalizeSearch(c.names.es);
    return (
      localized.includes(q) ||
      spanish.includes(q) ||
      c.code.toLowerCase().includes(q)
    );
  });
}

function detectLocaleFallback(): string {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale || '';
    const parts = locale.replace('_', '-').split('-');
    const region = parts[parts.length - 1]?.toUpperCase();
    if (region && /^[A-Z]{2}$/.test(region)) return region;
  } catch {
    // Ignorar
  }
  return 'CL';
}

async function fetchJson(url: string, timeoutMs = 4500): Promise<Record<string, unknown> | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function detectCountryByIp(forceRefresh = false): Promise<DetectedCountryResult> {
  if (!forceRefresh) {
    try {
      const raw = await AsyncStorage.getItem(IP_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { code: string; ts: number };
        if (Date.now() - parsed.ts < IP_CACHE_TTL_MS && /^[A-Z]{2}$/.test(parsed.code)) {
          return { code: parsed.code, source: 'ip' };
        }
      }
    } catch {
      // Continuar
    }
  }

  // Intento 1: ipwho.is
  const whoData = await fetchJson('https://ipwho.is/');
  const whoCode =
    whoData && whoData.success === true && typeof whoData.country_code === 'string'
      ? whoData.country_code.toUpperCase()
      : '';

  // Intento 2: ipapi.co
  const apiData = whoCode ? null : await fetchJson('https://ipapi.co/json/');
  const apiCode =
    apiData && typeof apiData.country_code === 'string'
      ? apiData.country_code.toUpperCase()
      : '';

  const resolvedCode = /^[A-Z]{2}$/.test(whoCode)
    ? whoCode
    : /^[A-Z]{2}$/.test(apiCode)
    ? apiCode
    : '';

  if (resolvedCode) {
    AsyncStorage.setItem(
      IP_CACHE_KEY,
      JSON.stringify({ code: resolvedCode, ts: Date.now() })
    ).catch(() => {});
    return { code: resolvedCode, source: 'ip' };
  }

  return { code: detectLocaleFallback(), source: 'locale' };
}