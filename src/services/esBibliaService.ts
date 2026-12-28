import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useRef, useState } from "react";
import type { LanguageCode } from "../i18n/translations";
import {
  type ChapterErrorKind,
  type ParsedReference,
  fetchBibleChapter,
  fetchBibleVersions,
  localizeBibleReference,
  normalizeBibleText,
  parseBibleReference,
  shortLabelForVersion,
} from "./bibleReaderService";

export { localizeBibleReference, parseBibleReference };
export type { ParsedReference };

const CUSTOM_VERSE_CACHE_PREFIX = "mers_daily_verse_custom_v1";
const CUSTOM_VERSE_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const PLACEHOLDER_TEXT_RE =
  /conecta\s+(?:tu|una|la)\s+api|api\s+(?:de\s+la\s+biblia|bíblica)|sin\s+api\s+conectada|texto\s+con\s+licencia|placeholder/i;

export type VerseErrorReason =
  | "parse_failed"
  | "network"
  | "version_empty"
  | "verse_not_found"
  | null;

export interface UseEsBibliaVerseOptions {
  spanishText?: string;
  version?: string;
  spanishVersionLabel?: string;
  localizedTexts?: Partial<Record<LanguageCode, string>>;
  localizedVersionLabels?: Partial<Record<LanguageCode, string>>;
  allowSpanishFallback?: boolean;
  customFetcher?: (
    reference: string,
    language: LanguageCode,
  ) => Promise<string | null>;
}

export interface EsBibliaVerseResult {
  reference: string;
  text: string;
  versionLabel: string;
  loading: boolean;
  error: boolean;
  errorReason: VerseErrorReason;
  isSpanishFallback: boolean;
  retry: () => void;
}

interface FetchVerseDetailedResult {
  text: string | null;
  usedVersion: string;
  usedVersionLabel: string;
  errorReason: VerseErrorReason;
}

function devLog(...args: unknown[]): void {
  if (typeof __DEV__ !== "undefined" && __DEV__) {
    console.log(...args);
  }
}

function cleanPossiblePlaceholder(raw?: string): string {
  const trimmed = raw?.trim() ?? "";
  if (!trimmed) return "";
  if (PLACEHOLDER_TEXT_RE.test(trimmed)) return "";
  return trimmed;
}

function normalizeVersionId(raw?: string): string {
  const clean = (raw ?? "rvr").trim();
  const key = normalizeBibleText(clean).replace(/\s+/g, "");
  if (
    !key ||
    key === "rvr" ||
    key === "rvr1960" ||
    key === "rvr60" ||
    key === "reinavalera1960"
  ) {
    return "rvr";
  }
  if (key === "jer" || key === "jerusalen" || key === "bibliadejerusalen") {
    return "JER";
  }
  return clean;
}

