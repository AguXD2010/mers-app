import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BibleBookInfoModal } from '../components/BibleBookInfoModal';
import {
  FadeSlideIn,
  GlassAmbientOrbs,
  GlassCard,
  GlassSheet,
  ScalePressable,
  getFloatingTabClearance,
  isDarkColor,
  withAlpha,
} from '../components/MersMotion';
import { useMers } from '../context/MersContext';
import { getRvr1960ReadUrl } from '../data/mersData';
import type { LanguageCode } from '../i18n/translations';
import {
  BIBLE_BOOKS,
  DEFAULT_VERSIONS,
  READING_PLANS,
  fetchBibleChapter,
  fetchBibleVersions,
  fetchVerseComparison,
  findBibleBook,
  getAdjacentChapter,
  getBookName,
  resolveReferenceToTarget,
  searchBibleOnline,
  type BibleBook,
  type BibleVerse,
  type BibleVersion,
  type SearchHit,
} from '../services/bibleReaderService';
import {
  HIGHLIGHT_BY_ID,
  HIGHLIGHT_COLORS,
  useBibleUserStore,
  verseKey,
  type HighlightColor,
} from '../services/bibleUserStore';

type LibraryTab = 'highlights' | 'bookmarks' | 'notes' | 'history';

type ScrollableRef = {
  scrollTo?: (opts: { y: number; animated?: boolean }) => void;
};

const COPY: Record<
  LanguageCode,
  {
    headerTitle: string;
    oldTestament: string;
    newTestament: string;
    searchBook: string;
    chooseChapter: string;
    chooseVersion: string;
    versionHint: string;
    dailyJump: string;
    bookInfo: string;
    streakDays: (n: number) => string;
    offlineBadge: string;
    spanishOnlyNotice: string;
    prevChapter: string;
    nextChapter: string;
    loadingChapter: string;
    errorNetwork: string;
    errorEmpty: string;
    retry: string;
    openWeb: string;
    focusMode: string;
    exitFocus: string;
    selectedCount: (n: number) => string;
    bookmark: string;
    note: string;
    compare: string;
    card: string;
    share: string;
    shareError: string;
    searchTitle: string;
    searchPlaceholder: string;
    searchMinChars: string;
    searchBtn: string;
    recentSearches: string;
    clear: string;
    noResults: string;
    libraryTitle: string;
    tabHighlights: string;
    tabBookmarks: string;
    tabNotes: string;
    tabHistory: string;
    emptyHighlights: string;
    emptyBookmarks: string;
    emptyNotes: string;
    emptyHistory: string;
    plansTitle: string;
    plansReadBtn: string;
    plansProgress: (done: number, total: number) => string;
    dayLabel: (d: number) => string;
    settingsTitle: string;
    fontSize: string;
    lineSpacing: string;
    spacingCompact: string;
    spacingNormal: string;
    spacingRelaxed: string;
    fontStyle: string;
    fontSans: string;
    fontSerif: string;
    showNumbers: string;
    versePerLine: string;
    noteTitle: string;
    notePlaceholder: string;
    save: string;
    delete: string;
    compareTitle: string;
    compareUnavailable: string;
    cardTitle: string;
    cardHint: string;
    close: string;
    versesCount: (n: number) => string;
  }
> = {
  es: {
    headerTitle: 'Biblia',
    oldTestament: 'Antiguo',
    newTestament: 'Nuevo',
    searchBook: 'Buscar libro…',
    chooseChapter: 'Elige capítulo',
    chooseVersion: 'Versión de la Biblia',
    versionHint: 'Disponibles vía esBiblia.net',
    dailyJump: 'Pasaje de hoy',
    bookInfo: 'Ficha del libro',
    streakDays: (n) => `${n} ${n === 1 ? 'día' : 'días'}`,
    offlineBadge: 'Caché offline',
    spanishOnlyNotice: 'Texto disponible en español (esBiblia.net).',
    prevChapter: 'Anterior',
    nextChapter: 'Siguiente',
    loadingChapter: 'Cargando capítulo…',
    errorNetwork: 'Sin conexión con esBiblia.net o tiempo de espera agotado.',
    errorEmpty: 'No se encontraron versículos para este capítulo en la API.',
    retry: 'Reintentar',
    openWeb: 'Leer en web',
    focusMode: 'Modo lectura',
    exitFocus: 'Mostrar controles',
    selectedCount: (n) => `${n} ${n === 1 ? 'versículo' : 'versículos'}`,
    bookmark: 'Guardar',
    note: 'Nota',
    compare: 'Comparar',
    card: 'Tarjeta',
    share: 'Compartir',
    shareError: 'No se pudo abrir el menú para compartir.',
    searchTitle: 'Buscar en la Biblia',
    searchPlaceholder: 'Ej: amor, fe, pastor…',
    searchMinChars: 'Escribe al menos 3 caracteres.',
    searchBtn: 'Buscar',
    recentSearches: 'Recientes',
    clear: 'Limpiar',
    noResults: 'Sin resultados para esta búsqueda.',
    libraryTitle: 'Mi Biblia',
    tabHighlights: 'Resaltados',
    tabBookmarks: 'Marcadores',
    tabNotes: 'Notas',
    tabHistory: 'Historial',
    emptyHighlights: 'Toca un versículo para resaltarlo.',
    emptyBookmarks: 'Aún no guardas marcadores.',
    emptyNotes: 'Todavía no tienes notas personales.',
    emptyHistory: 'Aquí aparecerán tus capítulos leídos.',
    plansTitle: 'Planes de lectura',
    plansReadBtn: 'Leer',
    plansProgress: (done, total) => `${done} / ${total} días`,
    dayLabel: (d) => `Día ${d}`,
    settingsTitle: 'Ajustes de lectura',
    fontSize: 'Tamaño de letra',
    lineSpacing: 'Interlineado',
    spacingCompact: 'Compacto',
    spacingNormal: 'Normal',
    spacingRelaxed: 'Amplio',
    fontStyle: 'Tipografía',
    fontSans: 'Moderna',
    fontSerif: 'Clásica',
    showNumbers: 'Números de versículo',
    versePerLine: 'Un versículo por línea',
    noteTitle: 'Nota personal',
    notePlaceholder: 'Escribe tu reflexión o estudio…',
    save: 'Guardar',
    delete: 'Eliminar',
    compareTitle: 'Comparar versiones',
    compareUnavailable: 'No disponible en esta versión.',
    cardTitle: 'Tarjeta del versículo',
    cardHint: 'Toma captura para compartir como imagen o envía el texto.',
    close: 'Cerrar',
    versesCount: (n) => `${n} versículos`,
  },
  en: {
    headerTitle: 'Bible',
    oldTestament: 'Old',
    newTestament: 'New',
    searchBook: 'Find book…',
    chooseChapter: 'Choose chapter',
    chooseVersion: 'Bible version',
    versionHint: 'Available via esBiblia.net',
    dailyJump: "Today's reading",
    bookInfo: 'Book info',
    streakDays: (n) => `${n} ${n === 1 ? 'day' : 'days'}`,
    offlineBadge: 'Offline cache',
    spanishOnlyNotice: 'esBiblia.net currently returns Spanish Bible text only.',
    prevChapter: 'Previous',
    nextChapter: 'Next',
    loadingChapter: 'Loading chapter…',
    errorNetwork: 'Could not reach esBiblia.net or request timed out.',
    errorEmpty: 'No verses returned for this chapter.',
    retry: 'Retry',
    openWeb: 'Read on web',
    focusMode: 'Focus mode',
    exitFocus: 'Show controls',
    selectedCount: (n) => `${n} ${n === 1 ? 'verse' : 'verses'}`,
    bookmark: 'Save',
    note: 'Note',
    compare: 'Compare',
    card: 'Card',
    share: 'Share',
    shareError: 'Could not open the share menu.',
    searchTitle: 'Search the Bible',
    searchPlaceholder: 'Ex: amor, fe, paz…',
    searchMinChars: 'Type at least 3 characters.',
    searchBtn: 'Search',
    recentSearches: 'Recent',
    clear: 'Clear',
    noResults: 'No matching verses found.',
    libraryTitle: 'My Bible',
    tabHighlights: 'Highlights',
    tabBookmarks: 'Bookmarks',
    tabNotes: 'Notes',
    tabHistory: 'History',
    emptyHighlights: 'Tap a verse to highlight it.',
    emptyBookmarks: 'No bookmarks yet.',
    emptyNotes: 'No personal notes yet.',
    emptyHistory: 'Your reading history will show here.',
    plansTitle: 'Reading plans',
    plansReadBtn: 'Read',
    plansProgress: (done, total) => `${done} / ${total} days`,
    dayLabel: (d) => `Day ${d}`,
    settingsTitle: 'Reading settings',
    fontSize: 'Font size',
    lineSpacing: 'Line spacing',
    spacingCompact: 'Compact',
    spacingNormal: 'Normal',
    spacingRelaxed: 'Relaxed',
    fontStyle: 'Font style',
    fontSans: 'Sans',
    fontSerif: 'Serif',
    showNumbers: 'Verse numbers',
    versePerLine: 'One verse per line',
    noteTitle: 'Personal note',
    notePlaceholder: 'Write your reflection or study note…',
    save: 'Save',
    delete: 'Delete',
    compareTitle: 'Compare versions',
    compareUnavailable: 'Unavailable in this version.',
    cardTitle: 'Verse card',
    cardHint: 'Take a screenshot to share as an image or share the text.',
    close: 'Close',
    versesCount: (n) => `${n} verses`,
  },
  pt: {
    headerTitle: 'Bíblia',
    oldTestament: 'Antigo',
    newTestament: 'Novo',
    searchBook: 'Buscar livro…',
    chooseChapter: 'Escolher capítulo',
    chooseVersion: 'Versão da Bíblia',
    versionHint: 'Disponíveis via esBiblia.net',
    dailyJump: 'Leitura de hoje',
    bookInfo: 'Ficha do livro',
    streakDays: (n) => `${n} ${n === 1 ? 'dia' : 'dias'}`,
    offlineBadge: 'Cache offline',
    spanishOnlyNotice: 'A API esBiblia.net retorna texto bíblico apenas em espanhol.',
    prevChapter: 'Anterior',
    nextChapter: 'Próximo',
    loadingChapter: 'Carregando capítulo…',
    errorNetwork: 'Sem conexão com esBiblia.net.',
    errorEmpty: 'Nenhum versículo encontrado para este capítulo.',
    retry: 'Tentar novamente',
    openWeb: 'Ler na web',
    focusMode: 'Modo leitura',
    exitFocus: 'Mostrar controles',
    selectedCount: (n) => `${n} ${n === 1 ? 'versículo' : 'versículos'}`,
    bookmark: 'Salvar',
    note: 'Nota',
    compare: 'Comparar',
    card: 'Cartão',
    share: 'Compartilhar',
    shareError: 'Não foi possível abrir o menu de compartilhamento.',
    searchTitle: 'Buscar na Bíblia',
    searchPlaceholder: 'Ex: amor, fe, paz…',
    searchMinChars: 'Digite ao menos 3 caracteres.',
    searchBtn: 'Buscar',
    recentSearches: 'Recentes',
    clear: 'Limpar',
    noResults: 'Nenhum resultado encontrado.',
    libraryTitle: 'Minha Bíblia',
    tabHighlights: 'Destaques',
    tabBookmarks: 'Marcadores',
    tabNotes: 'Notas',
    tabHistory: 'Histórico',
    emptyHighlights: 'Toque em um versículo para destacar.',
    emptyBookmarks: 'Nenhum marcador salvo.',
    emptyNotes: 'Nenhuma nota pessoal ainda.',
    emptyHistory: 'Seu histórico aparecerá aqui.',
    plansTitle: 'Planos de leitura',
    plansReadBtn: 'Ler',
    plansProgress: (done, total) => `${done} / ${total} dias`,
    dayLabel: (d) => `Dia ${d}`,
    settingsTitle: 'Ajustes de leitura',
    fontSize: 'Tamanho da fonte',
    lineSpacing: 'Espaçamento',
    spacingCompact: 'Compacto',
    spacingNormal: 'Normal',
    spacingRelaxed: 'Amplo',
    fontStyle: 'Tipografia',
    fontSans: 'Moderna',
    fontSerif: 'Clássica',
    showNumbers: 'Números dos versículos',
    versePerLine: 'Um versículo por linha',
    noteTitle: 'Nota pessoal',
    notePlaceholder: 'Escreva sua reflexão…',
    save: 'Salvar',
    delete: 'Excluir',
    compareTitle: 'Comparar versões',
    compareUnavailable: 'Indisponível nesta versão.',
    cardTitle: 'Cartão do versículo',
    cardHint: 'Tire captura para compartilhar como imagem ou envie o texto.',
    close: 'Fechar',
    versesCount: (n) => `${n} versículos`,
  },
  fr: {
    headerTitle: 'Bible',
    oldTestament: 'Ancien',
    newTestament: 'Nouveau',
    searchBook: 'Chercher un livre…',
    chooseChapter: 'Choisir le chapitre',
    chooseVersion: 'Version de la Bible',
    versionHint: 'Disponibles via esBiblia.net',
    dailyJump: 'Lecture du jour',
    bookInfo: 'Fiche du livre',
    streakDays: (n) => `${n} ${n === 1 ? 'jour' : 'jours'}`,
    offlineBadge: 'Cache hors ligne',
    spanishOnlyNotice: 'esBiblia.net fournit actuellement le texte en espagnol uniquement.',
    prevChapter: 'Précédent',
    nextChapter: 'Suivant',
    loadingChapter: 'Chargement du chapitre…',
    errorNetwork: 'Connexion impossible avec esBiblia.net.',
    errorEmpty: 'Aucun verset trouvé pour ce chapitre.',
    retry: 'Réessayer',
    openWeb: 'Lire sur le web',
    focusMode: 'Mode lecture',
    exitFocus: 'Afficher les contrôles',
    selectedCount: (n) => `${n} ${n === 1 ? 'verset' : 'versets'}`,
    bookmark: 'Enregistrer',
    note: 'Note',
    compare: 'Comparer',
    card: 'Carte',
    share: 'Partager',
    shareError: 'Impossible d’ouvrir le menu de partage.',
    searchTitle: 'Rechercher dans la Bible',
    searchPlaceholder: 'Ex : amor, fe, paz…',
    searchMinChars: 'Saisissez au moins 3 caractères.',
    searchBtn: 'Chercher',
    recentSearches: 'Récents',
    clear: 'Effacer',
    noResults: 'Aucun résultat trouvé.',
    libraryTitle: 'Ma Bible',
    tabHighlights: 'Surlignages',
    tabBookmarks: 'Favoris',
    tabNotes: 'Notes',
    tabHistory: 'Historique',
    emptyHighlights: 'Touchez un verset pour le surligner.',
    emptyBookmarks: 'Aucun favori pour le moment.',
    emptyNotes: 'Aucune note personnelle.',
    emptyHistory: 'Votre historique apparaîtra ici.',
    plansTitle: 'Plans de lecture',
    plansReadBtn: 'Lire',
    plansProgress: (done, total) => `${done} / ${total} jours`,
    dayLabel: (d) => `Jour ${d}`,
    settingsTitle: 'Paramètres de lecture',
    fontSize: 'Taille du texte',
    lineSpacing: 'Interligne',
    spacingCompact: 'Compact',
    spacingNormal: 'Normal',
    spacingRelaxed: 'Large',
    fontStyle: 'Police',
    fontSans: 'Sans',
    fontSerif: 'Serif',
    showNumbers: 'Numéros de verset',
    versePerLine: 'Un verset par ligne',
    noteTitle: 'Note personnelle',
    notePlaceholder: 'Écrivez votre réflexion…',
    save: 'Enregistrer',
    delete: 'Supprimer',
    compareTitle: 'Comparer les versions',
    compareUnavailable: 'Indisponible dans cette version.',
    cardTitle: 'Carte du verset',
    cardHint: 'Faites une capture pour partager en image ou partagez le texte.',
    close: 'Fermer',
    versesCount: (n) => `${n} versets`,
  },
};

