import AsyncStorage from "@react-native-async-storage/async-storage";
import type { LanguageCode } from "../i18n/translations";

const BASE_URL = "https://esbiblia.net/api";
const FETCH_TIMEOUT_MS = 10000;
const VERSIONS_CACHE_KEY = "mers_bible_versions_v1";
const BOOKS_MAP_CACHE_KEY = "mers_bible_books_map_v2";
const CHAPTER_CACHE_PREFIX = "mers_bible_ch_v1";
const VERSIONS_TTL_MS = 24 * 60 * 60 * 1000;
const BOOKS_MAP_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const BOOKS_MAP_RETRY_COOLDOWN_MS = 15000;
const MAX_BOOK_PAGES = 10;
const MAX_VERSE_RANGE_SPAN = 25;

export interface BibleBook {
  id: string;
  testament: "AT" | "NT";
  chapters: number;
  names: Record<LanguageCode, string>;
}

export interface BibleVersion {
  id: string;
  name: string;
  shortLabel: string;
}

export interface BibleVerse {
  number: number;
  text: string;
}

export type ChapterErrorKind = "network" | "timeout" | "http" | "empty";

export interface ChapterLoadResult {
  verses: BibleVerse[];
  fromCache: boolean;
  error?: "network" | "empty";
  errorKind?: ChapterErrorKind;
}

export interface SearchHit {
  key: string;
  bookId: string;
  chapter: number;
  verse: number;
  text: string;
}

export interface SearchBibleResult {
  hits: SearchHit[];
  error: "network" | "timeout" | "http" | "parse" | "aborted" | null;
}

export interface ReadingPlanEntry {
  day: number;
  bookId: string;
  chapter: number;
}

export interface ReadingPlan {
  id: string;
  title: Record<LanguageCode, string>;
  subtitle: Record<LanguageCode, string>;
  entries: ReadingPlanEntry[];
}

export interface ParsedReference {
  bookId: string;
  chapter: number;
  verseNumbers: number[];
  suffix: string;
}

type FetchErrorKind = "http" | "timeout" | "network" | "parse" | "aborted" | null;

interface FetchJsonResult {
  ok: boolean;
  status: number | null;
  data: unknown | null;
  errorKind: FetchErrorKind;
  detail?: string;
  retryAfterMs?: number | null;
}

interface BooksIdMaps {
  canonicalToApi: Record<string, string>;
  canonicalToAlternates: Record<string, string[]>;
  apiToCanonical: Record<string, string>;
  fetchedComplete: boolean;
  apiMappedCount: number;
}

function devLog(...args: unknown[]): void {
  if (typeof __DEV__ !== "undefined" && __DEV__) {
    console.log(...args);
  }
}

export const DEFAULT_VERSIONS: BibleVersion[] = [
  { id: "rvr", name: "Reina Valera 1960", shortLabel: "RVR 1960" },
  { id: "JER", name: "Biblia de Jerusalén", shortLabel: "JER" },
];

