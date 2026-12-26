import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useRef, useState } from "react";
import type { LanguageCode } from "../i18n/translations";
import {
  BIBLE_BOOKS,
  fetchBibleChapter,
  fetchBibleVersions,
  getBookName,
} from "./bibleReaderService";

const CUSTOM_VERSE_CACHE_PREFIX = "mers_daily_verse_custom_v1";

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

interface ParsedReference {
  bookId: string;
  chapter: number;
  verseNumbers: number[];
  suffix: string;
}

interface FetchVerseDetailedResult {
  text: string | null;
  usedVersion: string;
  errorReason: VerseErrorReason;
}

const BOOK_CHAPTER_COUNT = new Map<string, number>(
  BIBLE_BOOKS.map((b) => [b.id, b.chapters]),
);

const EXTRA_ALIASES: Array<[string, string]> = [
  // Antiguo Testamento
  ["gn", "GEN"],
  ["gen", "GEN"],
  ["ex", "EXO"],
  ["exo", "EXO"],
  ["lv", "LEV"],
  ["lev", "LEV"],
  ["nm", "NUM"],
  ["num", "NUM"],
  ["dt", "DEU"],
  ["deu", "DEU"],
  ["deut", "DEU"],
  ["jos", "JOS"],
  ["jue", "JDG"],
  ["jdg", "JDG"],
  ["rt", "RUT"],
  ["1 sam", "1SA"],
  ["1 s", "1SA"],
  ["1sa", "1SA"],
  ["1samuel", "1SA"],
  ["2 sam", "2SA"],
  ["2 s", "2SA"],
  ["2sa", "2SA"],
  ["2samuel", "2SA"],
  ["1 re", "1KI"],
  ["1 rey", "1KI"],
  ["1 r", "1KI"],
  ["1ki", "1KI"],
  ["2 re", "2KI"],
  ["2 rey", "2KI"],
  ["2 r", "2KI"],
  ["2ki", "2KI"],
  ["1 cr", "1CH"],
  ["1 cron", "1CH"],
  ["1ch", "1CH"],
  ["1cronicas", "1CH"],
  ["2 cr", "2CH"],
  ["2 cron", "2CH"],
  ["2ch", "2CH"],
  ["2cronicas", "2CH"],
  ["esd", "EZR"],
  ["ezr", "EZR"],
  ["ne", "NEH"],
  ["neh", "NEH"],
  ["est", "EST"],
  ["jb", "JOB"],
  ["sal", "PSA"],
  ["salm", "PSA"],
  ["salmo", "PSA"],
  ["salmos", "PSA"],
  ["ps", "PSA"],
  ["psa", "PSA"],
  ["psalm", "PSA"],
  ["pr", "PRO"],
  ["prov", "PRO"],
  ["prv", "PRO"],
  ["pro", "PRO"],
  ["proverbio", "PRO"],
  ["ec", "ECC"],
  ["ecl", "ECC"],
  ["ecc", "ECC"],
  ["eccl", "ECC"],
  ["cnt", "SNG"],
  ["cant", "SNG"],
  ["cantar", "SNG"],
  ["cantar de los cantares", "SNG"],
  ["song", "SNG"],
  ["ss", "SNG"],
  ["is", "ISA"],
  ["isa", "ISA"],
  ["jr", "JER"],
  ["jer", "JER"],
  ["lm", "LAM"],
  ["lam", "LAM"],
  ["ez", "EZK"],
  ["eze", "EZK"],
  ["ezeq", "EZK"],
  ["ezk", "EZK"],
  ["dn", "DAN"],
  ["dan", "DAN"],
  ["os", "HOS"],
  ["hos", "HOS"],
  ["jl", "JOL"],
  ["jol", "JOL"],
  ["am", "AMO"],
  ["amo", "AMO"],
  ["abd", "OBA"],
  ["ob", "OBA"],
  ["oba", "OBA"],
  ["jon", "JON"],
  ["jnh", "JON"],
  ["mi", "MIC"],
  ["miq", "MIC"],
  ["mic", "MIC"],
  ["na", "NAM"],
  ["nah", "NAM"],
  ["nam", "NAM"],
  ["ha", "HAB"],
  ["hab", "HAB"],
  ["sof", "ZEP"],
  ["zep", "ZEP"],
  ["ag", "HAG"],
  ["hag", "HAG"],
  ["zac", "ZEC"],
  ["zec", "ZEC"],
  ["ml", "MAL"],
  ["mal", "MAL"],
  // Nuevo Testamento
  ["mt", "MAT"],
  ["mat", "MAT"],
  ["mc", "MRK"],
  ["mr", "MRK"],
  ["mar", "MRK"],
  ["mrk", "MRK"],
  ["lc", "LUK"],
  ["lk", "LUK"],
  ["luc", "LUK"],
  ["luk", "LUK"],
  ["jn", "JHN"],
  ["jhn", "JHN"],
  ["hch", "ACT"],
  ["hech", "ACT"],
  ["act", "ACT"],
  ["rm", "ROM"],
  ["ro", "ROM"],
  ["rom", "ROM"],
  ["1 co", "1CO"],
  ["1 cor", "1CO"],
  ["1co", "1CO"],
  ["1corintios", "1CO"],
  ["2 co", "2CO"],
  ["2 cor", "2CO"],
  ["2co", "2CO"],
  ["2corintios", "2CO"],
  ["ga", "GAL"],
  ["gal", "GAL"],
  ["ef", "EPH"],
  ["eph", "EPH"],
  ["flp", "PHP"],
  ["fil", "PHP"],
  ["php", "PHP"],
  ["phil", "PHP"],
  ["col", "COL"],
  ["1 ts", "1TH"],
  ["1 tes", "1TH"],
  ["1th", "1TH"],
  ["1thess", "1TH"],
  ["2 ts", "2TH"],
  ["2 tes", "2TH"],
  ["2th", "2TH"],
  ["2thess", "2TH"],
  ["1 tm", "1TI"],
  ["1 tim", "1TI"],
  ["1ti", "1TI"],
  ["2 tm", "2TI"],
  ["2 tim", "2TI"],
  ["2ti", "2TI"],
  ["tit", "TIT"],
  ["flm", "PHM"],
  ["phm", "PHM"],
  ["phlm", "PHM"],
  ["he", "HEB"],
  ["heb", "HEB"],
  ["stg", "JAS"],
  ["stgo", "JAS"],
  ["sant", "JAS"],
  ["jas", "JAS"],
  ["1 p", "1PE"],
  ["1 pe", "1PE"],
  ["1 ped", "1PE"],
  ["1pe", "1PE"],
  ["1pt", "1PE"],
  ["2 p", "2PE"],
  ["2 pe", "2PE"],
  ["2 ped", "2PE"],
  ["2pe", "2PE"],
  ["2pt", "2PE"],
  ["1 jn", "1JN"],
  ["1 juan", "1JN"],
  ["1jn", "1JN"],
  ["2 jn", "2JN"],
  ["2 juan", "2JN"],
  ["2jn", "2JN"],
  ["3 jn", "3JN"],
  ["3 juan", "3JN"],
  ["3jn", "3JN"],
  ["jud", "JUD"],
  ["jds", "JUD"],
  ["jude", "JUD"],
  ["ap", "REV"],
  ["apc", "REV"],
  ["apoc", "REV"],
  ["rev", "REV"],
];