const EASTER_EGG_COPY: Record<
  LanguageCode,
  {
    eyebrow: string;
    title: string;
    verseRef: string;
    verseText: string;
    legacyLabel: string;
    fatherQuote: string;
    thanksLabel: string;
    thanksBody: string;
    closing: string;
    credit: string;
    close: string;
  }
> = {
  es: {
    eyebrow: 'Agradecimientos especiales',
    title: 'Lo que se queda',
    verseRef: 'Mateo 7:7',
    verseText: '“Buscad, y hallaréis.”',
    legacyLabel: 'Palabra de Genaro Quinteros',
    fatherQuote:
      '“En el Libro Santo se busca la vida y el propósito; ese es el legado que permanece.”',
    thanksLabel: 'Gracias',
    thanksBody:
      'Él me enseñó a mirar con calma, a volver a lo esencial y a sostener lo que importa cuando todo cambia.',
    closing: 'Con gratitud que no se apaga.',
    credit: 'Agustín Q. (Piru) · Desarrollador',
    close: 'Cerrar',
  },
  en: {
    eyebrow: 'Special thanks',
    title: 'What stays',
    verseRef: 'Matthew 7:7',
    verseText: '“Ask, and it will be given to you.”',
    legacyLabel: 'Words from Genaro Quinteros',
    fatherQuote:
      '“In the Holy Book you seek life and purpose; that is the legacy that lasts.”',
    thanksLabel: 'Thanks',
    thanksBody:
      'He taught me to look with steadiness, return to what is essential, and hold onto what matters when everything shifts.',
    closing: 'With a gratitude that does not fade.',
    credit: 'Agustín Q. (Piru) · Developer',
    close: 'Close',
  },
  pt: {
    eyebrow: 'Agradecimentos especiais',
    title: 'O que permanece',
    verseRef: 'Mateus 7:7',
    verseText: '“Buscai e achareis.”',
    legacyLabel: 'Palavra de Genaro Quinteros',
    fatherQuote:
      '“No Livro Santo se busca a vida e o propósito; esse é o legado que permanece.”',
    thanksLabel: 'Obrigado',
    thanksBody:
      'Ele me ensinou a olhar com calma, voltar ao essencial e sustentar o que importa quando tudo muda.',
    closing: 'Com gratidão que não se apaga.',
    credit: 'Agustín Q. (Piru) · Desenvolvedor',
    close: 'Fechar',
  },
  fr: {
    eyebrow: 'Remerciements particuliers',
    title: 'Ce qui demeure',
    verseRef: 'Matthieu 7:7',
    verseText: '“Cherchez et vous trouverez.”',
    legacyLabel: 'Parole de Genaro Quinteros',
    fatherQuote:
      '“Dans le Livre Saint on cherche la vie et le sens ; c’est l’héritage qui demeure.”',
    thanksLabel: 'Merci',
    thanksBody:
      'Il m’a appris à regarder avec calme, à revenir à l’essentiel et à garder ce qui compte quand tout change.',
    closing: 'Avec une gratitude qui ne s’éteint pas.',
    credit: 'Agustín Q. (Piru) · Développeur',
    close: 'Fermer',
  },
};

const CARD_THEMES: Array<{
  id: string;
  colors: [string, string, string];
  textColor: string;
  accentColor: string;
}> = [
  { id: 'midnight', colors: ['#0B1120', '#13203A', '#1E293B'], textColor: '#F8FAFC', accentColor: '#E5B654' },
  { id: 'amber', colors: ['#1C1917', '#3B2814', '#5C3A16'], textColor: '#FFFBEB', accentColor: '#FBBF24' },
  { id: 'ivory', colors: ['#F8F5EE', '#EFE7D6', '#E6DBC5'], textColor: '#1E293B', accentColor: '#9A6B16' },
];

function formatVerseSelectionRef(
  bookId: string,
  chapter: number,
  numbers: number[],
  language: LanguageCode
): string {
  const book = getBookName(bookId, language);
  if (numbers.length === 0) return `${book} ${chapter}`;
  const sorted = [...numbers].sort((a, b) => a - b);
  const ranges: string[] = [];
  let start = sorted[0];
  let end = sorted[0];
  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i] === end + 1) {
      end = sorted[i];
    } else {
      ranges.push(start === end ? `${start}` : `${start}-${end}`);
      start = sorted[i];
      end = sorted[i];
    }
  }
  ranges.push(start === end ? `${start}` : `${start}-${end}`);
  return `${book} ${chapter}:${ranges.join(', ')}`;
}