export const BIBLE_BOOKS: BibleBook[] = [
  // Antiguo Testamento (39)
  {
    id: "GEN",
    testament: "AT",
    chapters: 50,
    names: { es: "Génesis", en: "Genesis", pt: "Gênesis", fr: "Genèse" },
  },
  {
    id: "EXO",
    testament: "AT",
    chapters: 40,
    names: { es: "Éxodo", en: "Exodus", pt: "Êxodo", fr: "Exode" },
  },
  {
    id: "LEV",
    testament: "AT",
    chapters: 27,
    names: { es: "Levítico", en: "Leviticus", pt: "Levítico", fr: "Lévitique" },
  },
  {
    id: "NUM",
    testament: "AT",
    chapters: 36,
    names: { es: "Números", en: "Numbers", pt: "Números", fr: "Nombres" },
  },
  {
    id: "DEU",
    testament: "AT",
    chapters: 34,
    names: {
      es: "Deuteronomio",
      en: "Deuteronomy",
      pt: "Deuteronômio",
      fr: "Deutéronome",
    },
  },
  {
    id: "JOS",
    testament: "AT",
    chapters: 24,
    names: { es: "Josué", en: "Joshua", pt: "Josué", fr: "Josué" },
  },
  {
    id: "JDG",
    testament: "AT",
    chapters: 21,
    names: { es: "Jueces", en: "Judges", pt: "Juízes", fr: "Juges" },
  },
  {
    id: "RUT",
    testament: "AT",
    chapters: 4,
    names: { es: "Rut", en: "Ruth", pt: "Rute", fr: "Ruth" },
  },
  {
    id: "1SA",
    testament: "AT",
    chapters: 31,
    names: { es: "1 Samuel", en: "1 Samuel", pt: "1 Samuel", fr: "1 Samuel" },
  },
  {
    id: "2SA",
    testament: "AT",
    chapters: 24,
    names: { es: "2 Samuel", en: "2 Samuel", pt: "2 Samuel", fr: "2 Samuel" },
  },
  {
    id: "1KI",
    testament: "AT",
    chapters: 22,
    names: { es: "1 Reyes", en: "1 Kings", pt: "1 Reis", fr: "1 Rois" },
  },
  {
    id: "2KI",
    testament: "AT",
    chapters: 25,
    names: { es: "2 Reyes", en: "2 Kings", pt: "2 Reis", fr: "2 Rois" },
  },
  {
    id: "1CH",
    testament: "AT",
    chapters: 29,
    names: {
      es: "1 Crónicas",
      en: "1 Chronicles",
      pt: "1 Crônicas",
      fr: "1 Chroniques",
    },
  },
  {
    id: "2CH",
    testament: "AT",
    chapters: 36,
    names: {
      es: "2 Crónicas",
      en: "2 Chronicles",
      pt: "2 Crônicas",
      fr: "2 Chroniques",
    },
  },
  {
    id: "EZR",
    testament: "AT",
    chapters: 10,
    names: { es: "Esdras", en: "Ezra", pt: "Esdras", fr: "Esdras" },
  },
  {
    id: "NEH",
    testament: "AT",
    chapters: 13,
    names: { es: "Nehemías", en: "Nehemiah", pt: "Neemias", fr: "Néhémie" },
  },
  {
    id: "EST",
    testament: "AT",
    chapters: 10,
    names: { es: "Ester", en: "Esther", pt: "Ester", fr: "Esther" },
  },
  {
    id: "JOB",
    testament: "AT",
    chapters: 42,
    names: { es: "Job", en: "Job", pt: "Jó", fr: "Job" },
  },
  {
    id: "PSA",
    testament: "AT",
    chapters: 150,
    names: { es: "Salmos", en: "Psalms", pt: "Salmos", fr: "Psaumes" },
  },
  {
    id: "PRO",
    testament: "AT",
    chapters: 31,
    names: {
      es: "Proverbios",
      en: "Proverbs",
      pt: "Provérbios",
      fr: "Proverbes",
    },
  },
  {
    id: "ECC",
    testament: "AT",
    chapters: 12,
    names: {
      es: "Eclesiastés",
      en: "Ecclesiastes",
      pt: "Eclesiastes",
      fr: "Ecclésiaste",
    },
  },
  {
    id: "SNG",
    testament: "AT",
    chapters: 8,
    names: {
      es: "Cantares",
      en: "Song of Solomon",
      pt: "Cânticos",
      fr: "Cantique des Cantiques",
    },
  },
  {
    id: "ISA",
    testament: "AT",
    chapters: 66,
    names: { es: "Isaías", en: "Isaiah", pt: "Isaías", fr: "Ésaïe" },
  },
  {
    id: "JER",
    testament: "AT",
    chapters: 52,
    names: { es: "Jeremías", en: "Jeremiah", pt: "Jeremias", fr: "Jérémie" },
  },
  {
    id: "LAM",
    testament: "AT",
    chapters: 5,
    names: {
      es: "Lamentaciones",
      en: "Lamentations",
      pt: "Lamentações",
      fr: "Lamentations",
    },
  },
  {
    id: "EZK",
    testament: "AT",
    chapters: 48,
    names: { es: "Ezequiel", en: "Ezekiel", pt: "Ezequiel", fr: "Ézéchiel" },
  },
  {
    id: "DAN",
    testament: "AT",
    chapters: 12,
    names: { es: "Daniel", en: "Daniel", pt: "Daniel", fr: "Daniel" },
  },
  {
    id: "HOS",
    testament: "AT",
    chapters: 14,
    names: { es: "Oseas", en: "Hosea", pt: "Oseias", fr: "Osée" },
  },
  {
    id: "JOL",
    testament: "AT",
    chapters: 3,
    names: { es: "Joel", en: "Joel", pt: "Joel", fr: "Joël" },
  },
  {
    id: "AMO",
    testament: "AT",
    chapters: 9,
    names: { es: "Amós", en: "Amos", pt: "Amós", fr: "Amos" },
  },
  {
    id: "OBA",
    testament: "AT",
    chapters: 1,
    names: { es: "Abdías", en: "Obadiah", pt: "Obadias", fr: "Abdias" },
  },
  {
    id: "JON",
    testament: "AT",
    chapters: 4,
    names: { es: "Jonás", en: "Jonah", pt: "Jonas", fr: "Jonas" },
  },
  {
    id: "MIC",
    testament: "AT",
    chapters: 7,
    names: { es: "Miqueas", en: "Micah", pt: "Miqueias", fr: "Michée" },
  },
  {
    id: "NAM",
    testament: "AT",
    chapters: 3,
    names: { es: "Nahúm", en: "Nahum", pt: "Naum", fr: "Nahum" },
  },
  {
    id: "HAB",
    testament: "AT",
    chapters: 3,
    names: { es: "Habacuc", en: "Habakkuk", pt: "Habacuque", fr: "Habacuc" },
  },
  {
    id: "ZEP",
    testament: "AT",
    chapters: 3,
    names: { es: "Sofonías", en: "Zephaniah", pt: "Sofonias", fr: "Sophonie" },
  },
  {
    id: "HAG",
    testament: "AT",
    chapters: 2,
    names: { es: "Hageo", en: "Haggai", pt: "Ageu", fr: "Aggée" },
  },
  {
    id: "ZEC",
    testament: "AT",
    chapters: 14,
    names: { es: "Zacarías", en: "Zechariah", pt: "Zacarias", fr: "Zacharie" },
  },
  {
    id: "MAL",
    testament: "AT",
    chapters: 4,
    names: { es: "Malaquías", en: "Malachi", pt: "Malaquias", fr: "Malachie" },
  },
  // Nuevo Testamento (27)
  {
    id: "MAT",
    testament: "NT",
    chapters: 28,
    names: { es: "Mateo", en: "Matthew", pt: "Mateus", fr: "Matthieu" },
  },
  {
    id: "MRK",
    testament: "NT",
    chapters: 16,
    names: { es: "Marcos", en: "Mark", pt: "Marcos", fr: "Marc" },
  },
  {
    id: "LUK",
    testament: "NT",
    chapters: 24,
    names: { es: "Lucas", en: "Luke", pt: "Lucas", fr: "Luc" },
  },
  {
    id: "JHN",
    testament: "NT",
    chapters: 21,
    names: { es: "Juan", en: "John", pt: "João", fr: "Jean" },
  },
  {
    id: "ACT",
    testament: "NT",
    chapters: 28,
    names: { es: "Hechos", en: "Acts", pt: "Atos", fr: "Actes" },
  },
  {
    id: "ROM",
    testament: "NT",
    chapters: 16,
    names: { es: "Romanos", en: "Romans", pt: "Romanos", fr: "Romains" },
  },
  {
    id: "1CO",
    testament: "NT",
    chapters: 16,
    names: {
      es: "1 Corintios",
      en: "1 Corinthians",
      pt: "1 Coríntios",
      fr: "1 Corinthiens",
    },
  },
  {
    id: "2CO",
    testament: "NT",
    chapters: 13,
    names: {
      es: "2 Corintios",
      en: "2 Corinthians",
      pt: "2 Coríntios",
      fr: "2 Corinthiens",
    },
  },
  {
    id: "GAL",
    testament: "NT",
    chapters: 6,
    names: { es: "Gálatas", en: "Galatians", pt: "Gálatas", fr: "Galates" },
  },
  {
    id: "EPH",
    testament: "NT",
    chapters: 6,
    names: { es: "Efesios", en: "Ephesians", pt: "Efésios", fr: "Éphésiens" },
  },
  {
    id: "PHP",
    testament: "NT",
    chapters: 4,
    names: {
      es: "Filipenses",
      en: "Philippians",
      pt: "Filipenses",
      fr: "Philippiens",
    },
  },
  {
    id: "COL",
    testament: "NT",
    chapters: 4,
    names: {
      es: "Colosenses",
      en: "Colossians",
      pt: "Colossenses",
      fr: "Colossiens",
    },
  },
  {
    id: "1TH",
    testament: "NT",
    chapters: 5,
    names: {
      es: "1 Tesalonicenses",
      en: "1 Thessalonians",
      pt: "1 Tessalonicenses",
      fr: "1 Thessaloniciens",
    },
  },
  {
    id: "2TH",
    testament: "NT",
    chapters: 3,
    names: {
      es: "2 Tesalonicenses",
      en: "2 Thessalonians",
      pt: "2 Tessalonicenses",
      fr: "2 Thessaloniciens",
    },
  },
  {
    id: "1TI",
    testament: "NT",
    chapters: 6,
    names: {
      es: "1 Timoteo",
      en: "1 Timothy",
      pt: "1 Timóteo",
      fr: "1 Timothée",
    },
  },
  {
    id: "2TI",
    testament: "NT",
    chapters: 4,
    names: {
      es: "2 Timoteo",
      en: "2 Timothy",
      pt: "2 Timóteo",
      fr: "2 Timothée",
    },
  },
  {
    id: "TIT",
    testament: "NT",
    chapters: 3,
    names: { es: "Tito", en: "Titus", pt: "Tito", fr: "Tite" },
  },
  {
    id: "PHM",
    testament: "NT",
    chapters: 1,
    names: { es: "Filemón", en: "Philemon", pt: "Filemom", fr: "Philémon" },
  },
  {
    id: "HEB",
    testament: "NT",
    chapters: 13,
    names: { es: "Hebreos", en: "Hebrews", pt: "Hebreus", fr: "Hébreux" },
  },
  {
    id: "JAS",
    testament: "NT",
    chapters: 5,
    names: { es: "Santiago", en: "James", pt: "Tiago", fr: "Jacques" },
  },
  {
    id: "1PE",
    testament: "NT",
    chapters: 5,
    names: { es: "1 Pedro", en: "1 Peter", pt: "1 Pedro", fr: "1 Pierre" },
  },
  {
    id: "2PE",
    testament: "NT",
    chapters: 3,
    names: { es: "2 Pedro", en: "2 Peter", pt: "2 Pedro", fr: "2 Pierre" },
  },
  {
    id: "1JN",
    testament: "NT",
    chapters: 5,
    names: { es: "1 Juan", en: "1 John", pt: "1 João", fr: "1 Jean" },
  },
  {
    id: "2JN",
    testament: "NT",
    chapters: 1,
    names: { es: "2 Juan", en: "2 John", pt: "2 João", fr: "2 Jean" },
  },
  {
    id: "3JN",
    testament: "NT",
    chapters: 1,
    names: { es: "3 Juan", en: "3 John", pt: "3 João", fr: "3 Jean" },
  },
  {
    id: "JUD",
    testament: "NT",
    chapters: 1,
    names: { es: "Judas", en: "Jude", pt: "Judas", fr: "Jude" },
  },
  {
    id: "REV",
    testament: "NT",
    chapters: 22,
    names: {
      es: "Apocalipsis",
      en: "Revelation",
      pt: "Apocalipse",
      fr: "Apocalypse",
    },
  },
];