export async function fetchEsBibliaVerseDetailed(
  reference: string,
  rawVersion = "rvr",
  forceRefresh = false,
): Promise<FetchVerseDetailedResult> {
  const parsed = parseBibleReference(reference);
  if (!parsed) {
    devLog("[DailyVerse] parse_failed:", { reference, rawVersion });
    return {
      text: null,
      usedVersion: rawVersion,
      usedVersionLabel: shortLabelForVersion(rawVersion, rawVersion),
      errorReason: "parse_failed",
    };
  }

  const preferredVersion = normalizeVersionId(rawVersion);
  const tried = new Set<string>();
  let usedVersion = preferredVersion;
  let usedVersionLabel = shortLabelForVersion(preferredVersion, preferredVersion);
  let lastError: "network" | "empty" | undefined;
  let lastErrorKind: ChapterErrorKind | undefined;

  const tryFetchChapter = async (versionId: string, labelOverride?: string) => {
    tried.add(versionId);
    usedVersion = versionId;
    usedVersionLabel =
      labelOverride ?? shortLabelForVersion(versionId, versionId);
    try {
      const res = await fetchBibleChapter(
        parsed.bookId,
        parsed.chapter,
        versionId,
        forceRefresh,
      );
      const foundVerses = Array.isArray(res?.verses) ? res.verses : [];
      lastError = res?.error;
      lastErrorKind = res?.errorKind;
      return { foundVerses, thrown: null as unknown };
    } catch (err) {
      lastError = "network";
      lastErrorKind = "network";
      return { foundVerses: [], thrown: err };
    }
  };

  let attempt = await tryFetchChapter(preferredVersion);
  let verses = attempt.foundVerses;

  devLog("[DailyVerse] primer intento:", {
    reference,
    bookId: parsed.bookId,
    chapter: parsed.chapter,
    preferredVersion,
    versesCount: verses.length,
    error: lastError,
    errorKind: lastErrorKind,
  });

  // Solo probar IDs alternativos si la API respondió (no ante fallo de red ni timeout)
  const canTryAlternativeVersions =
    verses.length === 0 &&
    lastErrorKind !== "network" &&
    lastErrorKind !== "timeout";

  if (canTryAlternativeVersions) {
    try {
      const available = await fetchBibleVersions();
      const safeAvailable = Array.isArray(available) ? available : [];
      const lowerPreferred = preferredVersion.toLowerCase();

      const labelById = new Map<string, string>(
        safeAvailable.map((v) => [
          v.id,
          v.shortLabel || shortLabelForVersion(v.id, v.name),
        ]),
      );

      const candidates = [
        // 1. Mismo ID con distinto casing (ej. "rvr" vs "RVR")
        ...safeAvailable.filter((v) => v.id.toLowerCase() === lowerPreferred),
        // 2. Otras variantes de Reina-Valera
        ...safeAvailable.filter(
          (v) =>
            v.id.toLowerCase() !== lowerPreferred &&
            /rvr|reina|valera/i.test(`${v.id} ${v.name}`),
        ),
        // 3. Resto de versiones disponibles
        ...safeAvailable.filter(
          (v) =>
            v.id.toLowerCase() !== lowerPreferred &&
            !/rvr|reina|valera/i.test(`${v.id} ${v.name}`),
        ),
      ]
        .map((v) => v.id)
        .filter((id) => Boolean(id) && !tried.has(id))
        .slice(0, 3);

      for (const fallbackId of candidates) {
        if (tried.has(fallbackId)) continue;
        attempt = await tryFetchChapter(fallbackId, labelById.get(fallbackId));
        verses = attempt.foundVerses;
        devLog("[DailyVerse] reintento con version:", {
          reference,
          fallbackId,
          versesCount: verses.length,
          error: lastError,
          errorKind: lastErrorKind,
        });
        if (verses.length > 0) break;
        if (lastErrorKind === "network" || lastErrorKind === "timeout") break;
      }
    } catch (err) {
      devLog(
        "[DailyVerse] error obteniendo versiones:",
        err instanceof Error ? err.message : String(err),
      );
    }
  }

  if (verses.length === 0) {
    devLog("[DailyVerse] fallo final:", {
      reference,
      usedVersion,
      error: lastError,
      errorKind: lastErrorKind,
    });
    return {
      text: null,
      usedVersion,
      usedVersionLabel,
      errorReason:
        lastErrorKind === "network" || lastErrorKind === "timeout"
          ? "network"
          : "version_empty",
    };
  }

  if (parsed.verseNumbers.length === 0) {
    const firstText = verses[0]?.text ?? null;
    return {
      text: firstText,
      usedVersion,
      usedVersionLabel,
      errorReason: firstText ? null : "verse_not_found",
    };
  }

  const wanted = new Set(parsed.verseNumbers);
  const matched = verses
    .filter((v) => wanted.has(Number(v.number)))
    .sort((a, b) => Number(a.number) - Number(b.number));

  if (matched.length === 0) {
    devLog("[DailyVerse] versiculo no encontrado:", {
      reference,
      usedVersion,
      wanted: Array.from(wanted),
      availableCount: verses.length,
    });
    return {
      text: null,
      usedVersion,
      usedVersionLabel,
      errorReason: "verse_not_found",
    };
  }

  return {
    text: matched.map((v) => v.text).join(" "),
    usedVersion,
    usedVersionLabel,
    errorReason: null,
  };
}