function cleanPossiblePlaceholder(raw?: string): string {
  const trimmed = raw?.trim() ?? "";
  if (!trimmed) return "";
  if (PLACEHOLDER_TEXT_RE.test(trimmed)) return "";
  return trimmed;
}

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[ªº.]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const BOOK_ALIAS_MAP = new Map<string, string>();
for (const book of BIBLE_BOOKS) {
  BOOK_ALIAS_MAP.set(normalizeText(book.id), book.id);
  BOOK_ALIAS_MAP.set(normalizeText(book.names.es), book.id);
  BOOK_ALIAS_MAP.set(normalizeText(book.names.en), book.id);
  BOOK_ALIAS_MAP.set(normalizeText(book.names.pt), book.id);
  BOOK_ALIAS_MAP.set(normalizeText(book.names.fr), book.id);
}
for (const [alias, id] of EXTRA_ALIASES) {
  BOOK_ALIAS_MAP.set(normalizeText(alias), id);
}

function normalizeVersionId(raw?: string): string {
  const clean = (raw ?? "rvr").trim();
  const key = normalizeText(clean).replace(/\s+/g, "");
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

function parseVerseNumbers(versePart?: string): number[] {
  if (!versePart) return [];
  const nums = new Set<number>();
  for (const segment of versePart.split(",")) {
    const clean = segment.trim().replace(/[ab]$/i, "");
    if (!clean) continue;
    const rangeMatch = clean.match(/^(\d+)[ab]?\s*-\s*(\d+)[ab]?$/i);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (
        Number.isFinite(start) &&
        Number.isFinite(end) &&
        start > 0 &&
        end >= start
      ) {
        const cappedEnd = Math.min(end, start + 25);
        for (let i = start; i <= cappedEnd; i += 1) {
          nums.add(i);
        }
      }
      continue;
    }
    const single = Number(clean);
    if (Number.isFinite(single) && single > 0) {
      nums.add(Math.floor(single));
    }
  }
  return Array.from(nums).sort((a, b) => a - b);
}