export const READING_PLANS: ReadingPlan[] = [
  {
    id: "john-21",
    title: {
      es: "Evangelio de Juan",
      en: "Gospel of John",
      pt: "Evangelho de João",
      fr: "Évangile de Jean",
    },
    subtitle: {
      es: "21 días · Un capítulo diario",
      en: "21 days · One chapter a day",
      pt: "21 dias · Um capítulo por dia",
      fr: "21 jours · Un chapitre par jour",
    },
    entries: Array.from({ length: 21 }, (_, idx) => ({
      day: idx + 1,
      bookId: "JHN",
      chapter: idx + 1,
    })),
  },
  {
    id: "proverbs-31",
    title: {
      es: "Proverbios: sabiduría diaria",
      en: "Proverbs: daily wisdom",
      pt: "Provérbios: sabedoria diária",
      fr: "Proverbes : sagesse quotidienne",
    },
    subtitle: {
      es: "31 días · Un proverbio por día",
      en: "31 days · One chapter a day",
      pt: "31 dias · Um capítulo por dia",
      fr: "31 jours · Un chapitre par jour",
    },
    entries: Array.from({ length: 31 }, (_, idx) => ({
      day: idx + 1,
      bookId: "PRO",
      chapter: idx + 1,
    })),
  },
  {
    id: "psalms-peace-7",
    title: {
      es: "Salmos de paz y confianza",
      en: "Psalms of peace & trust",
      pt: "Salmos de paz e confiança",
      fr: "Psaumes de paix et confiance",
    },
    subtitle: {
      es: "7 días · Lectura breve",
      en: "7 days · Short readings",
      pt: "7 dias · Leituras breves",
      fr: "7 jours · Lectures courtes",
    },
    entries: [23, 27, 46, 91, 103, 121, 139].map((chapter, idx) => ({
      day: idx + 1,
      bookId: "PSA",
      chapter,
    })),
  },
];

const BOOK_BY_ID = new Map<string, BibleBook>(
  BIBLE_BOOKS.map((b) => [b.id, b]),
);

export function normalizeBibleText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[ªº°.]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanBookNameForMatch(raw: string): string {
  return normalizeBibleText(raw)
    .replace(/\([^)]*\)/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(
      /^(?:primera|primer|1ra|1a|1era|1er|1ro|1o)\s+(?:(?:de|del|carta\s+a\s+(?:los?\s+|la\s+)?|epistola\s+a\s+(?:los?\s+|la\s+)?)\s*)?/,
      "1 ",
    )
    .replace(
      /^(?:segunda|segundo|2da|2a|2do|2o)\s+(?:(?:de|del|carta\s+a\s+(?:los?\s+|la\s+)?|epistola\s+a\s+(?:los?\s+|la\s+)?)\s*)?/,
      "2 ",
    )
    .replace(
      /^(?:tercera|tercer|3ra|3a|3era|3er|3ro|3o)\s+(?:(?:de|del|carta\s+a\s+(?:los?\s+|la\s+)?|epistola\s+a\s+(?:los?\s+|la\s+)?)\s*)?/,
      "3 ",
    )
    .replace(/^iii\s+/, "3 ")
    .replace(/^ii\s+/, "2 ")
    .replace(/^i\s+/, "1 ")
    .replace(/^([1-3])\s+(?:de|del)\s+/, "$1 ")
    .replace(
      /^(?:epistola\s+(?:universal\s+)?(?:de\s+san\s+pablo\s+)?a\s+(?:los?\s+|la\s+)?|carta\s+(?:de\s+san\s+pablo\s+)?a\s+(?:los?\s+|la\s+)?)/,
      "",
    )
    .replace(
      /^(?:evangelio\s+(?:segun\s+)?(?:san\s+|santo\s+)?|libro\s+(?:de\s+los?\s+|de\s+las?\s+|de\s+|del\s+)|profecia\s+de\s+|profeta\s+|san\s+|santo\s+|santa\s+)/,
      "",
    )
    .replace(/\s+/g, " ")
    .trim();
}

const EXTRA_BOOK_ALIASES: Array<[string, string]> = [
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
  ["1sm", "1SA"],
  ["1 s", "1SA"],
  ["1sam", "1SA"],
  ["1 sam", "1SA"],
  ["1samuel", "1SA"],
  ["2sm", "2SA"],
  ["2 s", "2SA"],
  ["2sam", "2SA"],
  ["2 sam", "2SA"],
  ["2samuel", "2SA"],
  ["1re", "1KI"],
  ["1 r", "1KI"],
  ["1rey", "1KI"],
  ["1 re", "1KI"],
  ["1 rey", "1KI"],
  ["2re", "2KI"],
  ["2 r", "2KI"],
  ["2rey", "2KI"],
  ["2 re", "2KI"],
  ["2 rey", "2KI"],
  ["1cr", "1CH"],
  ["1cron", "1CH"],
  ["1 cr", "1CH"],
  ["1 cron", "1CH"],
  ["1cronicas", "1CH"],
  ["2cr", "2CH"],
  ["2cron", "2CH"],
  ["2 cr", "2CH"],
  ["2 cron", "2CH"],
  ["2cronicas", "2CH"],
  ["esd", "EZR"],
  ["ezr", "EZR"],
  ["neh", "NEH"],
  ["ne", "NEH"],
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
  ["pro", "PRO"],
  ["prov", "PRO"],
  ["prv", "PRO"],
  ["proverbio", "PRO"],
  ["ec", "ECC"],
  ["ecl", "ECC"],
  ["ecc", "ECC"],
  ["eccl", "ECC"],
  ["cnt", "SNG"],
  ["cant", "SNG"],
  ["cantar", "SNG"],
  ["cantar de los cantares", "SNG"],
  ["cantares de salomon", "SNG"],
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
  ["hechos de los apostoles", "ACT"],
  ["rm", "ROM"],
  ["ro", "ROM"],
  ["rom", "ROM"],
  ["1co", "1CO"],
  ["1cor", "1CO"],
  ["1 cor", "1CO"],
  ["1corintios", "1CO"],
  ["2co", "2CO"],
  ["2cor", "2CO"],
  ["2 cor", "2CO"],
  ["2corintios", "2CO"],
  ["ga", "GAL"],
  ["gal", "GAL"],
  ["ef", "EPH"],
  ["eph", "EPH"],
  ["fil", "PHP"],
  ["flp", "PHP"],
  ["phi", "PHP"],
  ["phil", "PHP"],
  ["php", "PHP"],
  ["col", "COL"],
  ["1ts", "1TH"],
  ["1tes", "1TH"],
  ["1 tes", "1TH"],
  ["1th", "1TH"],
  ["1thess", "1TH"],
  ["2ts", "2TH"],
  ["2tes", "2TH"],
  ["2 tes", "2TH"],
  ["2th", "2TH"],
  ["2thess", "2TH"],
  ["1tm", "1TI"],
  ["1tim", "1TI"],
  ["1 tim", "1TI"],
  ["1ti", "1TI"],
  ["2tm", "2TI"],
  ["2tim", "2TI"],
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
  ["1pe", "1PE"],
  ["1ped", "1PE"],
  ["1 ped", "1PE"],
  ["1pt", "1PE"],
  ["2 p", "2PE"],
  ["2pe", "2PE"],
  ["2ped", "2PE"],
  ["2 ped", "2PE"],
  ["2pt", "2PE"],
  ["1jn", "1JN"],
  ["1 jn", "1JN"],
  ["1 juan", "1JN"],
  ["2jn", "2JN"],
  ["2 jn", "2JN"],
  ["2 juan", "2JN"],
  ["3jn", "3JN"],
  ["3 jn", "3JN"],
  ["3 juan", "3JN"],
  ["jud", "JUD"],
  ["jds", "JUD"],
  ["jude", "JUD"],
  ["ap", "REV"],
  ["apc", "REV"],
  ["apoc", "REV"],
  ["rev", "REV"],
  ["apocalipsis de juan", "REV"],
  ["apocalipsis de san juan", "REV"],
];