export async function fetchEsBibliaVerse(
  reference: string,
  rawVersion = "rvr",
): Promise<string | null> {
  const res = await fetchEsBibliaVerseDetailed(reference, rawVersion, false);
  return res.text;
}

export function useEsBibliaVerse(
  reference: string,
  language: LanguageCode,
  options?: UseEsBibliaVerseOptions,
): EsBibliaVerseResult {
  const version = normalizeVersionId(options?.version);
  const spanishText = cleanPossiblePlaceholder(options?.spanishText);
  const directLocalizedText = cleanPossiblePlaceholder(
    options?.localizedTexts?.[language],
  );
  const allowSpanishFallback = options?.allowSpanishFallback ?? true;
  const spanishVersionLabel =
    options?.spanishVersionLabel?.trim() ||
    (version === "JER" ? "JER" : "RVR 1960");
  const otherVersionLabel =
    options?.localizedVersionLabels?.[language]?.trim() ?? "";

  const customFetcherRef = useRef(options?.customFetcher);
  customFetcherRef.current = options?.customFetcher;

  const [retryTick, setRetryTick] = useState(0);
  const retry = useCallback(() => {
    setRetryTick((n) => n + 1);
  }, []);

  const requestKey = `${language}:${version}:${reference}:${retryTick}`;
  const [state, setState] = useState<{
    key: string;
    text: string;
    usedVersion: string;
    usedVersionLabel: string;
    loading: boolean;
    error: boolean;
    errorReason: VerseErrorReason;
    isSpanishFallback: boolean;
  }>({
    key: "",
    text: "",
    usedVersion: version,
    usedVersionLabel: spanishVersionLabel,
    loading: true,
    error: false,
    errorReason: null,
    isSpanishFallback: false,
  });

  useEffect(() => {
    let cancelled = false;

    if (directLocalizedText) {
      setState({
        key: requestKey,
        text: directLocalizedText,
        usedVersion: "",
        usedVersionLabel: otherVersionLabel,
        loading: false,
        error: false,
        errorReason: null,
        isSpanishFallback: false,
      });
      return () => {
        cancelled = true;
      };
    }

    if (language !== "es" && customFetcherRef.current) {
      const fetcher = customFetcherRef.current;
      const cacheKey = `${CUSTOM_VERSE_CACHE_PREFIX}:${language}:${normalizeBibleText(reference)}`;
      setState({
        key: requestKey,
        text: "",
        usedVersion: "",
        usedVersionLabel: otherVersionLabel,
        loading: true,
        error: false,
        errorReason: null,
        isSpanishFallback: false,
      });

      (async () => {
        try {
          if (retryTick === 0) {
            const rawCached = await AsyncStorage.getItem(cacheKey);
            if (rawCached) {
              const parsed = JSON.parse(rawCached) as {
                ts?: number;
                text?: string;
              };
              const isValid =
                typeof parsed?.ts === "number" &&
                Date.now() - parsed.ts < CUSTOM_VERSE_CACHE_TTL_MS &&
                typeof parsed?.text === "string" &&
                parsed.text.trim().length > 0;
              if (isValid && !cancelled) {
                setState({
                  key: requestKey,
                  text: parsed.text!.trim(),
                  usedVersion: "",
                  usedVersionLabel: otherVersionLabel,
                  loading: false,
                  error: false,
                  errorReason: null,
                  isSpanishFallback: false,
                });
                return;
              }
            }
          }
        } catch {
          // Entrada antigua o inválida: refrescar con customFetcher
        }

        try {
          const fetched = await fetcher(reference, language);
          if (cancelled) return;
          if (fetched && fetched.trim()) {
            const clean = fetched.trim();
            AsyncStorage.setItem(
              cacheKey,
              JSON.stringify({ ts: Date.now(), text: clean }),
            ).catch(() => {});
            setState({
              key: requestKey,
              text: clean,
              usedVersion: "",
              usedVersionLabel: otherVersionLabel,
              loading: false,
              error: false,
              errorReason: null,
              isSpanishFallback: false,
            });
          } else {
            setState({
              key: requestKey,
              text: "",
              usedVersion: "",
              usedVersionLabel: otherVersionLabel,
              loading: false,
              error: true,
              errorReason: "version_empty",
              isSpanishFallback: false,
            });
          }
        } catch {
          if (!cancelled) {
            setState({
              key: requestKey,
              text: "",
              usedVersion: "",
              usedVersionLabel: otherVersionLabel,
              loading: false,
              error: true,
              errorReason: "network",
              isSpanishFallback: false,
            });
          }
        }
      })();

      return () => {
        cancelled = true;
      };
    }

    if (language !== "es" && !allowSpanishFallback) {
      setState({
        key: requestKey,
        text: "",
        usedVersion: "",
        usedVersionLabel: "",
        loading: false,
        error: false,
        errorReason: null,
        isSpanishFallback: false,
      });
      return () => {
        cancelled = true;
      };
    }

    const usingSpanishFallback = language !== "es";
    setState({
      key: requestKey,
      text: spanishText,
      usedVersion: version,
      usedVersionLabel: spanishVersionLabel,
      loading: true,
      error: false,
      errorReason: null,
      isSpanishFallback: usingSpanishFallback,
    });

    fetchEsBibliaVerseDetailed(reference, version, retryTick > 0)
      .then((res) => {
        if (cancelled) return;
        if (res.text) {
          setState({
            key: requestKey,
            text: res.text,
            usedVersion: res.usedVersion,
            usedVersionLabel: res.usedVersionLabel,
            loading: false,
            error: false,
            errorReason: null,
            isSpanishFallback: usingSpanishFallback,
          });
        } else {
          setState({
            key: requestKey,
            text: spanishText,
            usedVersion: version,
            usedVersionLabel: spanishVersionLabel,
            loading: false,
            error: !spanishText,
            errorReason: spanishText ? null : res.errorReason,
            isSpanishFallback: usingSpanishFallback,
          });
        }
      })
      .catch((err) => {
        devLog(
          "[DailyVerse] error inesperado:",
          err instanceof Error ? err.message : String(err),
        );
        if (cancelled) return;
        setState({
          key: requestKey,
          text: spanishText,
          usedVersion: version,
          usedVersionLabel: spanishVersionLabel,
          loading: false,
          error: !spanishText,
          errorReason: spanishText ? null : "network",
          isSpanishFallback: usingSpanishFallback,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [
    requestKey,
    reference,
    language,
    version,
    spanishText,
    spanishVersionLabel,
    otherVersionLabel,
    directLocalizedText,
    allowSpanishFallback,
    retryTick,
  ]);

  const localizedReference = localizeBibleReference(reference, language);
  const isCurrent = state.key === requestKey;
  const resolvedText = directLocalizedText
    ? directLocalizedText
    : isCurrent
      ? state.text
      : language === "es" || allowSpanishFallback
        ? spanishText
        : "";

  const isSpanishFallback =
    !directLocalizedText &&
    (isCurrent ? state.isSpanishFallback : language !== "es");

  const resolvedSpanishLabel =
    isCurrent &&
    state.usedVersion &&
    state.usedVersion.toLowerCase() !== version.toLowerCase() &&
    state.usedVersionLabel
      ? state.usedVersionLabel
      : spanishVersionLabel;

  const versionLabel =
    language === "es"
      ? resolvedSpanishLabel
      : resolvedText
        ? isSpanishFallback
          ? resolvedSpanishLabel
          : otherVersionLabel
        : "";

  return {
    reference: localizedReference,
    text: resolvedText,
    versionLabel,
    loading: isCurrent ? state.loading : true,
    error: isCurrent ? state.error : false,
    errorReason: isCurrent ? state.errorReason : null,
    isSpanishFallback,
    retry,
  };
}