export function parseBibleReference(reference: string): ParsedReference | null {
  const cleaned = reference
    .replace(/\([^)]*\)/g, "")
    .replace(/[\u00A0\t]+/g, " ")
    .replace(/[–—−]/g, "-")
    .replace(/：/g, ":")
    .replace(/;/g, ",")
    .replace(
      /\s*(?:[|·•]\s*.*|[-]\s*(?:rvr|rv|nvi|lbla|jer|dhh|tla|ntv|reina\s*valera).*)$/i,
      "",
    )
    .replace(
      /\s+(?:rvr\s*\d*|rv\s*\d*|nvi|lbla|jer|dhh|tla|ntv|kjv|esv|reina\s+valera(?:\s+\d*)?|biblia\s+de\s+jerusal[eé]n)\s*$/i,
      "",
    )
    .replace(/\s+/g, " ")
    .trim()
    .replace(
      /^(?:san|santo|santa|evangelio\s+(?:seg[uú]n|de)|libro\s+de)\s+/i,
      "",
    )
    .replace(/^III\s+/i, "3 ")
    .replace(/^II\s+/i, "2 ")
    .replace(/^I\s+/i, "1 ")
    .replace(/^([1-3])\s*(?:ra|da|era|ero|ro|er|st|nd|rd|[ªº])\.?\s+/i, "$1 ")
    .replace(/(\d+)\s*\.\s*(\d+)/g, "$1:$2")
    .replace(/(\d+)\s+(?:y|e|and)\s+(?=\d)/gi, "$1, ")
    .replace(/\.+$/, "")
    .trim();

  const match = cleaned.match(
    /^([1-3]?\s*[a-zA-ZÁÉÍÓÚÜÑáéíóúüñ.\s]+?)\s+(\d+)(?:\s*:\s*([\d,\s\-abAB]+))?$/,
  );
  if (!match) return null;

  const bookId = BOOK_ALIAS_MAP.get(normalizeText(match[1]));
  if (!bookId) return null;

  const firstNum = Math.max(1, Number(match[2]));
  const rawVersePart = match[3]?.trim();
  const totalChapters = BOOK_CHAPTER_COUNT.get(bookId) ?? 1;

  // Para libros de 1 solo capítulo escritos como "Judas 24"
  if (!rawVersePart && totalChapters === 1 && firstNum > 1) {
    return {
      bookId,
      chapter: 1,
      verseNumbers: [firstNum],
      suffix: `1:${firstNum}`,
    };
  }

  const verseNumbers = parseVerseNumbers(rawVersePart);
  const normalizedVerseSuffix = rawVersePart
    ? rawVersePart.replace(/\s*-\s*/g, "-").replace(/\s*,\s*/g, ", ")
    : "";

  return {
    bookId,
    chapter: firstNum,
    verseNumbers,
    suffix: normalizedVerseSuffix
      ? `${firstNum}:${normalizedVerseSuffix}`
      : `${firstNum}`,
  };
}

export function localizeBibleReference(
  reference: string,
  language: LanguageCode,
): string {
  const parsed = parseBibleReference(reference);
  if (!parsed) return reference;
  return `${getBookName(parsed.bookId, language)} ${parsed.suffix}`;
}