const BOOK_ALIAS_MAP = new Map<string, string>();
for (const book of BIBLE_BOOKS) {
  BOOK_ALIAS_MAP.set(normalizeBibleText(book.id), book.id);
  BOOK_ALIAS_MAP.set(normalizeBibleText(book.names.es), book.id);
  BOOK_ALIAS_MAP.set(normalizeBibleText(book.names.en), book.id);
  BOOK_ALIAS_MAP.set(normalizeBibleText(book.names.pt), book.id);
  BOOK_ALIAS_MAP.set(normalizeBibleText(book.names.fr), book.id);
}
for (const [alias, id] of EXTRA_BOOK_ALIASES) {
  BOOK_ALIAS_MAP.set(normalizeBibleText(alias), id);
}

function resolveCanonicalBookId(
  nameCandidate: string,
  codeCandidates: string[],
): string | undefined {
  if (nameCandidate) {
    const direct = BOOK_ALIAS_MAP.get(normalizeBibleText(nameCandidate));
    if (direct) return direct;
    const cleaned = BOOK_ALIAS_MAP.get(cleanBookNameForMatch(nameCandidate));
    if (cleaned) return cleaned;
  }
  for (const code of codeCandidates) {
    const norm = normalizeBibleText(code);
    const direct = BOOK_ALIAS_MAP.get(norm);
    if (direct) return direct;
    const compact = BOOK_ALIAS_MAP.get(norm.replace(/\s+/g, ""));
    if (compact) return compact;
  }
  return undefined;
}

export function findBibleBook(bookId: string): BibleBook | undefined {
  return BOOK_BY_ID.get(bookId);
}

export function getBookName(bookId: string, language: LanguageCode): string {
  return BOOK_BY_ID.get(bookId)?.names[language] ?? bookId;
}

export function getAdjacentChapter(
  bookId: string,
  chapter: number,
  direction: -1 | 1,
): { bookId: string; chapter: number } | null {
  const index = BIBLE_BOOKS.findIndex((b) => b.id === bookId);
  if (index === -1) return null;
  const current = BIBLE_BOOKS[index];

  if (direction === 1) {
    if (chapter < current.chapters) return { bookId, chapter: chapter + 1 };
    const next = BIBLE_BOOKS[index + 1];
    return next ? { bookId: next.id, chapter: 1 } : null;
  }

  if (chapter > 1) return { bookId, chapter: chapter - 1 };
  const prev = BIBLE_BOOKS[index - 1];
  return prev ? { bookId: prev.id, chapter: prev.chapters } : null;
}

function parseVerseNumbers(versePart?: string): {
  verses: number[];
  truncated: boolean;
} {
  if (!versePart) return { verses: [], truncated: false };
  const nums = new Set<number>();
  let truncated = false;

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
        const cappedEnd = Math.min(end, start + MAX_VERSE_RANGE_SPAN);
        if (cappedEnd < end) truncated = true;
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

  return {
    verses: Array.from(nums).sort((a, b) => a - b),
    truncated,
  };
}

function compressVerseNumbers(verses: number[]): string {
  if (verses.length === 0) return "";
  const parts: string[] = [];
  let start = verses[0];
  let end = verses[0];

  for (let i = 1; i < verses.length; i += 1) {
    if (verses[i] === end + 1) {
      end = verses[i];
    } else {
      parts.push(start === end ? `${start}` : `${start}-${end}`);
      start = verses[i];
      end = verses[i];
    }
  }
  parts.push(start === end ? `${start}` : `${start}-${end}`);
  return parts.join(", ");
}

function formatVerseListSuffix(
  rawVersePart: string,
  parsed: { verses: number[]; truncated: boolean },
): string {
  if (parsed.truncated && parsed.verses.length > 0) {
    return compressVerseNumbers(parsed.verses);
  }
  return rawVersePart.replace(/\s*-\s*/g, "-").replace(/\s*,\s*/g, ", ");
}