export default function BibleScreen() {
  const { theme, language, scFont, scSpace, dailyVerse } = useMers();
  const insets = useSafeAreaInsets();
  const isDark = isDarkColor(theme.bg);
  const bottomClearance = getFloatingTabClearance(insets.bottom, scSpace);
  const c = COPY[language];
  const eggCopy = EASTER_EGG_COPY[language];

  const {
    state: userState,
    loaded: storeLoaded,
    setHighlight,
    clearHighlight,
    toggleBookmark,
    removeBookmark,
    saveNote,
    deleteNote,
    recordChapterRead,
    addRecentSearch,
    clearRecentSearches,
    updatePrefs,
    togglePlanDay,
  } = useBibleUserStore();

  const [versions, setVersions] = useState<BibleVersion[]>(DEFAULT_VERSIONS);
  const [bookId, setBookId] = useState('JHN');
  const [chapter, setChapter] = useState(3);
  const [versionId, setVersionId] = useState('rvr');
  const [initializedPos, setInitializedPos] = useState(false);

  const [verses, setVerses] = useState<BibleVerse[]>([]);
  const [loading, setLoading] = useState(true);
  const [fromCache, setFromCache] = useState(false);
  const [errorKind, setErrorKind] = useState<'network' | 'empty' | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [selectedNums, setSelectedNums] = useState<number[]>([]);
  const [focusVerse, setFocusVerse] = useState<number | null>(null);
  const [focusMode, setFocusMode] = useState(false);
  const [easterEggOpen, setEasterEggOpen] = useState(false);
  const chapterTapCountRef = useRef(0);
  const chapterTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerTestament, setPickerTestament] = useState<'AT' | 'NT'>('NT');
  const [pickerBookSearch, setPickerBookSearch] = useState('');
  const [pickerBook, setPickerBook] = useState<BibleBook | null>(null);

  const [versionModalOpen, setVersionModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [libraryModalOpen, setLibraryModalOpen] = useState(false);
  const [libraryTab, setLibraryTab] = useState<LibraryTab>('highlights');
  const [plansModalOpen, setPlansModalOpen] = useState(false);
  const [expandedPlanId, setExpandedPlanId] = useState<string>('john-21');
  const [prefsModalOpen, setPrefsModalOpen] = useState(false);
  const [bookInfoOpen, setBookInfoOpen] = useState(false);

  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareItems, setCompareItems] = useState<Array<{ version: BibleVersion; text: string | null }>>([]);
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [cardThemeId, setCardThemeId] = useState(CARD_THEMES[0].id);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchHits, setSearchHits] = useState<SearchHit[]>([]);
  const [searchPerformed, setSearchPerformed] = useState(false);

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const listOffsetYRef = useRef(0);
  const verseYRef = useRef<Record<number, number>>({});
  const paragraphHeightRef = useRef(0);
  const versesRef = useRef<BibleVerse[]>([]);
  const showVerseNumbersRef = useRef(true);
  const pendingScrollVerseRef = useRef<number | null>(null);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const compareReqIdRef = useRef(0);

  const glassControlBg = withAlpha(theme.surfaceAlt, isDark ? 0.56 : 0.72);
  const glassControlBorder = withAlpha('#FFFFFF', isDark ? 0.16 : 0.48);

  const { fontSize, lineHeightScale, serif, showVerseNumbers, versePerLine } = userState.readerPrefs;

  useEffect(() => {
    showVerseNumbersRef.current = showVerseNumbers;
  }, [showVerseNumbers]);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current) {
        clearTimeout(scrollTimerRef.current);
      }
      if (chapterTapTimerRef.current) {
        clearTimeout(chapterTapTimerRef.current);
      }
    };
  }, []);

  const handleChapterTapEasterEgg = useCallback(() => {
    if (bookId === 'MAT' && chapter === 7) {
      chapterTapCountRef.current += 1;
      if (chapterTapTimerRef.current) {
        clearTimeout(chapterTapTimerRef.current);
      }
      if (chapterTapCountRef.current >= 7) {
        chapterTapCountRef.current = 0;
        setEasterEggOpen(true);
        return;
      }
      chapterTapTimerRef.current = setTimeout(() => {
        chapterTapCountRef.current = 0;
      }, 1800);
    } else {
      chapterTapCountRef.current = 0;
    }
    setBookInfoOpen(true);
  }, [bookId, chapter]);

  const scrollToVerse = useCallback((targetVerse: number) => {
    if (scrollTimerRef.current) {
      clearTimeout(scrollTimerRef.current);
    }

    scrollTimerRef.current = setTimeout(() => {
      const scroller = scrollRef.current as unknown as ScrollableRef | null;
      const exactY = verseYRef.current[targetVerse];
      if (typeof exactY === 'number') {
        scroller?.scrollTo?.({
          y: Math.max(0, listOffsetYRef.current + exactY - 100),
          animated: true,
        });
        return;
      }

      // Fallback proporcional cuando versePerLine está en false (modo párrafo)
      const totalHeight = paragraphHeightRef.current;
      const currentVerses = versesRef.current;
      if (totalHeight > 0 && currentVerses.length > 0) {
        const includeNum = showVerseNumbersRef.current;
        let totalChars = 0;
        let charsBefore = 0;
        let found = false;

        for (const v of currentVerses) {
          const segmentLen =
            (includeNum ? String(v.number).length + 1 : 0) + v.text.length + 1;
          if (v.number === targetVerse) {
            found = true;
          }
          if (!found) {
            charsBefore += segmentLen;
          }
          totalChars += segmentLen;
        }

        if (found && totalChars > 0) {
          const estimatedY = (charsBefore / totalChars) * totalHeight;
          scroller?.scrollTo?.({
            y: Math.max(0, listOffsetYRef.current + estimatedY - 100),
            animated: true,
          });
        }
      }
    }, 260);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchBibleVersions()
      .then((list) => {
        if (!cancelled && list.length > 0) setVersions(list);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!storeLoaded || initializedPos) return;
    setBookId(userState.lastPosition.bookId);
    setChapter(userState.lastPosition.chapter);
    setVersionId(userState.lastPosition.version);
    setInitializedPos(true);
  }, [storeLoaded, initializedPos, userState.lastPosition]);

  useEffect(() => {
    if (!storeLoaded || !initializedPos) return;
    let cancelled = false;
    if (scrollTimerRef.current) {
      clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = null;
    }
    verseYRef.current = {};
    paragraphHeightRef.current = 0;
    setLoading(true);
    setErrorKind(null);
    setSelectedNums([]);
    setFocusVerse(null);

    fetchBibleChapter(bookId, chapter, versionId, reloadTick > 0)
      .then((res) => {
        if (cancelled) return;
        versesRef.current = res.verses;
        setVerses(res.verses);
        setFromCache(res.fromCache);
        setErrorKind(res.error ?? null);
        setLoading(false);

        if (res.verses.length > 0) {
          if (storeLoaded) {
            recordChapterRead(bookId, chapter, versionId);
          }
          const targetVerse = pendingScrollVerseRef.current;
          if (targetVerse) {
            pendingScrollVerseRef.current = null;
            setFocusVerse(targetVerse);
            setSelectedNums([targetVerse]);
            scrollToVerse(targetVerse);
          } else {
            (scrollRef.current as unknown as ScrollableRef | null)?.scrollTo?.({
              y: 0,
              animated: false,
            });
          }
        }
      })
      .catch(() => {
        if (cancelled) return;
        versesRef.current = [];
        setVerses([]);
        setFromCache(false);
        setErrorKind('network');
        setLoading(false);
      });

    return () => {
      cancelled = true;
      if (scrollTimerRef.current) {
        clearTimeout(scrollTimerRef.current);
        scrollTimerRef.current = null;
      }
    };
  }, [bookId, chapter, versionId, storeLoaded, initializedPos, reloadTick, recordChapterRead, scrollToVerse]);

  const currentVersion = useMemo(
    () => versions.find((v) => v.id === versionId) ?? versions[0] ?? DEFAULT_VERSIONS[0],
    [versions, versionId]
  );

  const currentBookName = getBookName(bookId, language);
  const prevTarget = useMemo(() => getAdjacentChapter(bookId, chapter, -1), [bookId, chapter]);
  const nextTarget = useMemo(() => getAdjacentChapter(bookId, chapter, 1), [bookId, chapter]);

  const selectedVersesData = useMemo(
    () =>
      selectedNums
        .map((n) => verses.find((v) => v.number === n))
        .filter((v): v is BibleVerse => Boolean(v))
        .sort((a, b) => a.number - b.number),
    [selectedNums, verses]
  );

  const isMultiSelect = selectedVersesData.length > 1;

  const selectedRefText = useMemo(
    () => formatVerseSelectionRef(bookId, chapter, selectedNums, language),
    [bookId, chapter, selectedNums, language]
  );

  const selectedBodyText = useMemo(
    () => selectedVersesData.map((v) => (selectedVersesData.length > 1 ? `${v.number}. ${v.text}` : v.text)).join(' '),
    [selectedVersesData]
  );

  const primarySelectedVerse = selectedVersesData[0] ?? null;
  const primarySelectedKey = primarySelectedVerse
    ? verseKey(bookId, chapter, primarySelectedVerse.number)
    : '';
  const allSelectedBookmarked = useMemo(
    () =>
      selectedVersesData.length > 0 &&
      selectedVersesData.every((v) =>
        userState.bookmarks.some((b) => b.id === verseKey(bookId, chapter, v.number))
      ),
    [selectedVersesData, userState.bookmarks, bookId, chapter]
  );
  const activeHighlightColor = useMemo<HighlightColor | null>(() => {
    if (selectedVersesData.length === 0) return null;
    const first = userState.highlights[verseKey(bookId, chapter, selectedVersesData[0].number)]?.color;
    if (!first) return null;
    const allSame = selectedVersesData.every(
      (v) => userState.highlights[verseKey(bookId, chapter, v.number)]?.color === first
    );
    return allSame ? first : null;
  }, [selectedVersesData, userState.highlights, bookId, chapter]);
  const primaryNote = primarySelectedKey ? userState.notes[primarySelectedKey] : undefined;

  const filteredBooks = useMemo(() => {
    const q = pickerBookSearch.trim().toLowerCase();
    return BIBLE_BOOKS.filter((b) => {
      if (q) {
        return (
          b.names[language].toLowerCase().includes(q) ||
          b.names.es.toLowerCase().includes(q) ||
          b.id.toLowerCase().includes(q)
        );
      }
      return b.testament === pickerTestament;
    });
  }, [pickerBookSearch, pickerTestament, language]);

  const dailyTarget = useMemo(
    () => resolveReferenceToTarget(dailyVerse.reference),
    [dailyVerse.reference]
  );

  const jumpTo = useCallback(
    (targetBookId: string, targetChapter: number, targetVerse?: number) => {
      setPickerOpen(false);
      setPickerBook(null);
      setSearchModalOpen(false);
      setLibraryModalOpen(false);
      setPlansModalOpen(false);
      setBookInfoOpen(false);

      if (
        targetBookId === bookId &&
        targetChapter === chapter &&
        targetVerse &&
        versesRef.current.length > 0
      ) {
        pendingScrollVerseRef.current = null;
        setFocusVerse(targetVerse);
        setSelectedNums([targetVerse]);
        scrollToVerse(targetVerse);
        return;
      }

      pendingScrollVerseRef.current = targetVerse ?? null;
      setBookId(targetBookId);
      setChapter(targetChapter);
      setReloadTick(0);
    },
    [bookId, chapter, scrollToVerse]
  );

  const toggleVerseSelection = useCallback((num: number) => {
    setFocusVerse(null);
    setSelectedNums((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  }, []);

  const handleApplyHighlight = (color: HighlightColor) => {
    if (selectedVersesData.length === 0) return;
    setHighlight(
      selectedVersesData.map((v) => ({
        bookId,
        chapter,
        verse: v.number,
        text: v.text,
        version: currentVersion.id,
      })),
      color
    );
  };

  const handleClearHighlight = () => {
    if (selectedVersesData.length === 0) return;
    clearHighlight(selectedVersesData.map((v) => verseKey(bookId, chapter, v.number)));
  };

  const handleToggleBookmark = () => {
    if (selectedVersesData.length === 0) return;
    if (allSelectedBookmarked) {
      for (const v of selectedVersesData) {
        removeBookmark(verseKey(bookId, chapter, v.number));
      }
      return;
    }

    const existingIds = new Set(userState.bookmarks.map((b) => b.id));
    for (const v of selectedVersesData) {
      const id = verseKey(bookId, chapter, v.number);
      if (!existingIds.has(id)) {
        toggleBookmark({
          bookId,
          chapter,
          verse: v.number,
          text: v.text,
          version: currentVersion.id,
        });
      }
    }
  };

  const handleOpenNote = () => {
    if (!primarySelectedVerse || isMultiSelect) return;
    setNoteDraft(primaryNote?.content ?? '');
    setNoteModalOpen(true);
  };

  const handleSaveNote = () => {
    if (!primarySelectedVerse) return;
    saveNote({
      bookId,
      chapter,
      verse: primarySelectedVerse.number,
      verseText: primarySelectedVerse.text,
      version: currentVersion.id,
      content: noteDraft,
    });
    setNoteModalOpen(false);
  };

  const handleOpenCompare = async () => {
    if (!primarySelectedVerse || isMultiSelect) return;
    const reqId = ++compareReqIdRef.current;
    setCompareModalOpen(true);
    setCompareLoading(true);
    setCompareItems([]);
    try {
      const list = await fetchVerseComparison(bookId, chapter, primarySelectedVerse.number, versions);
      if (reqId === compareReqIdRef.current) {
        setCompareItems(list);
      }
    } catch {
      if (reqId === compareReqIdRef.current) {
        setCompareItems([]);
        Alert.alert(c.compareTitle, c.errorNetwork);
      }
    } finally {
      if (reqId === compareReqIdRef.current) {
        setCompareLoading(false);
      }
    }
  };

  const handleShareSelection = async () => {
    if (selectedVersesData.length === 0) return;
    try {
      await Share.share({
        title: selectedRefText,
        message: `"${selectedBodyText}"\n— ${selectedRefText} (${currentVersion.shortLabel})`,
      });
    } catch (err) {
      const errName =
        err && typeof err === 'object' && 'name' in err
          ? String((err as { name?: unknown }).name)
          : '';
      if (errName === 'AbortError') return;
      Alert.alert(c.share, c.shareError);
    }
  };

  const runSearch = async (queryText?: string) => {
    const q = (queryText ?? searchQuery).trim();
    if (q.length < 3) {
      Alert.alert(c.searchTitle, c.searchMinChars);
      return;
    }
    setSearchQuery(q);
    setSearchLoading(true);
    setSearchPerformed(true);
    addRecentSearch(q);
    try {
      const hits = await searchBibleOnline(q, currentVersion.id);
      setSearchHits(hits);
    } catch {
      setSearchHits([]);
      Alert.alert(c.searchTitle, c.errorNetwork);
    } finally {
      setSearchLoading(false);
    }
  };

  const computedFontSize = Math.round(scFont(fontSize));
  const computedLineHeight = Math.round(computedFontSize * lineHeightScale);
  const chapterBigNumSize = scFont(40);
  const chapterBigNumLineHeight = Math.round(chapterBigNumSize * 1.18);
  const fontFamily = serif ? (Platform.OS === 'ios' ? 'Georgia' : 'serif') : undefined;
  const activeCardTheme = CARD_THEMES.find((ct) => ct.id === cardThemeId) ?? CARD_THEMES[0];

  const highlightEntries = useMemo(
    () =>
      Object.values(userState.highlights).sort((a, b) =>
        b.updatedAt.localeCompare(a.updatedAt)
      ),
    [userState.highlights]
  );

  const noteEntries = useMemo(
    () =>
      Object.values(userState.notes).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [userState.notes]
  );

  const showSelectionBar =
    selectedVersesData.length > 0 &&
    !noteModalOpen &&
    !compareModalOpen &&
    !cardModalOpen &&
    !bookInfoOpen &&
    !easterEggOpen;

  const screenTree = (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.bg }]}
    >
      <GlassAmbientOrbs
        primary={theme.primary}
        secondary={theme.secondary}
        glow={theme.accentGlow}
      />

      {!focusMode ? (
        <View style={[styles.headerWrap, { paddingHorizontal: scSpace(14), paddingTop: scSpace(8) }]}>
          <GlassCard
            radius={20}
            isDark={isDark}
            surfaceColor={theme.surface}
            borderColor={withAlpha(theme.borderStrong, 0.72)}
            intensity={42}
            contentStyle={{ paddingHorizontal: scSpace(10), paddingVertical: scSpace(8), gap: scSpace(8) }}
          >
            <View style={styles.headerTopRow}>
              <ScalePressable
                onPress={() => {
                  const book = findBibleBook(bookId);
                  if (book) setPickerTestament(book.testament);
                  setPickerBook(null);
                  setPickerBookSearch('');
                  setPickerOpen(true);
                }}
                style={[
                  styles.selectorPill,
                  {
                    backgroundColor: glassControlBg,
                    borderColor: glassControlBorder,
                  },
                ]}
              >
                <Text
                  numberOfLines={1}
                  style={[styles.selectorPillText, { color: theme.text, fontSize: scFont(13.5) }]}
                >
                  {currentBookName} {chapter}
                </Text>
                <Ionicons name="chevron-down" size={14} color={theme.textSoft} />
              </ScalePressable>

              <ScalePressable
                onPress={() => setVersionModalOpen(true)}
                style={[
                  styles.versionPill,
                  {
                    backgroundColor: withAlpha(theme.primary, isDark ? 0.16 : 0.14),
                    borderColor: withAlpha(theme.primary, 0.36),
                  },
                ]}
              >
                <Text
                  numberOfLines={1}
                  style={{ color: theme.primary, fontSize: scFont(11.5), fontWeight: '800' }}
                >
                  {currentVersion.shortLabel}
                </Text>
              </ScalePressable>

              <View style={styles.headerIcons}>
                <ScalePressable
                  onPress={() => setSearchModalOpen(true)}
                  style={[styles.iconBtn, { backgroundColor: glassControlBg, borderColor: glassControlBorder }]}
                >
                  <Ionicons name="search-outline" size={17} color={theme.text} />
                </ScalePressable>
                <ScalePressable
                  onPress={() => setLibraryModalOpen(true)}
                  style={[styles.iconBtn, { backgroundColor: glassControlBg, borderColor: glassControlBorder }]}
                >
                  <Ionicons name="bookmarks-outline" size={16} color={theme.text} />
                </ScalePressable>
                <ScalePressable
                  onPress={() => setPrefsModalOpen(true)}
                  style={[styles.iconBtn, { backgroundColor: glassControlBg, borderColor: glassControlBorder }]}
                >
                  <Text style={{ color: theme.text, fontSize: scFont(13), fontWeight: '800' }}>Aa</Text>
                </ScalePressable>
              </View>
            </View>

            <View style={styles.quickRow}>
              {dailyTarget ? (
                <ScalePressable
                  onPress={() => jumpTo(dailyTarget.bookId, dailyTarget.chapter, dailyTarget.verse)}
                  style={[styles.quickChip, { backgroundColor: theme.secondarySoft }]}
                >
                  <Ionicons name="sunny-outline" size={13} color={theme.secondary} />
                  <Text numberOfLines={1} style={{ color: theme.secondary, fontSize: scFont(11), fontWeight: '700' }}>
                    {c.dailyJump}
                  </Text>
                </ScalePressable>
              ) : null}

              <ScalePressable
                onPress={() => setPlansModalOpen(true)}
                style={[styles.quickChip, { backgroundColor: glassControlBg }]}
              >
                <Ionicons name="calendar-outline" size={13} color={theme.textSoft} />
                <Text style={{ color: theme.textSoft, fontSize: scFont(11), fontWeight: '700' }}>
                  {c.plansTitle}
                </Text>
              </ScalePressable>

              <ScalePressable
                onPress={() => setBookInfoOpen(true)}
                style={[
                  styles.quickChip,
                  {
                    backgroundColor: withAlpha(theme.primary, isDark ? 0.14 : 0.12),
                    borderWidth: 1,
                    borderColor: withAlpha(theme.primary, 0.3),
                  },
                ]}
              >
                <Ionicons name="information-circle-outline" size={13} color={theme.primary} />
                <Text numberOfLines={1} style={{ color: theme.primary, fontSize: scFont(11), fontWeight: '700' }}>
                  {c.bookInfo}
                </Text>
              </ScalePressable>

              <ScalePressable
                onPress={() => setFocusMode(true)}
                style={[styles.quickChip, { backgroundColor: glassControlBg }]}
              >
                <Ionicons name="expand-outline" size={13} color={theme.textSoft} />
              </ScalePressable>

              {userState.streak.count > 0 ? (
                <View style={[styles.streakPill, { backgroundColor: withAlpha(theme.primary, 0.16) }]}>
                  <Ionicons name="flame" size={12} color={theme.primary} />
                  <Text style={{ color: theme.primary, fontSize: scFont(10.5), fontWeight: '800' }}>
                    {c.streakDays(userState.streak.count)}
                  </Text>
                </View>
              ) : null}
            </View>
          </GlassCard>
        </View>
      ) : (
        <View style={[styles.focusExitAnchor, { top: insets.top + 8 }]}>
          <ScalePressable
            onPress={() => setFocusMode(false)}
            style={[
              styles.focusExitBtn,
              {
                backgroundColor: withAlpha(theme.surface, isDark ? 0.88 : 0.94),
                borderColor: glassControlBorder,
              },
            ]}
          >
            <Ionicons name="contract-outline" size={16} color={theme.text} />
            <Text style={{ color: theme.text, fontSize: scFont(12), fontWeight: '700' }}>
              {c.exitFocus}
            </Text>
          </ScalePressable>
        </View>
      )}

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.readerContent,
          {
            paddingHorizontal: scSpace(18),
            paddingTop: focusMode ? Math.max(scSpace(56), 52) : scSpace(16),
            paddingBottom: showSelectionBar
              ? bottomClearance + 136
              : bottomClearance + 24,
          },
        ]}
      >
        {language !== 'es' ? (
          <View
            style={[
              styles.noticeBanner,
              {
                backgroundColor: withAlpha(theme.primary, isDark ? 0.12 : 0.1),
                borderColor: withAlpha(theme.primary, 0.28),
              },
            ]}
          >
            <Ionicons name="language-outline" size={14} color={theme.primary} />
            <Text style={{ color: theme.textSoft, fontSize: scFont(11.5), flex: 1 }}>
              {c.spanishOnlyNotice}
            </Text>
          </View>
        ) : null}

        <FadeSlideIn delay={0} distance={6}>
          <View style={styles.chapterHeader}>
            <Pressable
              onPress={() => setBookInfoOpen(true)}
              hitSlop={8}
              style={styles.chapterBookRow}
            >
              <Text style={[styles.chapterBookLabel, { color: theme.primary, fontSize: scFont(12) }]}>
                {currentBookName.toUpperCase()}
              </Text>
              <Ionicons
                name="information-circle-outline"
                size={14}
                color={withAlpha(theme.primary, 0.85)}
              />
            </Pressable>
            <Pressable onPress={handleChapterTapEasterEgg} hitSlop={8}>
              <Text
                style={[
                  styles.chapterBigNum,
                  {
                    color: theme.text,
                    fontSize: chapterBigNumSize,
                    lineHeight: chapterBigNumLineHeight,
                  },
                ]}
              >
                {chapter}
              </Text>
            </Pressable>
            <View style={styles.chapterMetaRow}>
              <Text style={{ color: theme.textMuted, fontSize: scFont(12) }}>
                {currentVersion.name}
              </Text>
              {verses.length > 0 ? (
                <Text style={{ color: theme.textMuted, fontSize: scFont(12) }}>
                  · {c.versesCount(verses.length)}
                </Text>
              ) : null}
              {fromCache ? (
                <View style={[styles.cacheTag, { backgroundColor: theme.secondarySoft }]}>
                  <Ionicons name="cloud-done-outline" size={11} color={theme.secondary} />
                  <Text style={{ color: theme.secondary, fontSize: scFont(10), fontWeight: '700' }}>
                    {c.offlineBadge}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </FadeSlideIn>

        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={theme.primary} />
            <Text style={{ color: theme.textMuted, fontSize: scFont(13) }}>
              {c.loadingChapter}
            </Text>
          </View>
        ) : errorKind ? (
          <GlassCard
            radius={20}
            isDark={isDark}
            surfaceColor={theme.surface}
            intensity={30}
            contentStyle={{ padding: scSpace(18), alignItems: 'center', gap: 12 }}
          >
            <Ionicons name="cloud-offline-outline" size={32} color={theme.textMuted} />
            <Text style={{ color: theme.textSoft, fontSize: scFont(13.5), textAlign: 'center' }}>
              {errorKind === 'network' ? c.errorNetwork : c.errorEmpty}
            </Text>
            <View style={styles.errorBtnRow}>
              <ScalePressable
                onPress={() => setReloadTick((n) => n + 1)}
                style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
              >
                <Ionicons name="refresh-outline" size={15} color={theme.primaryText} />
                <Text style={{ color: theme.primaryText, fontSize: scFont(13), fontWeight: '800' }}>
                  {c.retry}
                </Text>
              </ScalePressable>
              <ScalePressable
                onPress={() => Linking.openURL(getRvr1960ReadUrl(`${getBookName(bookId, 'es')} ${chapter}:1`))}
                style={[styles.secondaryBtn, { backgroundColor: glassControlBg, borderColor: glassControlBorder }]}
              >
                <Ionicons name="open-outline" size={15} color={theme.text} />
                <Text style={{ color: theme.text, fontSize: scFont(13), fontWeight: '700' }}>
                  {c.openWeb}
                </Text>
              </ScalePressable>
            </View>
          </GlassCard>
        ) : (
          <View
            onLayout={(e) => {
              listOffsetYRef.current = e.nativeEvent.layout.y;
            }}
            style={versePerLine ? styles.verseList : undefined}
          >
            {versePerLine ? (
              verses.map((verse) => {
                const key = verseKey(bookId, chapter, verse.number);
                const hl = userState.highlights[key];
                const hlDef = hl ? HIGHLIGHT_BY_ID.get(hl.color) : undefined;
                const isSelected = selectedNums.includes(verse.number);
                const isBookmarked = userState.bookmarks.some((b) => b.id === key);
                const hasNote = Boolean(userState.notes[key]);
                const isFocused = focusVerse === verse.number;

                return (
                  <Pressable
                    key={key}
                    onPress={() => toggleVerseSelection(verse.number)}
                    onLayout={(e) => {
                      verseYRef.current[verse.number] = e.nativeEvent.layout.y;
                    }}
                    style={[
                      styles.verseRow,
                      hlDef
                        ? { backgroundColor: isDark ? hlDef.bgDark : hlDef.bgLight }
                        : undefined,
                      (isSelected || isFocused) && {
                        borderLeftColor: theme.primary,
                        backgroundColor: hlDef
                          ? isDark
                            ? hlDef.bgDark
                            : hlDef.bgLight
                          : withAlpha(theme.primary, isDark ? 0.14 : 0.11),
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: theme.text,
                        fontSize: computedFontSize,
                        lineHeight: computedLineHeight,
                        fontFamily,
                      }}
                    >
                      {showVerseNumbers ? (
                        <Text
                          style={{
                            color: theme.primary,
                            fontSize: Math.max(11, Math.round(computedFontSize * 0.68)),
                            fontWeight: '800',
                          }}
                        >
                          {verse.number}{' '}
                        </Text>
                      ) : null}
                      {verse.text}
                    </Text>

                    {isBookmarked || hasNote ? (
                      <View style={styles.verseMetaIcons}>
                        {isBookmarked ? (
                          <Ionicons name="bookmark" size={12} color={theme.primary} />
                        ) : null}
                        {hasNote ? (
                          <Ionicons name="document-text" size={12} color={theme.secondary} />
                        ) : null}
                      </View>
                    ) : null}
                  </Pressable>
                );
              })
            ) : (
              <Text
                onLayout={(e) => {
                  paragraphHeightRef.current = e.nativeEvent.layout.height;
                }}
                style={{
                  color: theme.text,
                  fontSize: computedFontSize,
                  lineHeight: computedLineHeight,
                  fontFamily,
                }}
              >
                {verses.map((verse) => {
                  const key = verseKey(bookId, chapter, verse.number);
                  const hl = userState.highlights[key];
                  const hlDef = hl ? HIGHLIGHT_BY_ID.get(hl.color) : undefined;
                  const isSelected = selectedNums.includes(verse.number);
                  const isFocused = focusVerse === verse.number;
                  const isHighlighted = isSelected || isFocused;
                  return (
                    <Text
                      key={key}
                      onPress={() => toggleVerseSelection(verse.number)}
                      style={{
                        backgroundColor: hlDef
                          ? isDark
                            ? hlDef.bgDark
                            : hlDef.bgLight
                          : isHighlighted
                          ? withAlpha(theme.primary, isDark ? 0.2 : 0.18)
                          : 'transparent',
                        textDecorationLine: isHighlighted ? 'underline' : 'none',
                      }}
                    >
                      {showVerseNumbers ? (
                        <Text
                          style={{
                            color: theme.primary,
                            fontSize: Math.max(11, Math.round(computedFontSize * 0.66)),
                            fontWeight: '800',
                          }}
                        >
                          {verse.number}{' '}
                        </Text>
                      ) : null}
                      {verse.text}{' '}
                    </Text>
                  );
                })}
              </Text>
            )}
          </View>
        )}

        {!loading ? (
          <View style={styles.navRow}>
            {prevTarget ? (
              <ScalePressable
                onPress={() => jumpTo(prevTarget.bookId, prevTarget.chapter)}
                style={[
                  styles.navBtn,
                  {
                    backgroundColor: glassControlBg,
                    borderColor: glassControlBorder,
                  },
                ]}
              >
                <Ionicons name="chevron-back" size={16} color={theme.text} />
                <View>
                  <Text style={{ color: theme.textMuted, fontSize: scFont(10) }}>
                    {c.prevChapter}
                  </Text>
                  <Text style={{ color: theme.text, fontSize: scFont(12.5), fontWeight: '700' }}>
                    {getBookName(prevTarget.bookId, language)} {prevTarget.chapter}
                  </Text>
                </View>
              </ScalePressable>
            ) : (
              <View style={styles.flexOne} />
            )}

            {nextTarget ? (
              <ScalePressable
                onPress={() => jumpTo(nextTarget.bookId, nextTarget.chapter)}
                style={[
                  styles.navBtn,
                  styles.navBtnRight,
                  {
                    backgroundColor: glassControlBg,
                    borderColor: glassControlBorder,
                  },
                ]}
              >
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ color: theme.textMuted, fontSize: scFont(10) }}>
                    {c.nextChapter}
                  </Text>
                  <Text style={{ color: theme.text, fontSize: scFont(12.5), fontWeight: '700' }}>
                    {getBookName(nextTarget.bookId, language)} {nextTarget.chapter}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={theme.text} />
              </ScalePressable>
            ) : (
              <View style={styles.flexOne} />
            )}
          </View>
        ) : null}
      </ScrollView>

      {showSelectionBar ? (
        <View
          style={[
            styles.selectionBarAnchor,
            {
              bottom: focusMode ? Math.max(insets.bottom, 14) : bottomClearance - 2,
              paddingHorizontal: scSpace(12),
            },
          ]}
        >
          <GlassCard
            radius={22}
            isDark={isDark}
            surfaceColor={theme.surface}
            borderColor={withAlpha(theme.primary, 0.45)}
            intensity={55}
            contentStyle={{ padding: scSpace(12), gap: scSpace(10) }}
          >
            <View style={styles.rowBetween}>
              <Text style={{ color: theme.text, fontSize: scFont(13), fontWeight: '800' }} numberOfLines={1}>
                {selectedRefText} · {c.selectedCount(selectedVersesData.length)}
              </Text>
              <Pressable onPress={() => setSelectedNums([])} hitSlop={8}>
                <Ionicons name="close-circle" size={20} color={theme.textMuted} />
              </Pressable>
            </View>

            <View style={styles.colorRow}>
              {HIGHLIGHT_COLORS.map((col) => {
                const isActive = activeHighlightColor === col.id;
                return (
                  <ScalePressable
                    key={col.id}
                    onPress={() => handleApplyHighlight(col.id)}
                    style={[
                      styles.colorDot,
                      {
                        backgroundColor: col.hex,
                        borderWidth: isActive ? 2 : 0,
                        borderColor: isActive ? theme.text : 'transparent',
                      },
                    ]}
                  >
                    {isActive ? <Ionicons name="checkmark" size={14} color="#0F172A" /> : null}
                  </ScalePressable>
                );
              })}
              <ScalePressable
                onPress={handleClearHighlight}
                style={[styles.clearColorBtn, { borderColor: glassControlBorder }]}
              >
                <Ionicons name="ban-outline" size={16} color={theme.textSoft} />
              </ScalePressable>
            </View>

            <View style={styles.actionRow}>
              <ScalePressable onPress={handleToggleBookmark} style={styles.actionItem}>
                <Ionicons
                  name={allSelectedBookmarked ? 'bookmark' : 'bookmark-outline'}
                  size={18}
                  color={allSelectedBookmarked ? theme.primary : theme.text}
                />
                <Text style={{ color: theme.textSoft, fontSize: scFont(10.5), fontWeight: '700' }}>
                  {c.bookmark}
                </Text>
              </ScalePressable>

              <ScalePressable
                onPress={handleOpenNote}
                disabled={isMultiSelect}
                style={[styles.actionItem, isMultiSelect && styles.actionItemDisabled]}
              >
                <Ionicons
                  name={!isMultiSelect && primaryNote ? 'document-text' : 'document-text-outline'}
                  size={18}
                  color={!isMultiSelect && primaryNote ? theme.secondary : theme.text}
                />
                <Text style={{ color: theme.textSoft, fontSize: scFont(10.5), fontWeight: '700' }}>
                  {c.note}
                </Text>
              </ScalePressable>

              <ScalePressable
                onPress={() => {
                  void handleOpenCompare();
                }}
                disabled={isMultiSelect}
                style={[styles.actionItem, isMultiSelect && styles.actionItemDisabled]}
              >
                <Ionicons name="git-compare-outline" size={18} color={theme.text} />
                <Text style={{ color: theme.textSoft, fontSize: scFont(10.5), fontWeight: '700' }}>
                  {c.compare}
                </Text>
              </ScalePressable>

              <ScalePressable onPress={() => setCardModalOpen(true)} style={styles.actionItem}>
                <Ionicons name="image-outline" size={18} color={theme.text} />
                <Text style={{ color: theme.textSoft, fontSize: scFont(10.5), fontWeight: '700' }}>
                  {c.card}
                </Text>
              </ScalePressable>

              <ScalePressable
                onPress={() => {
                  void handleShareSelection();
                }}
                style={styles.actionItem}
              >
                <Ionicons name="share-outline" size={18} color={theme.text} />
                <Text style={{ color: theme.textSoft, fontSize: scFont(10.5), fontWeight: '700' }}>
                  {c.share}
                </Text>
              </ScalePressable>
            </View>
          </GlassCard>
        </View>
      ) : null}

      {/* Easter Egg Modal: Mateo 7:7 */}
      <Modal
        visible={easterEggOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setEasterEggOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setEasterEggOpen(false)}>
          <Pressable onPress={() => undefined}>
            <GlassSheet
              isDark={isDark}
              surfaceColor={theme.surface}
              borderColor={withAlpha(theme.primary, 0.55)}
              bottomOffset={Math.max(insets.bottom, 16)}
            >
              <View style={{ gap: 12 }}>
                <View style={styles.rowBetween}>
                  <Text
                    style={{
                      color: theme.primary,
                      fontSize: scFont(11),
                      fontWeight: '800',
                      letterSpacing: 1.1,
                    }}
                  >
                    {eggCopy.eyebrow.toUpperCase()}
                  </Text>
                  <View style={[styles.cacheTag, { backgroundColor: theme.secondarySoft }]}>
                    <Text style={{ color: theme.secondary, fontSize: scFont(10.5), fontWeight: '700' }}>
                      {eggCopy.verseRef}
                    </Text>
                  </View>
                </View>

                <Text style={[styles.sheetTitle, { color: theme.text, fontSize: scFont(20) }]}>
                  {eggCopy.title}
                </Text>

                <Text
                  style={{
                    color: theme.primary,
                    fontSize: scFont(15),
                    fontStyle: 'italic',
                    fontWeight: '700',
                  }}
                >
                  {eggCopy.verseText}
                </Text>

                <View
                  style={[
                    styles.resultCard,
                    { backgroundColor: glassControlBg, borderColor: glassControlBorder },
                  ]}
                >
                  <Text style={{ color: theme.textMuted, fontSize: scFont(11), fontWeight: '700' }}>
                    {eggCopy.legacyLabel}
                  </Text>
                  <Text
                    style={{
                      color: theme.text,
                      fontSize: scFont(14),
                      lineHeight: Math.round(scFont(21)),
                      fontStyle: 'italic',
                    }}
                  >
                    {eggCopy.fatherQuote}
                  </Text>
                </View>

                <View style={{ gap: 4 }}>
                  <Text style={{ color: theme.textSoft, fontSize: scFont(12), fontWeight: '800' }}>
                    {eggCopy.thanksLabel}
                  </Text>
                  <Text
                    style={{
                      color: theme.text,
                      fontSize: scFont(13.5),
                      lineHeight: Math.round(scFont(20)),
                    }}
                  >
                    {eggCopy.thanksBody}
                  </Text>
                </View>

                <View style={{ gap: 2, paddingTop: 4 }}>
                  <Text style={{ color: theme.textSoft, fontSize: scFont(13), fontWeight: '700' }}>
                    {eggCopy.closing}
                  </Text>
                  <Text style={{ color: theme.textMuted, fontSize: scFont(11.5) }}>
                    {eggCopy.credit}
                  </Text>
                </View>

                <ScalePressable
                  onPress={() => setEasterEggOpen(false)}
                  style={[styles.primaryBtn, { backgroundColor: theme.primary, marginTop: 4 }]}
                >
                  <Text style={{ color: theme.primaryText, fontWeight: '800', fontSize: scFont(13.5) }}>
                    {eggCopy.close}
                  </Text>
                </ScalePressable>
              </View>
            </GlassSheet>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={pickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerOpen(false)}
      >
        <View style={[styles.fullModalBackdrop, { backgroundColor: withAlpha(theme.bg, 0.96) }]}>
          <SafeAreaView style={styles.flexOne}>
            <View style={styles.modalHeader}>
              {pickerBook ? (
                <Pressable onPress={() => setPickerBook(null)} hitSlop={10}>
                  <Ionicons name="arrow-back" size={22} color={theme.text} />
                </Pressable>
              ) : (
                <Text style={[styles.modalTitle, { color: theme.text, fontSize: scFont(18) }]}>
                  {c.headerTitle}
                </Text>
              )}
              <Text style={[styles.modalTitle, { color: theme.text, fontSize: scFont(17), flex: 1, marginLeft: pickerBook ? 10 : 0 }]}>
                {pickerBook ? `${pickerBook.names[language]} · ${c.chooseChapter}` : ''}
              </Text>
              <Pressable onPress={() => setPickerOpen(false)} hitSlop={10}>
                <Ionicons name="close" size={24} color={theme.textSoft} />
              </Pressable>
            </View>

            {!pickerBook ? (
              <>
                <View style={styles.pickerControls}>
                  <TextInput
                    value={pickerBookSearch}
                    onChangeText={setPickerBookSearch}
                    placeholder={c.searchBook}
                    placeholderTextColor={theme.textMuted}
                    style={[
                      styles.searchInput,
                      {
                        color: theme.text,
                        backgroundColor: glassControlBg,
                        borderColor: glassControlBorder,
                      },
                    ]}
                  />
                  {!pickerBookSearch.trim() ? (
                    <View style={styles.segmentRow}>
                      {(['AT', 'NT'] as const).map((tab) => {
                        const active = pickerTestament === tab;
                        return (
                          <Pressable
                            key={tab}
                            onPress={() => setPickerTestament(tab)}
                            style={[
                              styles.segmentBtn,
                              {
                                backgroundColor: active
                                  ? withAlpha(theme.primary, 0.2)
                                  : glassControlBg,
                                borderColor: active ? theme.primary : glassControlBorder,
                              },
                            ]}
                          >
                            <Text
                              style={{
                                color: active ? theme.primary : theme.textSoft,
                                fontWeight: '800',
                                fontSize: scFont(13),
                              }}
                            >
                              {tab === 'AT' ? c.oldTestament : c.newTestament}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  ) : null}
                </View>

                <FlatList
                  data={filteredBooks}
                  keyExtractor={(item) => item.id}
                  contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24, gap: 6 }}
                  keyboardShouldPersistTaps="handled"
                  renderItem={({ item }) => {
                    const isCurrent = item.id === bookId;
                    return (
                      <Pressable
                        onPress={() => setPickerBook(item)}
                        style={[
                          styles.bookRow,
                          {
                            backgroundColor: isCurrent
                              ? withAlpha(theme.primary, isDark ? 0.14 : 0.12)
                              : withAlpha(theme.surface, isDark ? 0.65 : 0.8),
                            borderColor: isCurrent ? theme.primary : glassControlBorder,
                          },
                        ]}
                      >
                        <Text
                          style={{
                            color: isCurrent ? theme.primary : theme.text,
                            fontSize: scFont(15),
                            fontWeight: isCurrent ? '800' : '600',
                          }}
                        >
                          {item.names[language]}
                        </Text>
                        <Text style={{ color: theme.textMuted, fontSize: scFont(12) }}>
                          {item.chapters}
                        </Text>
                      </Pressable>
                    );
                  }}
                />
              </>
            ) : (
              <ScrollView contentContainerStyle={styles.chapterGrid}>
                {Array.from({ length: pickerBook.chapters }, (_, i) => i + 1).map((ch) => {
                  const isCurrent = pickerBook.id === bookId && ch === chapter;
                  return (
                    <ScalePressable
                      key={ch}
                      onPress={() => jumpTo(pickerBook.id, ch)}
                      style={[
                        styles.chapterCell,
                        {
                          backgroundColor: isCurrent
                            ? theme.primary
                            : withAlpha(theme.surface, isDark ? 0.72 : 0.9),
                          borderColor: isCurrent ? theme.primary : glassControlBorder,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: isCurrent ? theme.primaryText : theme.text,
                          fontSize: scFont(14),
                          fontWeight: '700',
                        }}
                      >
                        {ch}
                      </Text>
                    </ScalePressable>
                  );
                })}
              </ScrollView>
            )}
          </SafeAreaView>
        </View>
      </Modal>

      <Modal
        visible={versionModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setVersionModalOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setVersionModalOpen(false)}>
          <Pressable onPress={() => undefined}>
            <GlassSheet
              isDark={isDark}
              surfaceColor={theme.surface}
              borderColor={withAlpha(theme.borderStrong, 0.9)}
              bottomOffset={Math.max(insets.bottom, 16)}
            >
              <View style={{ gap: 8 }}>
                <Text style={[styles.sheetTitle, { color: theme.text, fontSize: scFont(17) }]}>
                  {c.chooseVersion}
                </Text>
                <Text style={{ color: theme.textMuted, fontSize: scFont(12) }}>
                  {c.versionHint}
                </Text>
                {versions.map((ver) => {
                  const active = ver.id === versionId;
                  return (
                    <Pressable
                      key={ver.id}
                      onPress={() => {
                        setVersionId(ver.id);
                        setReloadTick(0);
                        setVersionModalOpen(false);
                      }}
                      style={[
                        styles.sheetBtn,
                        {
                          backgroundColor: active
                            ? theme.secondarySoft
                            : withAlpha('#FFFFFF', isDark ? 0.06 : 0.45),
                          borderColor: active ? theme.secondary : glassControlBorder,
                        },
                      ]}
                    >
                      <Text style={{ color: theme.primary, fontWeight: '800', width: 66, fontSize: scFont(12) }}>
                        {ver.shortLabel}
                      </Text>
                      <Text style={{ color: theme.text, flex: 1, fontSize: scFont(14.5), fontWeight: '700' }}>
                        {ver.name}
                      </Text>
                      {active ? <Ionicons name="checkmark" size={18} color={theme.primary} /> : null}
                    </Pressable>
                  );
                })}
                <Pressable style={styles.cancelBtn} onPress={() => setVersionModalOpen(false)}>
                  <Text style={{ color: theme.textMuted, fontWeight: '700' }}>{c.close}</Text>
                </Pressable>
              </View>
            </GlassSheet>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={searchModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSearchModalOpen(false)}
      >
        <View style={[styles.fullModalBackdrop, { backgroundColor: withAlpha(theme.bg, 0.96) }]}>
          <SafeAreaView style={styles.flexOne}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text, fontSize: scFont(18) }]}>
                {c.searchTitle}
              </Text>
              <Pressable onPress={() => setSearchModalOpen(false)} hitSlop={10}>
                <Ionicons name="close" size={24} color={theme.textSoft} />
              </Pressable>
            </View>

            <View style={styles.searchBarRow}>
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={() => {
                  void runSearch();
                }}
                placeholder={c.searchPlaceholder}
                placeholderTextColor={theme.textMuted}
                returnKeyType="search"
                style={[
                  styles.searchInput,
                  styles.flexOne,
                  {
                    color: theme.text,
                    backgroundColor: glassControlBg,
                    borderColor: glassControlBorder,
                  },
                ]}
              />
              <ScalePressable
                onPress={() => {
                  void runSearch();
                }}
                style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
              >
                <Text style={{ color: theme.primaryText, fontWeight: '800', fontSize: scFont(13) }}>
                  {c.searchBtn}
                </Text>
              </ScalePressable>
            </View>

            {userState.recentSearches.length > 0 && !searchPerformed ? (
              <View style={{ paddingHorizontal: 16, gap: 8 }}>
                <View style={styles.rowBetween}>
                  <Text style={{ color: theme.textMuted, fontSize: scFont(12), fontWeight: '700' }}>
                    {c.recentSearches}
                  </Text>
                  <Pressable onPress={clearRecentSearches}>
                    <Text style={{ color: theme.primary, fontSize: scFont(12), fontWeight: '700' }}>
                      {c.clear}
                    </Text>
                  </Pressable>
                </View>
                <View style={styles.chipsWrap}>
                  {userState.recentSearches.map((item) => (
                    <Pressable
                      key={item}
                      onPress={() => {
                        void runSearch(item);
                      }}
                      style={[
                        styles.recentChip,
                        { backgroundColor: glassControlBg, borderColor: glassControlBorder },
                      ]}
                    >
                      <Text style={{ color: theme.text, fontSize: scFont(12.5) }}>{item}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            {searchLoading ? (
              <View style={styles.centerBox}>
                <ActivityIndicator size="large" color={theme.primary} />
              </View>
            ) : (
              <FlatList
                data={searchHits}
                keyExtractor={(item) => item.key}
                contentContainerStyle={{ padding: 16, gap: 10 }}
                keyboardShouldPersistTaps="handled"
                ListEmptyComponent={
                  searchPerformed ? (
                    <Text style={{ color: theme.textMuted, textAlign: 'center', marginTop: 28 }}>
                      {c.noResults}
                    </Text>
                  ) : undefined
                }
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => jumpTo(item.bookId, item.chapter, item.verse)}
                    style={[
                      styles.resultCard,
                      {
                        backgroundColor: withAlpha(theme.surface, isDark ? 0.72 : 0.92),
                        borderColor: glassControlBorder,
                      },
                    ]}
                  >
                    <Text style={{ color: theme.primary, fontSize: scFont(12.5), fontWeight: '800' }}>
                      {getBookName(item.bookId, language)} {item.chapter}:{item.verse}
                    </Text>
                    <Text style={{ color: theme.text, fontSize: scFont(13.5), lineHeight: Math.round(scFont(19)) }}>
                      {item.text}
                    </Text>
                  </Pressable>
                )}
              />
            )}
          </SafeAreaView>
        </View>
      </Modal>

      <Modal
        visible={libraryModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLibraryModalOpen(false)}
      >
        <View style={[styles.fullModalBackdrop, { backgroundColor: withAlpha(theme.bg, 0.96) }]}>
          <SafeAreaView style={styles.flexOne}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text, fontSize: scFont(18) }]}>
                {c.libraryTitle}
              </Text>
              <Pressable onPress={() => setLibraryModalOpen(false)} hitSlop={10}>
                <Ionicons name="close" size={24} color={theme.textSoft} />
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ flexGrow: 0 }}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 8, paddingBottom: 10 }}
            >
              {(
                [
                  ['highlights', c.tabHighlights],
                  ['bookmarks', c.tabBookmarks],
                  ['notes', c.tabNotes],
                  ['history', c.tabHistory],
                ] as Array<[LibraryTab, string]>
              ).map(([tab, label]) => {
                const active = libraryTab === tab;
                return (
                  <Pressable
                    key={tab}
                    onPress={() => setLibraryTab(tab)}
                    style={[
                      styles.libTab,
                      {
                        backgroundColor: active ? withAlpha(theme.primary, 0.2) : glassControlBg,
                        borderColor: active ? theme.primary : glassControlBorder,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? theme.primary : theme.textSoft,
                        fontWeight: '800',
                        fontSize: scFont(12.5),
                      }}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <ScrollView contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 28 }}>
              {libraryTab === 'highlights' ? (
                highlightEntries.length === 0 ? (
                  <Text style={[styles.emptyMsg, { color: theme.textMuted }]}>{c.emptyHighlights}</Text>
                ) : (
                  highlightEntries.map((item) => {
                    const key = verseKey(item.bookId, item.chapter, item.verse);
                    const col = HIGHLIGHT_BY_ID.get(item.color);
                    return (
                      <Pressable
                        key={key}
                        onPress={() => jumpTo(item.bookId, item.chapter, item.verse)}
                        style={[
                          styles.resultCard,
                          {
                            backgroundColor: col ? (isDark ? col.bgDark : col.bgLight) : theme.surface,
                            borderColor: col ? col.hex : glassControlBorder,
                          },
                        ]}
                      >
                        <View style={styles.rowBetween}>
                          <Text style={{ color: theme.text, fontWeight: '800', fontSize: scFont(13) }}>
                            {getBookName(item.bookId, language)} {item.chapter}:{item.verse}
                          </Text>
                          <Pressable onPress={() => clearHighlight([key])} hitSlop={8}>
                            <Ionicons name="trash-outline" size={16} color={theme.textMuted} />
                          </Pressable>
                        </View>
                        <Text style={{ color: theme.text, fontSize: scFont(13.5) }}>{item.text}</Text>
                      </Pressable>
                    );
                  })
                )
              ) : null}

              {libraryTab === 'bookmarks' ? (
                userState.bookmarks.length === 0 ? (
                  <Text style={[styles.emptyMsg, { color: theme.textMuted }]}>{c.emptyBookmarks}</Text>
                ) : (
                  userState.bookmarks.map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() => jumpTo(item.bookId, item.chapter, item.verse)}
                      style={[
                        styles.resultCard,
                        { backgroundColor: withAlpha(theme.surface, isDark ? 0.72 : 0.92), borderColor: glassControlBorder },
                      ]}
                    >
                      <View style={styles.rowBetween}>
                        <Text style={{ color: theme.primary, fontWeight: '800', fontSize: scFont(13) }}>
                          {getBookName(item.bookId, language)} {item.chapter}:{item.verse}
                        </Text>
                        <Pressable onPress={() => removeBookmark(item.id)} hitSlop={8}>
                          <Ionicons name="trash-outline" size={16} color={theme.textMuted} />
                        </Pressable>
                      </View>
                      <Text style={{ color: theme.text, fontSize: scFont(13.5) }} numberOfLines={3}>
                        {item.text}
                      </Text>
                    </Pressable>
                  ))
                )
              ) : null}

              {libraryTab === 'notes' ? (
                noteEntries.length === 0 ? (
                  <Text style={[styles.emptyMsg, { color: theme.textMuted }]}>{c.emptyNotes}</Text>
                ) : (
                  noteEntries.map((item) => {
                    const key = verseKey(item.bookId, item.chapter, item.verse);
                    return (
                      <Pressable
                        key={key}
                        onPress={() => jumpTo(item.bookId, item.chapter, item.verse)}
                        style={[
                          styles.resultCard,
                          { backgroundColor: withAlpha(theme.surface, isDark ? 0.72 : 0.92), borderColor: glassControlBorder },
                        ]}
                      >
                        <View style={styles.rowBetween}>
                          <Text style={{ color: theme.secondary, fontWeight: '800', fontSize: scFont(13) }}>
                            {getBookName(item.bookId, language)} {item.chapter}:{item.verse}
                          </Text>
                          <Pressable onPress={() => deleteNote(key)} hitSlop={8}>
                            <Ionicons name="trash-outline" size={16} color={theme.textMuted} />
                          </Pressable>
                        </View>
                        <Text style={{ color: theme.text, fontSize: scFont(13.5), fontWeight: '600' }}>
                          {item.content}
                        </Text>
                        <Text style={{ color: theme.textMuted, fontSize: scFont(12) }} numberOfLines={2}>
                          {item.verseText}
                        </Text>
                      </Pressable>
                    );
                  })
                )
              ) : null}

              {libraryTab === 'history' ? (
                userState.history.length === 0 ? (
                  <Text style={[styles.emptyMsg, { color: theme.textMuted }]}>{c.emptyHistory}</Text>
                ) : (
                  userState.history.map((item) => (
                    <Pressable
                      key={`${item.bookId}:${item.chapter}:${item.readAt}`}
                      onPress={() => jumpTo(item.bookId, item.chapter)}
                      style={[
                        styles.bookRow,
                        { backgroundColor: withAlpha(theme.surface, isDark ? 0.72 : 0.92), borderColor: glassControlBorder },
                      ]}
                    >
                      <Text style={{ color: theme.text, fontWeight: '700', fontSize: scFont(14.5) }}>
                        {getBookName(item.bookId, language)} {item.chapter}
                      </Text>
                      <Text style={{ color: theme.textMuted, fontSize: scFont(11.5) }}>
                        {item.version.toUpperCase()}
                      </Text>
                    </Pressable>
                  ))
                )
              ) : null}
            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>

      <Modal
        visible={plansModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setPlansModalOpen(false)}
      >
        <View style={[styles.fullModalBackdrop, { backgroundColor: withAlpha(theme.bg, 0.96) }]}>
          <SafeAreaView style={styles.flexOne}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text, fontSize: scFont(18) }]}>
                {c.plansTitle}
              </Text>
              <Pressable onPress={() => setPlansModalOpen(false)} hitSlop={10}>
                <Ionicons name="close" size={24} color={theme.textSoft} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}>
              {READING_PLANS.map((plan) => {
                const doneDays = userState.planProgress[plan.id] ?? [];
                const pct = Math.round((doneDays.length / plan.entries.length) * 100);
                const expanded = expandedPlanId === plan.id;

                return (
                  <GlassCard
                    key={plan.id}
                    radius={18}
                    isDark={isDark}
                    surfaceColor={theme.surface}
                    intensity={30}
                    contentStyle={{ padding: scSpace(14), gap: 10 }}
                  >
                    <Pressable
                      onPress={() => setExpandedPlanId(expanded ? '' : plan.id)}
                      style={{ gap: 6 }}
                    >
                      <View style={styles.rowBetween}>
                        <Text style={{ color: theme.text, fontSize: scFont(15.5), fontWeight: '800', flex: 1 }}>
                          {plan.title[language]}
                        </Text>
                        <Ionicons
                          name={expanded ? 'chevron-up' : 'chevron-down'}
                          size={18}
                          color={theme.textMuted}
                        />
                      </View>
                      <Text style={{ color: theme.textMuted, fontSize: scFont(12) }}>
                        {plan.subtitle[language]} · {c.plansProgress(doneDays.length, plan.entries.length)}
                      </Text>
                      <View style={[styles.progressTrack, { backgroundColor: withAlpha(theme.border, 0.7) }]}>
                        <View
                          style={[
                            styles.progressFill,
                            { width: `${pct}%`, backgroundColor: theme.primary },
                          ]}
                        />
                      </View>
                    </Pressable>

                    {expanded ? (
                      <View style={{ gap: 6, marginTop: 4 }}>
                        {plan.entries.map((entry) => {
                          const checked = doneDays.includes(entry.day);
                          return (
                            <View
                              key={entry.day}
                              style={[
                                styles.planDayRow,
                                { borderColor: withAlpha(theme.border, 0.7) },
                              ]}
                            >
                              <Pressable
                                onPress={() => togglePlanDay(plan.id, entry.day)}
                                style={styles.planCheckArea}
                              >
                                <Ionicons
                                  name={checked ? 'checkmark-circle' : 'ellipse-outline'}
                                  size={20}
                                  color={checked ? theme.primary : theme.textMuted}
                                />
                                <View>
                                  <Text
                                    style={{
                                      color: checked ? theme.textMuted : theme.text,
                                      fontSize: scFont(13),
                                      fontWeight: '700',
                                      textDecorationLine: checked ? 'line-through' : 'none',
                                    }}
                                  >
                                    {c.dayLabel(entry.day)} · {getBookName(entry.bookId, language)} {entry.chapter}
                                  </Text>
                                </View>
                              </Pressable>
                              <ScalePressable
                                onPress={() => jumpTo(entry.bookId, entry.chapter)}
                                style={[styles.planReadBtn, { backgroundColor: theme.secondarySoft }]}
                              >
                                <Text style={{ color: theme.secondary, fontSize: scFont(11.5), fontWeight: '800' }}>
                                  {c.plansReadBtn}
                                </Text>
                              </ScalePressable>
                            </View>
                          );
                        })}
                      </View>
                    ) : null}
                  </GlassCard>
                );
              })}
            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>

      <Modal
        visible={prefsModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setPrefsModalOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setPrefsModalOpen(false)}>
          <Pressable onPress={() => undefined}>
            <GlassSheet
              isDark={isDark}
              surfaceColor={theme.surface}
              borderColor={withAlpha(theme.borderStrong, 0.9)}
              bottomOffset={Math.max(insets.bottom, 16)}
            >
              <View style={{ gap: 8 }}>
                <Text style={[styles.sheetTitle, { color: theme.text, fontSize: scFont(17) }]}>
                  {c.settingsTitle}
                </Text>

                <View style={styles.rowBetween}>
                  <Text style={{ color: theme.text, fontSize: scFont(14), fontWeight: '600' }}>
                    {c.fontSize}
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <ScalePressable
                      onPress={() => updatePrefs({ fontSize: Math.max(14, fontSize - 1) })}
                      style={[styles.stepBtn, { backgroundColor: glassControlBg, borderColor: glassControlBorder }]}
                    >
                      <Text style={{ color: theme.text, fontWeight: '800' }}>A-</Text>
                    </ScalePressable>
                    <Text style={{ color: theme.primary, fontWeight: '800', width: 26, textAlign: 'center' }}>
                      {fontSize}
                    </Text>
                    <ScalePressable
                      onPress={() => updatePrefs({ fontSize: Math.min(28, fontSize + 1) })}
                      style={[styles.stepBtn, { backgroundColor: glassControlBg, borderColor: glassControlBorder }]}
                    >
                      <Text style={{ color: theme.text, fontWeight: '800' }}>A+</Text>
                    </ScalePressable>
                  </View>
                </View>

                <View style={{ gap: 6 }}>
                  <Text style={{ color: theme.text, fontSize: scFont(14), fontWeight: '600' }}>
                    {c.lineSpacing}
                  </Text>
                  <View style={styles.segmentRow}>
                    {(
                      [
                        [1.35, c.spacingCompact],
                        [1.58, c.spacingNormal],
                        [1.82, c.spacingRelaxed],
                      ] as Array<[number, string]>
                    ).map(([val, label]) => {
                      const active = Math.abs(lineHeightScale - val) < 0.05;
                      return (
                        <Pressable
                          key={val}
                          onPress={() => updatePrefs({ lineHeightScale: val })}
                          style={[
                            styles.segmentBtn,
                            {
                              backgroundColor: active ? withAlpha(theme.primary, 0.2) : glassControlBg,
                              borderColor: active ? theme.primary : glassControlBorder,
                            },
                          ]}
                        >
                          <Text
                            style={{
                              color: active ? theme.primary : theme.textSoft,
                              fontSize: scFont(12),
                              fontWeight: '700',
                            }}
                          >
                            {label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <View style={{ gap: 6 }}>
                  <Text style={{ color: theme.text, fontSize: scFont(14), fontWeight: '600' }}>
                    {c.fontStyle}
                  </Text>
                  <View style={styles.segmentRow}>
                    {[
                      { val: false, label: c.fontSans },
                      { val: true, label: c.fontSerif },
                    ].map((opt) => {
                      const active = serif === opt.val;
                      return (
                        <Pressable
                          key={String(opt.val)}
                          onPress={() => updatePrefs({ serif: opt.val })}
                          style={[
                            styles.segmentBtn,
                            {
                              backgroundColor: active ? withAlpha(theme.primary, 0.2) : glassControlBg,
                              borderColor: active ? theme.primary : glassControlBorder,
                            },
                          ]}
                        >
                          <Text
                            style={{
                              color: active ? theme.primary : theme.textSoft,
                              fontSize: scFont(13),
                              fontWeight: '700',
                              fontFamily: opt.val ? (Platform.OS === 'ios' ? 'Georgia' : 'serif') : undefined,
                            }}
                          >
                            {opt.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <View style={styles.rowBetween}>
                  <Text style={{ color: theme.text, fontSize: scFont(14) }}>{c.showNumbers}</Text>
                  <Switch
                    value={showVerseNumbers}
                    onValueChange={(v) => updatePrefs({ showVerseNumbers: v })}
                    trackColor={{ true: theme.primary, false: theme.border }}
                  />
                </View>

                <View style={styles.rowBetween}>
                  <Text style={{ color: theme.text, fontSize: scFont(14) }}>{c.versePerLine}</Text>
                  <Switch
                    value={versePerLine}
                    onValueChange={(v) => updatePrefs({ versePerLine: v })}
                    trackColor={{ true: theme.primary, false: theme.border }}
                  />
                </View>

                <Pressable
                  style={[styles.sheetBtn, { backgroundColor: glassControlBg, borderColor: glassControlBorder, justifyContent: 'center' }]}
                  onPress={() => {
                    setPrefsModalOpen(false);
                    setFocusMode(true);
                  }}
                >
                  <Ionicons name="expand-outline" size={16} color={theme.text} />
                  <Text style={{ color: theme.text, fontWeight: '700' }}>{c.focusMode}</Text>
                </Pressable>

                <Pressable style={styles.cancelBtn} onPress={() => setPrefsModalOpen(false)}>
                  <Text style={{ color: theme.textMuted, fontWeight: '700' }}>{c.close}</Text>
                </Pressable>
              </View>
            </GlassSheet>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={noteModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setNoteModalOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.backdrop}
        >
          <Pressable style={styles.flexOne} onPress={() => setNoteModalOpen(false)} />
          <GlassSheet
            isDark={isDark}
            surfaceColor={theme.surface}
            borderColor={withAlpha(theme.borderStrong, 0.9)}
            bottomOffset={Math.max(insets.bottom, 16)}
          >
            <View style={{ gap: 8 }}>
              <Text style={[styles.sheetTitle, { color: theme.text, fontSize: scFont(17) }]}>
                {c.noteTitle}
              </Text>
              {primarySelectedVerse ? (
                <Text style={{ color: theme.primary, fontSize: scFont(12.5), fontWeight: '700' }}>
                  {currentBookName} {chapter}:{primarySelectedVerse.number}
                </Text>
              ) : null}
              <TextInput
                value={noteDraft}
                onChangeText={setNoteDraft}
                placeholder={c.notePlaceholder}
                placeholderTextColor={theme.textMuted}
                multiline
                textAlignVertical="top"
                style={[
                  styles.noteInput,
                  {
                    color: theme.text,
                    backgroundColor: glassControlBg,
                    borderColor: glassControlBorder,
                  },
                ]}
              />
              <View style={styles.errorBtnRow}>
                {primaryNote ? (
                  <ScalePressable
                    onPress={() => {
                      deleteNote(primarySelectedKey);
                      setNoteModalOpen(false);
                    }}
                    style={[styles.secondaryBtn, { backgroundColor: glassControlBg, borderColor: glassControlBorder }]}
                  >
                    <Ionicons name="trash-outline" size={16} color="#F87171" />
                    <Text style={{ color: '#F87171', fontWeight: '700' }}>{c.delete}</Text>
                  </ScalePressable>
                ) : null}
                <ScalePressable
                  onPress={handleSaveNote}
                  style={[styles.primaryBtn, { backgroundColor: theme.primary, flex: 1 }]}
                >
                  <Text style={{ color: theme.primaryText, fontWeight: '800' }}>{c.save}</Text>
                </ScalePressable>
              </View>
            </View>
          </GlassSheet>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={compareModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCompareModalOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setCompareModalOpen(false)}>
          <Pressable onPress={() => undefined}>
            <GlassSheet
              isDark={isDark}
              surfaceColor={theme.surface}
              borderColor={withAlpha(theme.borderStrong, 0.9)}
              bottomOffset={Math.max(insets.bottom, 16)}
            >
              <View style={{ gap: 8 }}>
                <Text style={[styles.sheetTitle, { color: theme.text, fontSize: scFont(17) }]}>
                  {c.compareTitle}
                </Text>
                {primarySelectedVerse ? (
                  <Text style={{ color: theme.primary, fontSize: scFont(13), fontWeight: '800' }}>
                    {currentBookName} {chapter}:{primarySelectedVerse.number}
                  </Text>
                ) : null}

                {compareLoading ? (
                  <View style={{ paddingVertical: 24, alignItems: 'center' }}>
                    <ActivityIndicator size="small" color={theme.primary} />
                  </View>
                ) : (
                  <ScrollView style={{ maxHeight: 360 }} contentContainerStyle={{ gap: 10 }}>
                    {compareItems.map(({ version, text }) => (
                      <View
                        key={version.id}
                        style={[
                          styles.resultCard,
                          { backgroundColor: glassControlBg, borderColor: glassControlBorder },
                        ]}
                      >
                        <Text style={{ color: theme.primary, fontSize: scFont(11.5), fontWeight: '800' }}>
                          {version.name} ({version.shortLabel})
                        </Text>
                        <Text style={{ color: text ? theme.text : theme.textMuted, fontSize: scFont(14), lineHeight: Math.round(scFont(21)) }}>
                          {text ?? c.compareUnavailable}
                        </Text>
                      </View>
                    ))}
                  </ScrollView>
                )}

                <Pressable style={styles.cancelBtn} onPress={() => setCompareModalOpen(false)}>
                  <Text style={{ color: theme.textMuted, fontWeight: '700' }}>{c.close}</Text>
                </Pressable>
              </View>
            </GlassSheet>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={cardModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCardModalOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setCardModalOpen(false)}>
          <Pressable onPress={() => undefined}>
            <GlassSheet
              isDark={isDark}
              surfaceColor={theme.surface}
              borderColor={withAlpha(theme.borderStrong, 0.9)}
              bottomOffset={Math.max(insets.bottom, 16)}
            >
              <View style={{ gap: 8 }}>
                <Text style={[styles.sheetTitle, { color: theme.text, fontSize: scFont(17) }]}>
                  {c.cardTitle}
                </Text>

                <LinearGradient
                  colors={activeCardTheme.colors}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.verseCardPreview}
                >
                  <Text
                    style={{
                      color: activeCardTheme.textColor,
                      fontSize: scFont(16),
                      lineHeight: Math.round(scFont(24)),
                      fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
                      textAlign: 'center',
                    }}
                  >
                    “{selectedBodyText}”
                  </Text>
                  <Text
                    style={{
                      color: activeCardTheme.accentColor,
                      fontSize: scFont(12.5),
                      fontWeight: '800',
                      letterSpacing: 1,
                      marginTop: 14,
                    }}
                  >
                    {selectedRefText} · {currentVersion.shortLabel}
                  </Text>
                  <Text style={{ color: withAlpha(activeCardTheme.textColor, 0.55), fontSize: scFont(10), marginTop: 6 }}>
                    MERS
                  </Text>
                </LinearGradient>

                <View style={styles.colorRow}>
                  {CARD_THEMES.map((ct) => (
                    <Pressable
                      key={ct.id}
                      onPress={() => setCardThemeId(ct.id)}
                      style={[
                        styles.cardThemeDot,
                        {
                          backgroundColor: ct.colors[1],
                          borderColor: ct.id === cardThemeId ? theme.primary : glassControlBorder,
                        },
                      ]}
                    />
                  ))}
                </View>

                <Text style={{ color: theme.textMuted, fontSize: scFont(11.5), textAlign: 'center' }}>
                  {c.cardHint}
                </Text>

                <ScalePressable
                  onPress={() => {
                    void handleShareSelection();
                  }}
                  style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
                >
                  <Ionicons name="share-outline" size={16} color={theme.primaryText} />
                  <Text style={{ color: theme.primaryText, fontWeight: '800' }}>{c.share}</Text>
                </ScalePressable>
                <Pressable style={styles.cancelBtn} onPress={() => setCardModalOpen(false)}>
                  <Text style={{ color: theme.textMuted, fontWeight: '700' }}>{c.close}</Text>
                </Pressable>
              </View>
            </GlassSheet>
          </Pressable>
        </Pressable>
      </Modal>

      <BibleBookInfoModal
        visible={bookInfoOpen}
        bookId={bookId}
        onClose={() => setBookInfoOpen(false)}
      />
    </SafeAreaView>
  );

  return screenTree as unknown as React.ReactElement;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  flexOne: { flex: 1 },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  headerWrap: { zIndex: 10 },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  selectorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 7,
    flexShrink: 1,
  },
  selectorPillText: { fontWeight: '800', flexShrink: 1 },
  versionPill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginLeft: 'auto',
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  streakPill: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  focusExitAnchor: {
    position: 'absolute',
    right: 14,
    zIndex: 20,
  },
  focusExitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  readerContent: { gap: 16 },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  chapterHeader: { alignItems: 'center', gap: 2, paddingVertical: 6 },
  chapterBookRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  chapterBookLabel: { fontWeight: '800', letterSpacing: 2.2 },
  chapterBigNum: { fontWeight: '800' },
  chapterMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
  cacheTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  centerBox: { alignItems: 'center', justifyContent: 'center', paddingVertical: 48, gap: 10 },
  errorBtnRow: { flexDirection: 'row', gap: 10, width: '100%' },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  verseList: { gap: 4 },
  verseRow: {
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  verseMetaIcons: {
    flexDirection: 'row',
    gap: 5,
    marginTop: 3,
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 12,
  },
  navBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  navBtnRight: { justifyContent: 'flex-end' },
  selectionBarAnchor: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 30,
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  colorDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearColorBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 2,
  },
  actionItem: { alignItems: 'center', gap: 3, paddingHorizontal: 4 },
  actionItemDisabled: { opacity: 0.4 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.52)',
    justifyContent: 'flex-end',
  },
  fullModalBackdrop: { flex: 1 },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  modalTitle: { fontWeight: '800' },
  pickerControls: { paddingHorizontal: 16, gap: 10, paddingBottom: 10 },
  searchBarRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingBottom: 12 },
  searchInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  segmentRow: { flexDirection: 'row', gap: 8 },
  segmentBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 9,
    alignItems: 'center',
  },
  bookRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  chapterGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    padding: 16,
  },
  chapterCell: {
    width: '17.8%',
    aspectRatio: 1,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetTitle: { fontWeight: '800' },
  sheetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    padding: 13,
  },
  cancelBtn: { alignItems: 'center', paddingVertical: 10 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  recentChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  resultCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 5,
  },
  libTab: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  emptyMsg: { textAlign: 'center', paddingVertical: 36, fontSize: 14 },
  progressTrack: { height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  planDayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 8,
    gap: 8,
  },
  planCheckArea: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  planReadBtn: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  stepBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  noteInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    minHeight: 110,
    fontSize: 14.5,
  },
  verseCardPreview: {
    borderRadius: 18,
    paddingVertical: 30,
    paddingHorizontal: 22,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 190,
  },
  cardThemeDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
  },
});