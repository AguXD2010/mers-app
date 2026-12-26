import AsyncStorage from "@react-native-async-storage/async-storage";
import type { LanguageCode } from "../i18n/translations";

const BASE_URL = "https://esbiblia.net/api";
const FETCH_TIMEOUT_MS = 12000;
const VERSIONS_CACHE_KEY = "mers_bible_versions_v1";
const BOOKS_MAP_CACHE_KEY = "mers_bible_books_map_v2";
const CHAPTER_CACHE_PREFIX = "mers_bible_ch_v1";
const VERSIONS_TTL_MS = 24 * 60 * 60 * 1000;
const BOOKS_MAP_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const BOOKS_MAP_RETRY_COOLDOWN_MS = 15000;
const MAX_BOOK_PAGES = 10;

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

export interface ChapterLoadResult {
  verses: BibleVerse[];
  fromCache: boolean;
  error?: "network" | "empty";
}

export interface SearchHit {
  key: string;
  bookId: string;
  chapter: number;
  verse: number;
  text: string;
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

interface FetchJsonResult {
  ok: boolean;
  status: number | null;
  data: unknown | null;
  errorKind: "http" | "timeout" | "network" | "parse" | null;
  detail?: string;
}

interface BooksIdMaps {
  canonicalToApi: Record<string, string>;
  canonicalToAlternates: Record<string, string[]>;
  apiToCanonical: Record<string, string>;
  fetchedComplete: boolean;
  apiMappedCount: number;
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

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[ªº.]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanBookNameForMatch(raw: string): string {
  return normalizeText(raw)
    .replace(/\([^)]*\)/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(
      /^(?:primera|primer|1ra|1a|1era|1er|1o)\s+(?:(?:de|del|carta\s+a\s+(?:los?\s+|la\s+)?|epistola\s+a\s+(?:los?\s+|la\s+)?)\s*)?/,
      "1 ",
    )
    .replace(
      /^(?:segunda|segundo|2da|2a|2da|2do|2o)\s+(?:(?:de|del|carta\s+a\s+(?:los?\s+|la\s+)?|epistola\s+a\s+(?:los?\s+|la\s+)?)\s*)?/,
      "2 ",
    )
    .replace(
      /^(?:tercera|tercer|3ra|3a|3era|3er|3o)\s+(?:(?:de|del|carta\s+a\s+(?:los?\s+|la\s+)?|epistola\s+a\s+(?:los?\s+|la\s+)?)\s*)?/,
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
  ["1sam", "1SA"],
  ["1 sam", "1SA"],
  ["2sm", "2SA"],
  ["2sam", "2SA"],
  ["2 sam", "2SA"],
  ["1re", "1KI"],
  ["1rey", "1KI"],
  ["1 re", "1KI"],
  ["1 rey", "1KI"],
  ["2re", "2KI"],
  ["2rey", "2KI"],
  ["2 re", "2KI"],
  ["2 rey", "2KI"],
  ["1cr", "1CH"],
  ["1cron", "1CH"],
  ["1 cr", "1CH"],
  ["1 cron", "1CH"],
  ["2cr", "2CH"],
  ["2cron", "2CH"],
  ["2 cr", "2CH"],
  ["2 cron", "2CH"],
  ["esd", "EZR"],
  ["ezr", "EZR"],
  ["neh", "NEH"],
  ["ne", "NEH"],
  ["est", "EST"],
  ["jb", "JOB"],
  ["sal", "PSA"],
  ["salmo", "PSA"],
  ["salmos", "PSA"],
  ["ps", "PSA"],
  ["psalm", "PSA"],
  ["pr", "PRO"],
  ["prov", "PRO"],
  ["prv", "PRO"],
  ["proverbio", "PRO"],
  ["ec", "ECC"],
  ["ecl", "ECC"],
  ["eccl", "ECC"],
  ["cnt", "SNG"],
  ["cant", "SNG"],
  ["cantar", "SNG"],
  ["cantar de los cantares", "SNG"],
  ["cantares de salomon", "SNG"],
  ["isa", "ISA"],
  ["jr", "JER"],
  ["jer", "JER"],
  ["lm", "LAM"],
  ["lam", "LAM"],
  ["ez", "EZK"],
  ["eze", "EZK"],
  ["ezeq", "EZK"],
  ["dn", "DAN"],
  ["dan", "DAN"],
  ["os", "HOS"],
  ["hos", "HOS"],
  ["jl", "JOL"],
  ["jol", "JOL"],
  ["amo", "AMO"],
  ["abd", "OBA"],
  ["oba", "OBA"],
  ["jon", "JON"],
  ["miq", "MIC"],
  ["mic", "MIC"],
  ["nah", "NAM"],
  ["nam", "NAM"],
  ["hab", "HAB"],
  ["sof", "ZEP"],
  ["zep", "ZEP"],
  ["hag", "HAG"],
  ["zac", "ZEC"],
  ["zec", "ZEC"],
  ["mal", "MAL"],
  ["mt", "MAT"],
  ["mat", "MAT"],
  ["mc", "MRK"],
  ["mar", "MRK"],
  ["mrk", "MRK"],
  ["lc", "LUK"],
  ["luc", "LUK"],
  ["luk", "LUK"],
  ["jn", "JHN"],
  ["jhn", "JHN"],
  ["hch", "ACT"],
  ["hech", "ACT"],
  ["hechos de los apostoles", "ACT"],
  ["rm", "ROM"],
  ["rom", "ROM"],
  ["1co", "1CO"],
  ["1cor", "1CO"],
  ["1 cor", "1CO"],
  ["2co", "2CO"],
  ["2cor", "2CO"],
  ["2 cor", "2CO"],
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
  ["2ts", "2TH"],
  ["2tes", "2TH"],
  ["2 tes", "2TH"],
  ["2th", "2TH"],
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
  ["heb", "HEB"],
  ["stg", "JAS"],
  ["stgo", "JAS"],
  ["sant", "JAS"],
  ["jas", "JAS"],
  ["1pe", "1PE"],
  ["1ped", "1PE"],
  ["1 ped", "1PE"],
  ["2pe", "2PE"],
  ["2ped", "2PE"],
  ["2 ped", "2PE"],
  ["1jn", "1JN"],
  ["1 jn", "1JN"],
  ["2jn", "2JN"],
  ["2 jn", "2JN"],
  ["3jn", "3JN"],
  ["3 jn", "3JN"],
  ["jud", "JUD"],
  ["jds", "JUD"],
  ["ap", "REV"],
  ["apc", "REV"],
  ["apoc", "REV"],
  ["apocalipsis de juan", "REV"],
  ["apocalipsis de san juan", "REV"],
];

const BOOK_ALIAS_MAP = new Map<string, string>();
for (const book of BIBLE_BOOKS) {
  BOOK_ALIAS_MAP.set(normalizeText(book.id), book.id);
  BOOK_ALIAS_MAP.set(normalizeText(book.names.es), book.id);
  BOOK_ALIAS_MAP.set(normalizeText(book.names.en), book.id);
  BOOK_ALIAS_MAP.set(normalizeText(book.names.pt), book.id);
  BOOK_ALIAS_MAP.set(normalizeText(book.names.fr), book.id);
}
for (const [alias, id] of EXTRA_BOOK_ALIASES) {
  BOOK_ALIAS_MAP.set(normalizeText(alias), id);
}

function resolveCanonicalBookId(
  nameCandidate: string,
  codeCandidates: string[],
): string | undefined {
  if (nameCandidate) {
    const direct = BOOK_ALIAS_MAP.get(normalizeText(nameCandidate));
    if (direct) return direct;
    const cleaned = BOOK_ALIAS_MAP.get(cleanBookNameForMatch(nameCandidate));
    if (cleaned) return cleaned;
  }
  for (const code of codeCandidates) {
    const direct = BOOK_ALIAS_MAP.get(normalizeText(code));
    if (direct) return direct;
    const compact = BOOK_ALIAS_MAP.get(normalizeText(code).replace(/\s+/g, ""));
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

export function resolveReferenceToTarget(
  reference: string,
): { bookId: string; chapter: number; verse: number } | null {
  const match = reference
    .trim()
    .match(/^([1-3]?\s*[a-zA-ZÁÉÍÓÚÜÑáéíóúüñ. ]+?)\s+(\d+)(?::(\d+))?/);
  if (!match) return null;
  const bookId = resolveCanonicalBookId(match[1], []);
  if (!bookId) return null;
  return {
    bookId,
    chapter: Math.max(1, Number(match[2])),
    verse: match[3] ? Math.max(1, Number(match[3])) : 1,
  };
}

function cleanVerseText(raw: string): string {
  return raw
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function shortLabelForVersion(id: string, name: string): string {
  const lowerId = id.toLowerCase();
  if (lowerId === "rvr") return "RVR 1960";
  if (lowerId === "jer") return "JER";
  if (id.length <= 8) return id.toUpperCase();
  return name.slice(0, 10).toUpperCase();
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJsonDetailed(
  url: string,
  retriesLeft = 1,
): Promise<FetchJsonResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  let result: FetchJsonResult;
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });

    const rawText = await res.text();
    if (!res.ok) {
      result = {
        ok: false,
        status: res.status,
        data: null,
        errorKind: "http",
        detail: rawText.slice(0, 140),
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
    const isAbort = err instanceof Error && err.name === "AbortError";
    result = {
      ok: false,
      status: null,
      data: null,
      errorKind: isAbort ? "timeout" : "network",
      detail: err instanceof Error ? err.message : String(err),
    };
  } finally {
    clearTimeout(timeout);
  }

  // Reintenta una vez ante fallos temporales (timeout, red o 429/5xx), nunca ante 404
  const retryable =
    result.errorKind === "timeout" ||
    result.errorKind === "network" ||
    result.status === 429 ||
    (result.status !== null && result.status >= 500);

  if (!result.ok && retryable && retriesLeft > 0) {
    await waitMs(result.status === 429 ? 1200 : 500);
    return fetchJsonDetailed(url, retriesLeft - 1);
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
    "versiculo",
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
    if (typeof val === "number" && Number.isFinite(val) && val > 0)
      return Math.floor(val);
    if (typeof val === "string") {
      const num = Number(val.trim());
      if (Number.isFinite(num) && num > 0) return Math.floor(num);
    }
  }
  return null;
}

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
        const directNum =
          extractNumber(obj, [
            "verse",
            "versiculo",
            "number",
            "num",
            "verse_number",
            "id",
          ]) ?? 1;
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
  list.forEach((item, idx) => {
    if (typeof item === "string") {
      const cleaned = cleanVerseText(item);
      if (cleaned) parsed.push({ number: idx + 1, text: cleaned });
      return;
    }
    if (!item || typeof item !== "object") return;
    const obj = item as Record<string, unknown>;
    const text = extractText(obj);
    if (!text) return;
    const num =
      extractNumber(obj, [
        "verse",
        "versiculo",
        "number",
        "num",
        "verse_number",
      ]) ?? idx + 1;
    parsed.push({ number: num, text });
  });

  // Ordenar y deduplicar por número
  const dedup = new Map<number, string>();
  for (const v of parsed) {
    if (!dedup.has(v.number)) dedup.set(v.number, v.text);
  }
  return Array.from(dedup.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([number, text]) => ({ number, text }));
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

  if (
    !forceRefresh &&
    Date.now() - lastBooksMapAttemptAt < BOOKS_MAP_RETRY_COOLDOWN_MS &&
    inMemoryBooksMap
  ) {
    return inMemoryBooksMap;
  }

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
        // Continuar hacia red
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
      const res = await fetchJsonDetailed(nextUrl);
      if (!res.ok || !res.data) {
        console.log("[BibleAPI] /books/ fallo:", {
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
        mappedCanonicalIds.add(canonicalId);
        maps.canonicalToApi[canonicalId] = primaryApiId;
        maps.canonicalToAlternates[canonicalId] = idCandidates.slice(1);
        for (const cand of idCandidates) {
          maps.apiToCanonical[cand.toUpperCase()] = canonicalId;
        }
      }
    });

    maps.apiMappedCount = mappedCanonicalIds.size;
    maps.fetchedComplete = reachedEnd && maps.apiMappedCount >= 60;

    console.log("[BibleAPI] /books/ resumen:", {
      pages,
      totalItems: allItems.length,
      mappedCount: maps.apiMappedCount,
      complete: maps.fetchedComplete,
      phpMappedTo: maps.canonicalToApi.PHP,
      phpAlternates: maps.canonicalToAlternates.PHP ?? [],
      sample: allItems.slice(0, 3),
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

export async function fetchBibleVersions(): Promise<BibleVersion[]> {
  try {
    const raw = await AsyncStorage.getItem(VERSIONS_CACHE_KEY);
    if (raw) {
      const cached = JSON.parse(raw) as {
        ts: number;
        versions: BibleVersion[];
      };
      if (
        Date.now() - cached.ts < VERSIONS_TTL_MS &&
        cached.versions.length > 0
      ) {
        return cached.versions;
      }
    }
  } catch {
    // Seguir hacia la API
  }

  const res = await fetchJsonDetailed(`${BASE_URL}/versions/`);
  if (res.ok && res.data && typeof res.data === "object") {
    const results = (res.data as Record<string, unknown>).results;
    if (Array.isArray(results)) {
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
    }
  } else if (!res.ok) {
    console.log("[BibleAPI] /versions/ fallo:", {
      status: res.status,
      errorKind: res.errorKind,
      detail: res.detail,
    });
  }

  return DEFAULT_VERSIONS;
}

function getChapterCacheKey(
  version: string,
  bookId: string,
  chapter: number,
): string {
  return `${CHAPTER_CACHE_PREFIX}:${version}:${bookId}:${chapter}`;
}

async function tryFetchChapterForApiBookId(
  apiBookId: string,
  chapter: number,
  version: string,
): Promise<{ verses: BibleVerse[]; gotAnyResponse: boolean; saw404: boolean }> {
  const encBook = encodeURIComponent(apiBookId);
  const encVersion = encodeURIComponent(version);
  const urls = [
    `${BASE_URL}/view/${encBook}/${chapter}/?v=${encVersion}`,
    `${BASE_URL}/books/${encBook}/${chapter}/?v=${encVersion}`,
  ];

  let gotAnyResponse = false;
  let saw404 = false;

  for (const url of urls) {
    const res = await fetchJsonDetailed(url);
    if (res.ok && res.data !== null) {
      gotAnyResponse = true;
      const verses = parseVersesPayload(res.data);
      if (verses.length > 0) {
        return { verses, gotAnyResponse: true, saw404 };
      }
      console.log("[BibleAPI] respuesta sin versiculos:", {
        url,
        status: res.status,
        keys:
          typeof res.data === "object" && res.data !== null
            ? Object.keys(res.data as Record<string, unknown>).slice(0, 8)
            : typeof res.data,
      });
    } else {
      if (res.status === 404) saw404 = true;
      console.log("[BibleAPI] capitulo fallo:", {
        url,
        status: res.status,
        errorKind: res.errorKind,
        detail: res.detail,
      });
    }
  }

  return { verses: [], gotAnyResponse, saw404 };
}

export async function fetchBibleChapter(
  bookId: string,
  chapter: number,
  version: string,
  forceRefresh = false,
): Promise<ChapterLoadResult> {
  const cacheKey = getChapterCacheKey(version, bookId, chapter);

  if (!forceRefresh) {
    try {
      const raw = await AsyncStorage.getItem(cacheKey);
      if (raw) {
        const cached = JSON.parse(raw) as BibleVerse[];
        if (Array.isArray(cached) && cached.length > 0) {
          return { verses: cached, fromCache: true };
        }
      }
    } catch {
      // Continuar a red
    }
  }

  let maps = await getBooksIdMaps(false);
  const triedApiIds = new Set<string>();
  let gotAnyResponse = false;
  let saw404 = false;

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
    saw404 = saw404 || attempt.saw404;
    if (attempt.verses.length > 0) {
      verses = attempt.verses;
      break;
    }
  }

  // Si dio 404 y el mapa venía de caché o estaba incompleto, recarga /api/books/ una vez
  if (verses.length === 0 && saw404) {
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
        if (attempt.verses.length > 0) {
          verses = attempt.verses;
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
  try {
    const raw = await AsyncStorage.getItem(cacheKey);
    if (raw) {
      const cached = JSON.parse(raw) as BibleVerse[];
      if (Array.isArray(cached) && cached.length > 0) {
        return { verses: cached, fromCache: true };
      }
    }
  } catch {
    // Sin caché
  }

  return {
    verses: [],
    fromCache: false,
    error: gotAnyResponse ? "empty" : "network",
  };
}

export async function fetchVerseComparison(
  bookId: string,
  chapter: number,
  verse: number,
  versions: BibleVersion[],
): Promise<Array<{ version: BibleVersion; text: string | null }>> {
  const maps = await getBooksIdMaps();
  const apiBookId = maps.canonicalToApi[bookId] ?? bookId;

  return Promise.all(
    versions.map(async (version) => {
      const res = await fetchJsonDetailed(
        `${BASE_URL}/view/${encodeURIComponent(apiBookId)}/${chapter}/${verse}/?v=${encodeURIComponent(
          version.id,
        )}`,
      );
      const parsed = res.ok ? parseVersesPayload(res.data) : [];
      const exact = parsed.find((v) => v.number === verse) ?? parsed[0];
      return {
        version,
        text: exact?.text ?? null,
      };
    }),
  );
}

export async function searchBibleOnline(
  query: string,
  version: string,
): Promise<SearchHit[]> {
  const trimmed = query.trim();
  if (trimmed.length < 3) return [];

  const maps = await getBooksIdMaps();
  const url = `${BASE_URL}/search/?q=${encodeURIComponent(trimmed)}&v=${encodeURIComponent(
    version,
  )}&t=0`;
  const res = await fetchJsonDetailed(url);
  if (!res.ok || !res.data) return [];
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

    const rawBook =
      (typeof obj.book_id === "string" && obj.book_id) ||
      (typeof obj.book_code === "string" && obj.book_code) ||
      (typeof obj.book === "string" && obj.book) ||
      (typeof obj.libro === "string" && obj.libro) ||
      (typeof obj.book === "object" &&
        obj.book !== null &&
        typeof (obj.book as Record<string, unknown>).id === "string" &&
        ((obj.book as Record<string, unknown>).id as string)) ||
      "";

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

  return hits;
}