export function parseBibleReference(reference: string): ParsedReference | null {
  const sanitized = reference
    .replace(/\([^)]*\)/g, "")
    .replace(/[\u00A0\t]+/g, " ")
    .replace(/[–—−]/g, "-")
    .replace(/：/g, ":")
    .trim();

  // Si hay múltiples pasajes separados por ";" (ej: "Rom 8:28; 9:1" o "Judas 24; 2 Juan 3"),
  // nos quedamos con el primero para no romper el análisis; listas como "Jn 3:16; 18" se conservan.
  const firstPassage =
    sanitized.split(
      /;\s*(?=(?:[1-3]?\s*[a-zA-ZÁÉÍÓÚÜÑáéíóúüñ.]+\s+)?\d+\s*:|[1-3]?\s*[a-zA-ZÁÉÍÓÚÜÑáéíóúüñ.]+\s+\d+)/,
    )[0] ?? sanitized;

  const cleaned = firstPassage
    .replace(/;/g, ",")
    .replace(
      /\s*(?:[|·•]\s*.*|-\s*(?:rvr|rv|nvi|lbla|jer|dhh|tla|ntv|reina\s*valera).*)$/i,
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
    .replace(/^([1-3])\s*(?:ra|da|era|ero|ro|er|st|nd|rd|[ªº°])\.?\s+/i, "$1 ")
    .replace(/(\d+)\s*\.\s*(\d+)/g, "$1:$2")
    .replace(/(\d+)\s+(?:y|e|and)\s+(?=\d)/gi, "$1, ")
    .replace(/\.+$/, "")
    .trim();

  const match = cleaned.match(
    /^([1-3]?\s*[a-zA-ZÁÉÍÓÚÜÑáéíóúüñ.\s]+?)\s+(\d+(?:\s*[-,]\s*\d+)*)(?:\s*:\s*([\d,\s\-abAB]+))?$/,
  );
  if (!match) return null;

  const bookId = resolveCanonicalBookId(match[1], []);
  if (!bookId) return null;

  const totalChapters = BOOK_BY_ID.get(bookId)?.chapters ?? 1;
  const rawMainPart = match[2].trim();
  const rawVersePart = match[3]?.trim();

  // Libros de 1 solo capítulo sin "1:" (ej: "Judas 24", "Judas 24-25", "Filemón 8, 10")
  if (!rawVersePart && totalChapters === 1) {
    const isRangeOrList = /[-,]/.test(rawMainPart);
    const singleNum = Number(rawMainPart);
    if (isRangeOrList || (Number.isFinite(singleNum) && singleNum > 1)) {
      const parsedVerses = parseVerseNumbers(rawMainPart);
      const suffixVerses = formatVerseListSuffix(rawMainPart, parsedVerses);
      return {
        bookId,
        chapter: 1,
        verseNumbers: parsedVerses.verses,
        suffix: suffixVerses ? `1:${suffixVerses}` : "1",
      };
    }
  }

  const chapterMatch = rawMainPart.match(/^(\d+)/);
  const chapter = Math.max(1, Number(chapterMatch?.[1] ?? 1));
  const parsedVerses = parseVerseNumbers(rawVersePart);
  const normalizedVerseSuffix = rawVersePart
    ? formatVerseListSuffix(rawVersePart, parsedVerses)
    : "";

  return {
    bookId,
    chapter,
    verseNumbers: parsedVerses.verses,
    suffix: normalizedVerseSuffix
      ? `${chapter}:${normalizedVerseSuffix}`
      : `${chapter}`,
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

export function resolveReferenceToTarget(
  reference: string,
): { bookId: string; chapter: number; verse: number } | null {
  const parsed = parseBibleReference(reference);
  if (!parsed) return null;
  return {
    bookId: parsed.bookId,
    chapter: parsed.chapter,
    verse: parsed.verseNumbers[0] ?? 1,
  };
}

const NAMED_HTML_ENTITIES: Record<string, string> = {
  nbsp: " ",
  quot: '"',
  apos: "'",
  amp: "&",
  lt: "<",
  gt: ">",
  laquo: "«",
  raquo: "»",
  ldquo: "“",
  rdquo: "”",
  lsquo: "‘",
  rsquo: "’",
  mdash: "—",
  ndash: "–",
  hellip: "…",
};

function decodeHtmlEntities(raw: string): string {
  return raw.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (full, entity) => {
    const key = String(entity);
    if (key.startsWith("#x") || key.startsWith("#X")) {
      const code = parseInt(key.slice(2), 16);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : full;
    }
    if (key.startsWith("#")) {
      const code = parseInt(key.slice(1), 10);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : full;
    }
    return NAMED_HTML_ENTITIES[key.toLowerCase()] ?? full;
  });
}

function cleanVerseText(raw: string): string {
  const withoutTags = raw
    .replace(/<(?:br|\/p|\/div|\/li|\/h[1-6])\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "");
  return decodeHtmlEntities(withoutTags)
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?)\]])/g, "$1")
    .replace(/([([¡¿])\s+/g, "$1")
    .trim();
}

export function shortLabelForVersion(id: string, name: string): string {
  const lowerId = id.toLowerCase();
  if (lowerId === "rvr" || lowerId === "rvr1960" || lowerId === "rvr60") {
    return "RVR 1960";
  }
  if (lowerId === "jer") return "JER";
  if (id.length <= 8) return id.toUpperCase();
  return name.slice(0, 10).toUpperCase();
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseRetryAfterMs(headerVal: string | null): number | null {
  if (!headerVal) return null;
  const trimmed = headerVal.trim();
  const seconds = Number(trimmed);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.min(5000, Math.max(500, Math.round(seconds * 1000)));
  }
  const dateMs = Date.parse(trimmed);
  if (Number.isFinite(dateMs)) {
    const diff = dateMs - Date.now();
    return Math.min(5000, Math.max(500, diff));
  }
  return null;
}

async function fetchJsonDetailed(
  url: string,
  options?: { retriesLeft?: number; signal?: AbortSignal },
): Promise<FetchJsonResult> {
  const retriesLeft = options?.retriesLeft ?? 1;
  const externalSignal = options?.signal;

  if (externalSignal?.aborted) {
    return {
      ok: false,
      status: null,
      data: null,
      errorKind: "aborted",
      detail: "Aborted by caller",
    };
  }

  const controller = new AbortController();
  let timedOut = false;
  let externallyAborted = false;

  const onExternalAbort = () => {
    externallyAborted = true;
    controller.abort();
  };

  if (externalSignal) {
    externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }

  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, FETCH_TIMEOUT_MS);

  let result: FetchJsonResult;
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });

    const retryAfterMs =
      res.status === 429 ? parseRetryAfterMs(res.headers.get("retry-after")) : null;
    const rawText = await res.text();

    if (!res.ok) {
      result = {
        ok: false,
        status: res.status,
        data: null,
        errorKind: "http",
        detail: rawText.slice(0, 140),
        retryAfterMs,
      };
    } else if (!rawText.trim()) {
      result = {
        ok: false,
        status: res.status,
        data: null,
        errorKind: "parse",
        detail: "Respuesta vacía",
      };
    } else {
      try {
        result = {
          ok: true,
          status: res.status,
          data: JSON.parse(rawText) as unknown,
          errorKind: null,
        };
      } catch {
        result = {
          ok: false,
          status: res.status,
          data: null,
          errorKind: "parse",
          detail: rawText.slice(0, 140),
        };
      }
    }
  } catch (err) {
    if (externallyAborted) {
      result = {
        ok: false,
        status: null,
        data: null,
        errorKind: "aborted",
        detail: "Aborted by caller",
      };
    } else if (timedOut || (err instanceof Error && err.name === "AbortError")) {
      result = {
        ok: false,
        status: null,
        data: null,
        errorKind: "timeout",
        detail: err instanceof Error ? err.message : String(err),
      };
    } else {
      result = {
        ok: false,
        status: null,
        data: null,
        errorKind: "network",
        detail: err instanceof Error ? err.message : String(err),
      };
    }
  } finally {
    clearTimeout(timeout);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }

  // Reintenta solo ante red, 429 o 5xx (no en timeout, abort, parse ni 404)
  const retryable =
    result.errorKind === "network" ||
    result.status === 429 ||
    (result.status !== null && result.status >= 500);

  if (!result.ok && retryable && retriesLeft > 0 && !externalSignal?.aborted) {
    const delay =
      result.status === 429 ? (result.retryAfterMs ?? 1200) : 450;
    await waitMs(delay);
    return fetchJsonDetailed(url, {
      retriesLeft: retriesLeft - 1,
      signal: externalSignal,
    });
  }

  return result;
}

function extractString(obj: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === "string" && val.trim()) return val.trim();
    if (typeof val === "number" && Number.isFinite(val)) return String(val);
  }
  return "";
}

function extractUniqueStrings(
  obj: Record<string, unknown>,
  keys: string[],
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const key of keys) {
    const val = obj[key];
    const s =
      typeof val === "string"
        ? val.trim()
        : typeof val === "number" && Number.isFinite(val)
          ? String(val)
          : "";
    if (s && !seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
  }
  return out;
}

function extractText(obj: Record<string, unknown>): string | null {
  for (const key of [
    "text",
    "texto",
    "content",
    "contenido",
    "verse_text",
    "verseText",
    "body",
  ]) {
    const val = obj[key];
    if (typeof val === "string") {
      const cleaned = cleanVerseText(val);
      if (cleaned) return cleaned;
    }
  }
  return null;
}

function extractNumber(
  obj: Record<string, unknown>,
  keys: string[],
): number | null {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === "number" && Number.isFinite(val) && val > 0) {
      return Math.floor(val);
    }
    if (typeof val === "string") {
      const num = Number(val.trim());
      if (Number.isFinite(num) && num > 0) return Math.floor(num);
    }
  }
  return null;
}

const VERSE_NUM_KEYS = ["verse", "versiculo", "number", "num", "verse_number"];