export async function fetchEsBibliaVerseDetailed(
  reference: string,
  rawVersion = "rvr",
  forceRefresh = false,
): Promise<FetchVerseDetailedResult> {
  const parsed = parseBibleReference(reference);
  if (!parsed) {
    console.log("[DailyVerse] parse_failed:", { reference, rawVersion });
    return { text: null, usedVersion: rawVersion, errorReason: "parse_failed" };
  }

  const preferredVersion = normalizeVersionId(rawVersion);
  const tried = new Set<string>();
  let usedVersion = preferredVersion;
  let lastError: unknown = null;

  const tryFetchChapter = async (versionId: string) => {
    tried.add(versionId);
    usedVersion = versionId;
    try {
      const res = await fetchBibleChapter(
        parsed.bookId,
        parsed.chapter,
        versionId,
        forceRefresh,
      );
      const foundVerses = Array.isArray(res?.verses) ? res.verses : [];
      lastError = res?.error ?? null;
      return { foundVerses, thrown: null as unknown };
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      return { foundVerses: [], thrown: err };
    }
  };

  let attempt = await tryFetchChapter(preferredVersion);
  let verses = attempt.foundVerses;

  console.log("[DailyVerse] primer intento:", {
    reference,
    bookId: parsed.bookId,
    chapter: parsed.chapter,
    preferredVersion,
    versesCount: verses.length,
    error: lastError,
    thrown: attempt.thrown ? String(attempt.thrown) : null,
  });

  // Si falló con la versión preferida, intenta con los IDs reales que devuelve /api/versions/
  if (verses.length === 0) {
    try {
      const available = await fetchBibleVersions();
      const safeAvailable = Array.isArray(available) ? available : [];
      console.log(
        "[DailyVerse] versiones disponibles:",
        safeAvailable.map((v) => ({ id: v.id, name: v.name })),
      );

      const candidates = [
        ...safeAvailable.filter((v) =>
          /rvr|reina|valera/i.test(`${v.id} ${v.name}`),
        ),
        ...safeAvailable.filter(
          (v) => !/rvr|reina|valera/i.test(`${v.id} ${v.name}`),
        ),
      ]
        .map((v) => v.id)
        .filter((id) => Boolean(id) && !tried.has(id))
        .slice(0, 3);

      for (const fallbackId of candidates) {
        if (tried.has(fallbackId)) continue;
        attempt = await tryFetchChapter(fallbackId);
        verses = attempt.foundVerses;
        console.log("[DailyVerse] reintento con version:", {
          reference,
          fallbackId,
          versesCount: verses.length,
          error: lastError,
          thrown: attempt.thrown ? String(attempt.thrown) : null,
        });
        if (verses.length > 0) {
          break;
        }
      }
    } catch (err) {
      console.log(
        "[DailyVerse] error obteniendo versiones:",
        err instanceof Error ? err.message : String(err),
      );
    }
  }

  if (verses.length === 0) {
    console.log("[DailyVerse] fallo final:", {
      reference,
      usedVersion,
      error: lastError,
    });
    return {
      text: null,
      usedVersion,
      errorReason: lastError === "empty" ? "version_empty" : "network",
    };
  }

  if (parsed.verseNumbers.length === 0) {
    const firstText = verses[0]?.text ?? null;
    if (!firstText) {
      console.log("[DailyVerse] sin texto en versiculo 1:", {
        reference,
        usedVersion,
        versesCount: verses.length,
      });
    }
    return {
      text: firstText,
      usedVersion,
      errorReason: firstText ? null : "verse_not_found",
    };
  }

  const wanted = new Set(parsed.verseNumbers);
  const matched = verses.filter((v) => wanted.has(Number(v.number)));
  if (matched.length === 0) {
    console.log("[DailyVerse] versiculo no encontrado:", {
      reference,
      usedVersion,
      wanted: Array.from(wanted),
      availableCount: verses.length,
      sampleNumbers: verses.slice(0, 10).map((v) => v.number),
    });
    return { text: null, usedVersion, errorReason: "verse_not_found" };
  }

  return {
    text: matched.map((v) => v.text).join(" "),
    usedVersion,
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
    loading: boolean;
    error: boolean;
    errorReason: VerseErrorReason;
    isSpanishFallback: boolean;
  }>({
    key: "",
    text: "",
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
      const cacheKey = `${CUSTOM_VERSE_CACHE_PREFIX}:${language}:${normalizeText(reference)}`;
      setState({
        key: requestKey,
        text: "",
        loading: true,
        error: false,
        errorReason: null,
        isSpanishFallback: false,
      });

      (async () => {
        try {
          if (retryTick === 0) {
            const cached = await AsyncStorage.getItem(cacheKey);
            if (cached) {
              if (!cancelled) {
                setState({
                  key: requestKey,
                  text: cached,
                  loading: false,
                  error: false,
                  errorReason: null,
                  isSpanishFallback: false,
                });
              }
              return;
            }
          }
        } catch {
          // Seguir hacia customFetcher
        }

        try {
          const fetched = await fetcher(reference, language);
          if (cancelled) return;
          if (fetched && fetched.trim()) {
            const clean = fetched.trim();
            AsyncStorage.setItem(cacheKey, clean).catch(() => {});
            setState({
              key: requestKey,
              text: clean,
              loading: false,
              error: false,
              errorReason: null,
              isSpanishFallback: false,
            });
          } else {
            setState({
              key: requestKey,
              text: "",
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
            loading: false,
            error: false,
            errorReason: null,
            isSpanishFallback: usingSpanishFallback,
          });
        } else {
          setState({
            key: requestKey,
            text: spanishText,
            loading: false,
            error: !spanishText,
            errorReason: spanishText ? null : res.errorReason,
            isSpanishFallback: usingSpanishFallback,
          });
        }
      })
      .catch((err) => {
        console.log(
          "[DailyVerse] error inesperado:",
          err instanceof Error ? err.message : String(err),
        );
        if (cancelled) return;
        setState({
          key: requestKey,
          text: spanishText,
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

  const versionLabel =
    language === "es"
      ? spanishVersionLabel
      : resolvedText
        ? isSpanishFallback
          ? spanishVersionLabel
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