function parseVersesPayload(payload: unknown): BibleVerse[] {
  if (!payload) return [];

  if (typeof payload === "string") {
    const cleaned = cleanVerseText(payload);
    return cleaned ? [{ number: 1, text: cleaned }] : [];
  }

  let list: unknown[] | null = null;
  if (Array.isArray(payload)) {
    list = payload;
  } else if (typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    for (const key of ["results", "verses", "versiculos", "data"]) {
      if (Array.isArray(obj[key])) {
        list = obj[key] as unknown[];
        break;
      }
    }
    if (!list && obj.data && typeof obj.data === "object") {
      return parseVersesPayload(obj.data);
    }
    if (!list) {
      const directText = extractText(obj);
      if (directText) {
        const directNum = extractNumber(obj, VERSE_NUM_KEYS) ?? 1;
        return [{ number: directNum, text: directText }];
      }
      // Mapa plano { "1": "texto", "2": "texto" }
      const mapEntries: BibleVerse[] = [];
      for (const [k, v] of Object.entries(obj)) {
        const n = Number(k);
        if (Number.isInteger(n) && n > 0 && typeof v === "string") {
          const cleaned = cleanVerseText(v);
          if (cleaned) mapEntries.push({ number: n, text: cleaned });
        }
      }
      if (mapEntries.length > 0) {
        return mapEntries.sort((a, b) => a.number - b.number);
      }
    }
  }

  if (!list) return [];

  const parsed: BibleVerse[] = [];
  let nextFallbackNum = 1;

  for (const item of list) {
    if (typeof item === "string") {
      const cleaned = cleanVerseText(item);
      if (cleaned) {
        parsed.push({ number: nextFallbackNum, text: cleaned });
        nextFallbackNum += 1;
      }
      continue;
    }
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const text = extractText(obj);
    if (!text) continue;
    const explicitNum = extractNumber(obj, VERSE_NUM_KEYS);
    const num = explicitNum ?? nextFallbackNum;
    nextFallbackNum = num + 1;
    parsed.push({ number: num, text });
  }

  // Ordenar y deduplicar por número
  const dedup = new Map<number, string>();
  for (const v of parsed) {
    if (!dedup.has(v.number)) dedup.set(v.number, v.text);
  }
  return Array.from(dedup.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([number, text]) => ({ number, text }));
}

function pickSingleVerseFromPayload(
  payload: unknown,
  targetVerse: number,
): string | null {
  if (!payload) return null;

  if (typeof payload === "string") {
    const cleaned = cleanVerseText(payload);
    return cleaned || null;
  }

  if (Array.isArray(payload)) {
    const parsed = parseVersesPayload(payload);
    return parsed.find((v) => v.number === targetVerse)?.text ?? null;
  }

  if (typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    for (const key of ["results", "verses", "versiculos", "data"]) {
      if (Array.isArray(obj[key])) {
        const parsed = parseVersesPayload(obj[key]);
        return parsed.find((v) => v.number === targetVerse)?.text ?? null;
      }
    }
    if (obj.data && typeof obj.data === "object") {
      return pickSingleVerseFromPayload(obj.data, targetVerse);
    }

    const directText = extractText(obj);
    if (directText) {
      const explicitNum = extractNumber(obj, VERSE_NUM_KEYS);
      if (explicitNum === null || explicitNum === targetVerse) {
        return directText;
      }
      return null;
    }

    const parsed = parseVersesPayload(payload);
    return parsed.find((v) => v.number === targetVerse)?.text ?? null;
  }

  return null;
}

function buildDefaultMaps(): BooksIdMaps {
  const canonicalToApi: Record<string, string> = {};
  const apiToCanonical: Record<string, string> = {};
  for (const b of BIBLE_BOOKS) {
    canonicalToApi[b.id] = b.id;
    apiToCanonical[b.id.toUpperCase()] = b.id;
  }
  return {
    canonicalToApi,
    canonicalToAlternates: {},
    apiToCanonical,
    fetchedComplete: false,
    apiMappedCount: 0,
  };
}

let inMemoryBooksMap: BooksIdMaps | null = null;
let pendingBooksMapPromise: Promise<BooksIdMaps> | null = null;
let lastBooksMapAttemptAt = 0;

function normalizeNextUrl(rawNext: unknown): string | null {
  if (typeof rawNext !== "string" || !rawNext.trim()) return null;
  const trimmed = rawNext.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed.replace(/^http:\/\/(esbiblia\.net)/i, "https://$1");
  }
  if (trimmed.startsWith("/")) {
    return `https://esbiblia.net${trimmed}`;
  }
  return `${BASE_URL}/${trimmed}`;
}

function extractBooksArray(payload: unknown): {
  items: unknown[];
  nextUrl: string | null;
} {
  if (Array.isArray(payload)) {
    return { items: payload, nextUrl: null };
  }
  if (!payload || typeof payload !== "object") {
    return { items: [], nextUrl: null };
  }
  const obj = payload as Record<string, unknown>;
  for (const key of ["results", "books", "libros", "data"]) {
    if (Array.isArray(obj[key])) {
      return {
        items: obj[key] as unknown[],
        nextUrl: normalizeNextUrl(obj.next),
      };
    }
  }
  return { items: [], nextUrl: null };
}

async function getBooksIdMaps(forceRefresh = false): Promise<BooksIdMaps> {
  if (!forceRefresh && inMemoryBooksMap) return inMemoryBooksMap;
  if (pendingBooksMapPromise) return pendingBooksMapPromise;

  pendingBooksMapPromise = (async () => {
    if (!forceRefresh) {
      try {
        const cachedRaw = await AsyncStorage.getItem(BOOKS_MAP_CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw) as Partial<BooksIdMaps> & {
            ts?: number;
          };
          if (
            cached.ts &&
            Date.now() - cached.ts < BOOKS_MAP_TTL_MS &&
            cached.fetchedComplete &&
            (cached.apiMappedCount ?? 0) >= 60 &&
            cached.canonicalToApi
          ) {
            inMemoryBooksMap = {
              canonicalToApi: cached.canonicalToApi,
              canonicalToAlternates: cached.canonicalToAlternates ?? {},
              apiToCanonical: cached.apiToCanonical ?? {},
              fetchedComplete: true,
              apiMappedCount: cached.apiMappedCount ?? 0,
            };
            return inMemoryBooksMap;
          }
        }
      } catch {
        // Continuar hacia cooldown / red
      }

      if (
        lastBooksMapAttemptAt > 0 &&
        Date.now() - lastBooksMapAttemptAt < BOOKS_MAP_RETRY_COOLDOWN_MS
      ) {
        return buildDefaultMaps();
      }
    }

    lastBooksMapAttemptAt = Date.now();
    const maps = buildDefaultMaps();
    const allItems: unknown[] = [];
    const visited = new Set<string>();
    let nextUrl: string | null = `${BASE_URL}/books/`;
    let pages = 0;
    let reachedEnd = true;

    while (nextUrl && pages < MAX_BOOK_PAGES && !visited.has(nextUrl)) {
      visited.add(nextUrl);
      pages += 1;
      const res = await fetchJsonDetailed(nextUrl, { retriesLeft: 0 });
      if (!res.ok || !res.data) {
        devLog("[BibleAPI] /books/ fallo:", {
          url: nextUrl,
          page: pages,
          status: res.status,
          errorKind: res.errorKind,
          detail: res.detail,
        });
        reachedEnd = false;
        break;
      }
      const extracted = extractBooksArray(res.data);
      allItems.push(...extracted.items);
      nextUrl = extracted.nextUrl;
    }

    if (nextUrl && pages >= MAX_BOOK_PAGES) {
      reachedEnd = false;
    }

    const mappedCanonicalIds = new Set<string>();
    const appendAlternate = (canonicalId: string, cand: string) => {
      if (!cand || cand === maps.canonicalToApi[canonicalId]) return;
      const list = maps.canonicalToAlternates[canonicalId] ?? [];
      if (!list.includes(cand)) {
        list.push(cand);
        maps.canonicalToAlternates[canonicalId] = list;
      }
    };

    allItems.forEach((rawItem, idx) => {
      if (!rawItem || typeof rawItem !== "object") return;
      const item = rawItem as Record<string, unknown>;
      const idCandidates = extractUniqueStrings(item, [
        "id",
        "code",
        "codigo",
        "abbr",
        "abbrev",
        "abreviatura",
        "slug",
        "usfm",
        "key",
        "book_id",
      ]);
      const name = extractString(item, [
        "name",
        "nombre",
        "title",
        "titulo",
        "book_name",
        "bookName",
        "libro",
        "long_name",
        "short_name",
      ]);

      const primaryApiId = idCandidates[0] ?? "";
      if (!primaryApiId) return;

      let canonicalId = resolveCanonicalBookId(name, idCandidates);
      if (
        !canonicalId &&
        reachedEnd &&
        allItems.length === 66 &&
        BIBLE_BOOKS[idx]
      ) {
        canonicalId = BIBLE_BOOKS[idx].id;
      }

      if (canonicalId) {
        if (!mappedCanonicalIds.has(canonicalId)) {
          mappedCanonicalIds.add(canonicalId);
          maps.canonicalToApi[canonicalId] = primaryApiId;
          maps.canonicalToAlternates[canonicalId] = [];
          for (const cand of idCandidates.slice(1)) {
            appendAlternate(canonicalId, cand);
          }
        } else {
          for (const cand of idCandidates) {
            appendAlternate(canonicalId, cand);
          }
        }
        for (const cand of idCandidates) {
          const upper = cand.toUpperCase();
          if (!maps.apiToCanonical[upper]) {
            maps.apiToCanonical[upper] = canonicalId;
          }
        }
      }
    });

    maps.apiMappedCount = mappedCanonicalIds.size;
    maps.fetchedComplete = reachedEnd && maps.apiMappedCount >= 60;

    devLog("[BibleAPI] /books/ resumen:", {
      pages,
      totalItems: allItems.length,
      mappedCount: maps.apiMappedCount,
      complete: maps.fetchedComplete,
    });

    if (maps.fetchedComplete) {
      inMemoryBooksMap = maps;
      try {
        await AsyncStorage.setItem(
          BOOKS_MAP_CACHE_KEY,
          JSON.stringify({ ts: Date.now(), ...maps }),
        );
      } catch {
        // Ignorar fallo de caché
      }
    }

    return maps;
  })();

  try {
    return await pendingBooksMapPromise;
  } finally {
    pendingBooksMapPromise = null;
  }
}

let pendingVersionsPromise: Promise<BibleVersion[]> | null = null;

function extractVersionsArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];
  const obj = payload as Record<string, unknown>;
  for (const key of ["results", "versions", "versiones", "data"]) {
    if (Array.isArray(obj[key])) {
      return obj[key] as unknown[];
    }
  }
  return [];
}

export async function fetchBibleVersions(): Promise<BibleVersion[]> {
  if (pendingVersionsPromise) return pendingVersionsPromise;

  pendingVersionsPromise = (async () => {
    try {
      const raw = await AsyncStorage.getItem(VERSIONS_CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw) as {
          ts: number;
          versions: BibleVersion[];
        };
        if (
          Date.now() - cached.ts < VERSIONS_TTL_MS &&
          Array.isArray(cached.versions) &&
          cached.versions.length > 0
        ) {
          return cached.versions;
        }
      }
    } catch {
      // Seguir hacia la API
    }

    const res = await fetchJsonDetailed(`${BASE_URL}/versions/`, {
      retriesLeft: 0,
    });
    if (res.ok && res.data !== null) {
      const results = extractVersionsArray(res.data);
      const versions: BibleVersion[] = results
        .filter((item): item is Record<string, unknown> =>
          Boolean(item && typeof item === "object"),
        )
        .map((item) => {
          const id = extractString(item, ["id", "code", "slug"]);
          const name = extractString(item, ["name", "nombre", "title"]) || id;
          return {
            id,
            name,
            shortLabel: shortLabelForVersion(id, name),
          };
        })
        .filter((v) => v.id.length > 0);

      if (versions.length > 0) {
        try {
          await AsyncStorage.setItem(
            VERSIONS_CACHE_KEY,
            JSON.stringify({ ts: Date.now(), versions }),
          );
        } catch {
          // Ignorar fallo de caché
        }
        return versions;
      }
    } else if (!res.ok) {
      devLog("[BibleAPI] /versions/ fallo:", {
        status: res.status,
        errorKind: res.errorKind,
        detail: res.detail,
      });
    }

    return DEFAULT_VERSIONS;
  })();

  try {
    return await pendingVersionsPromise;
  } finally {
    pendingVersionsPromise = null;
  }
}

function getChapterCacheKey(
  version: string,
  bookId: string,
  chapter: number,
): string {
  return `${CHAPTER_CACHE_PREFIX}:${version.trim().toLowerCase()}:${bookId}:${chapter}`;
}

async function readCachedChapter(cacheKey: string): Promise<BibleVerse[] | null> {
  try {
    const raw = await AsyncStorage.getItem(cacheKey);
    if (!raw) return null;
    const cached = JSON.parse(raw) as BibleVerse[];
    if (Array.isArray(cached) && cached.length > 0) {
      return cached;
    }
  } catch {
    // Sin caché válido
  }
  return null;
}

interface ChapterAttemptResult {
  verses: BibleVerse[];
  gotAnyResponse: boolean;
  sawPrimary404: boolean;
  sawHttpClientError: boolean;
  fatalNetworkError: "network" | "timeout" | null;
}

async function tryFetchChapterForApiBookId(
  apiBookId: string,
  chapter: number,
  version: string,
): Promise<ChapterAttemptResult> {
  const encBook = encodeURIComponent(apiBookId);
  const encVersion = encodeURIComponent(version);
  const urls = [
    `${BASE_URL}/view/${encBook}/${chapter}/?v=${encVersion}`,
    `${BASE_URL}/books/${encBook}/${chapter}/?v=${encVersion}`,
  ];

  let gotAnyResponse = false;
  let sawPrimary404 = false;
  let sawHttpClientError = false;

  for (let i = 0; i < urls.length; i += 1) {
    const url = urls[i];
    const res = await fetchJsonDetailed(url, { retriesLeft: i === 0 ? 1 : 0 });
    if (res.ok && res.data !== null) {
      gotAnyResponse = true;
      const verses = parseVersesPayload(res.data);
      if (verses.length > 0) {
        return {
          verses,
          gotAnyResponse: true,
          sawPrimary404,
          sawHttpClientError,
          fatalNetworkError: null,
        };
      }
      devLog("[BibleAPI] respuesta sin versiculos:", {
        url,
        status: res.status,
      });
      continue;
    }

    if (res.errorKind === "timeout" || res.errorKind === "network") {
      devLog("[BibleAPI] corte por red/timeout:", {
        url,
        errorKind: res.errorKind,
        detail: res.detail,
      });
      return {
        verses: [],
        gotAnyResponse,
        sawPrimary404,
        sawHttpClientError,
        fatalNetworkError: res.errorKind,
      };
    }

    if (res.status === 404) {
      sawHttpClientError = true;
      if (i === 0) sawPrimary404 = true;
    } else if (res.status !== null && res.status >= 400 && res.status < 500) {
      sawHttpClientError = true;
    }

    devLog("[BibleAPI] capitulo fallo:", {
      url,
      status: res.status,
      errorKind: res.errorKind,
      detail: res.detail,
    });
  }

  return {
    verses: [],
    gotAnyResponse,
    sawPrimary404,
    sawHttpClientError,
    fatalNetworkError: null,
  };
}

const pendingChapterPromises = new Map<string, Promise<ChapterLoadResult>>();

export async function fetchBibleChapter(
  bookId: string,
  chapter: number,
  version: string,
  forceRefresh = false,
): Promise<ChapterLoadResult> {
  const cacheKey = getChapterCacheKey(version, bookId, chapter);
  const inFlightKey = `${cacheKey}:${forceRefresh ? "force" : "cache"}`;

  const existing = pendingChapterPromises.get(inFlightKey);
  if (existing) return existing;

  const task = (async (): Promise<ChapterLoadResult> => {
    if (!forceRefresh) {
      const cached = await readCachedChapter(cacheKey);
      if (cached) return { verses: cached, fromCache: true };
    }

    let maps = await getBooksIdMaps(false);
    const triedApiIds = new Set<string>();
    let gotAnyResponse = false;
    let sawPrimary404 = false;
    let sawHttpClientError = false;
    let fatalNetworkError: "network" | "timeout" | null = null;

    const candidateIds = [
      maps.canonicalToApi[bookId] ?? bookId,
      ...(maps.canonicalToAlternates[bookId] ?? []),
      bookId,
    ].filter(Boolean);

    let verses: BibleVerse[] = [];
    for (const apiBookId of candidateIds) {
      if (triedApiIds.has(apiBookId)) continue;
      triedApiIds.add(apiBookId);
      const attempt = await tryFetchChapterForApiBookId(
        apiBookId,
        chapter,
        version,
      );
      gotAnyResponse = gotAnyResponse || attempt.gotAnyResponse;
      sawPrimary404 = sawPrimary404 || attempt.sawPrimary404;
      sawHttpClientError = sawHttpClientError || attempt.sawHttpClientError;
      if (attempt.verses.length > 0) {
        verses = attempt.verses;
        break;
      }
      if (attempt.fatalNetworkError) {
        fatalNetworkError = attempt.fatalNetworkError;
        break;
      }
    }

    // Recarga /api/books/ una sola vez si la ruta principal devolvió 404
    if (verses.length === 0 && !fatalNetworkError && sawPrimary404) {
      const canRefreshMaps =
        Date.now() - lastBooksMapAttemptAt >= BOOKS_MAP_RETRY_COOLDOWN_MS;
      if (canRefreshMaps) {
        maps = await getBooksIdMaps(true);
        const refreshedCandidates = [
          maps.canonicalToApi[bookId] ?? bookId,
          ...(maps.canonicalToAlternates[bookId] ?? []),
        ].filter((id) => Boolean(id) && !triedApiIds.has(id));

        for (const apiBookId of refreshedCandidates) {
          triedApiIds.add(apiBookId);
          const attempt = await tryFetchChapterForApiBookId(
            apiBookId,
            chapter,
            version,
          );
          gotAnyResponse = gotAnyResponse || attempt.gotAnyResponse;
          sawHttpClientError = sawHttpClientError || attempt.sawHttpClientError;
          if (attempt.verses.length > 0) {
            verses = attempt.verses;
            break;
          }
          if (attempt.fatalNetworkError) {
            fatalNetworkError = attempt.fatalNetworkError;
            break;
          }
        }
      }
    }

    if (verses.length > 0) {
      try {
        await AsyncStorage.setItem(cacheKey, JSON.stringify(verses));
      } catch {
        // Ignorar fallo de caché
      }
      return { verses, fromCache: false };
    }

    // Fallback a caché si falló un refresco forzado
    const fallbackCached = await readCachedChapter(cacheKey);
    if (fallbackCached) return { verses: fallbackCached, fromCache: true };

    if (fatalNetworkError) {
      return {
        verses: [],
        fromCache: false,
        error: "network",
        errorKind: fatalNetworkError,
      };
    }

    if (gotAnyResponse || sawHttpClientError) {
      return {
        verses: [],
        fromCache: false,
        error: "empty",
        errorKind: gotAnyResponse ? "empty" : "http",
      };
    }

    return {
      verses: [],
      fromCache: false,
      error: "network",
      errorKind: "network",
    };
  })();

  pendingChapterPromises.set(inFlightKey, task);
  try {
    return await task;
  } finally {
    pendingChapterPromises.delete(inFlightKey);
  }
}

export async function fetchVerseComparison(
  bookId: string,
  chapter: number,
  verse: number,
  versions: BibleVersion[],
): Promise<Array<{ version: BibleVersion; text: string | null }>> {
  const maps = await getBooksIdMaps(false);
  const candidateIds = Array.from(
    new Set(
      [
        maps.canonicalToApi[bookId] ?? bookId,
        ...(maps.canonicalToAlternates[bookId] ?? []),
        bookId,
      ].filter(Boolean),
    ),
  );

  return Promise.all(
    versions.map(async (version) => {
      // 1. Aprovechar caché local del capítulo si ya existe
      const cached = await readCachedChapter(
        getChapterCacheKey(version.id, bookId, chapter),
      );
      if (cached) {
        const hit = cached.find((v) => v.number === verse);
        if (hit) return { version, text: hit.text };
      }

      // 2. Consultar API probando IDs alternativos, cortando ante red/timeout
      for (const apiBookId of candidateIds) {
        const res = await fetchJsonDetailed(
          `${BASE_URL}/view/${encodeURIComponent(apiBookId)}/${chapter}/${verse}/?v=${encodeURIComponent(
            version.id,
          )}`,
          { retriesLeft: 0 },
        );
        if (res.ok && res.data !== null) {
          const text = pickSingleVerseFromPayload(res.data, verse);
          if (text) return { version, text };
        }
        if (res.errorKind === "timeout" || res.errorKind === "network") {
          break;
        }
      }

      return { version, text: null };
    }),
  );
}

function extractRawBookIdentifier(obj: Record<string, unknown>): string {
  const candidates: unknown[] = [
    obj.book_id,
    obj.book_code,
    obj.book,
    obj.libro,
  ];
  for (const val of candidates) {
    if (typeof val === "string" && val.trim()) return val.trim();
    if (typeof val === "number" && Number.isFinite(val)) return String(val);
    if (val && typeof val === "object") {
      const nested = extractString(val as Record<string, unknown>, [
        "id",
        "code",
        "codigo",
        "slug",
        "usfm",
        "abbr",
        "abbrev",
        "name",
        "nombre",
        "title",
        "titulo",
      ]);
      if (nested) return nested;
    }
  }
  return "";
}

export async function searchBibleOnlineDetailed(
  query: string,
  version: string,
  signal?: AbortSignal,
): Promise<SearchBibleResult> {
  const trimmed = query.trim();
  if (trimmed.length < 3) return { hits: [], error: null };

  const maps = await getBooksIdMaps(false);
  const url = `${BASE_URL}/search/?q=${encodeURIComponent(trimmed)}&v=${encodeURIComponent(
    version,
  )}&t=0`;
  const res = await fetchJsonDetailed(url, { retriesLeft: 0, signal });
  if (!res.ok || res.data === null) {
    return { hits: [], error: res.errorKind };
  }

  const payload = res.data;
  let items: unknown[] = [];
  if (Array.isArray(payload)) {
    items = payload;
  } else if (typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    for (const key of ["results", "verses", "versiculos", "data"]) {
      if (Array.isArray(obj[key])) {
        items = obj[key] as unknown[];
        break;
      }
    }
  }

  const hits: SearchHit[] = [];
  items.slice(0, 60).forEach((raw, idx) => {
    if (!raw || typeof raw !== "object") return;
    const obj = raw as Record<string, unknown>;
    const text = extractText(obj);
    if (!text) return;

    const rawBook = extractRawBookIdentifier(obj);
    const bookId =
      maps.apiToCanonical[rawBook.trim().toUpperCase()] ??
      resolveCanonicalBookId(rawBook, []) ??
      "";
    const chapter = extractNumber(obj, ["chapter", "capitulo", "cap"]) ?? 0;
    const verse =
      extractNumber(obj, ["verse", "versiculo", "ver", "num", "number"]) ?? 1;

    if (!bookId || chapter <= 0) return;

    hits.push({
      key: `${bookId}:${chapter}:${verse}:${idx}`,
      bookId,
      chapter,
      verse,
      text,
    });
  });

  return { hits, error: null };
}

export async function searchBibleOnline(
  query: string,
  version: string,
  signal?: AbortSignal,
): Promise<SearchHit[]> {
  const result = await searchBibleOnlineDetailed(query, version, signal);
  return result.hits;
}