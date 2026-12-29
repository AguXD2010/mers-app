// src/app/index.tsx (sin cambios respecto al bloque de donaciones: se mantiene limpio)
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { LatestInstagramCard } from "../components/LatestInstagramCard";
import {
  FadeSlideIn,
  FloatingOrb,
  GlassAmbientOrbs,
  GlassCard,
  GlassSheet,
  PulseDot,
  ScalePressable,
  getFloatingTabClearance,
  isDarkColor,
  withAlpha,
} from "../components/MersMotion";
import { ReactionBurst } from "../components/ReactionBurst";
import { ScheduleManagerModal } from "../components/ScheduleManagerModal";
import { useMers } from "../context/MersContext";
import {
  CHURCH_INFO,
  SOCIAL_PROFILES,
  YOUTUBE_CHANNEL_URL,
  formatDateEs,
  getRvr1960ReadUrl,
} from "../data/mersData";
import { LANGUAGE_OPTIONS, type LanguageCode } from "../i18n/translations";
import { getCachedBroadcastImage } from "../services/communityMediaService";
import { useEsBibliaVerse } from "../services/esBibliaService";
import {
  DAY_LABELS,
  useWeeklyActivities,
} from "../services/weeklyScheduleStore";

const MERS_LOGO = require("../../assets/images/mers-logo.png");

const CONTACT_PHONE_DISPLAY = "+56 9 8388 4362";
const CONTACT_PHONE_TEL = "tel:+56983884362";
const CONTACT_WHATSAPP_URL = "https://wa.me/56983884362";
const CONTACT_WHATSAPP_SCHEME = "whatsapp://send?phone=56983884362";

const CONTACT_COPY: Record<
  LanguageCode,
  { label: string; call: string; whatsapp: string }
> = {
  es: { label: "Contáctanos", call: "Llamar", whatsapp: "WhatsApp" },
  en: { label: "Contact us", call: "Call", whatsapp: "WhatsApp" },
  pt: { label: "Fale conosco", call: "Ligar", whatsapp: "WhatsApp" },
  fr: { label: "Contactez-nous", call: "Appeler", whatsapp: "WhatsApp" },
};

const LIVE_UI_COPY: Record<
  LanguageCode,
  { watchHere: string; audioOnly: string; fullscreenHint: string }
> = {
  es: {
    watchHere: "Ver aquí",
    audioOnly: "Solo audio",
    fullscreenHint: "Pantalla completa",
  },
  en: {
    watchHere: "Watch here",
    audioOnly: "Audio only",
    fullscreenHint: "Fullscreen",
  },
  pt: {
    watchHere: "Assistir aqui",
    audioOnly: "Só áudio",
    fullscreenHint: "Tela cheia",
  },
  fr: {
    watchHere: "Regarder ici",
    audioOnly: "Audio seul",
    fullscreenHint: "Plein écran",
  },
};

const EXTRA_SCHEDULE_COPY: Record<
  LanguageCode,
  { manage: string; extraBadge: string }
> = {
  es: { manage: "Gestionar", extraBadge: "Actividad" },
  en: { manage: "Manage", extraBadge: "Activity" },
  pt: { manage: "Gerenciar", extraBadge: "Atividade" },
  fr: { manage: "Gérer", extraBadge: "Activité" },
};

const VERSE_STATUS_COPY: Record<
  LanguageCode,
  {
    loading: string;
    retry: string;
    parseError: (ref: string) => string;
    notFoundError: (ref: string) => string;
    emptyError: (ref: string) => string;
    networkError: string;
  }
> = {
  es: {
    loading: "Cargando versículo…",
    retry: "Reintentar",
    parseError: (ref) => `Formato de referencia no reconocido: "${ref}".`,
    notFoundError: (ref) =>
      `No se encontró el versículo "${ref}" en el capítulo.`,
    emptyError: (ref) => `La API no devolvió versículos para "${ref}".`,
    networkError: "Sin conexión con esBiblia.net o tiempo de espera agotado.",
  },
  en: {
    loading: "Loading verse…",
    retry: "Retry",
    parseError: (ref) => `Unrecognized reference format: "${ref}".`,
    notFoundError: (ref) => `Verse "${ref}" was not found in that chapter.`,
    emptyError: (ref) => `The API returned no verses for "${ref}".`,
    networkError: "Could not reach esBiblia.net or request timed out.",
  },
  pt: {
    loading: "Carregando versículo…",
    retry: "Tentar novamente",
    parseError: (ref) => `Formato de referência não reconhecido: "${ref}".`,
    notFoundError: (ref) => `Versículo "${ref}" não encontrado neste capítulo.`,
    emptyError: (ref) => `A API não retornou versículos para "${ref}".`,
    networkError: "Sem conexão com esBiblia.net.",
  },
  fr: {
    loading: "Chargement du verset…",
    retry: "Réessayer",
    parseError: (ref) => `Format de référence non reconnu : "${ref}".`,
    notFoundError: (ref) => `Verset "${ref}" introuvable dans ce chapitre.`,
    emptyError: (ref) => `L'API n'a renvoyé aucun verset pour "${ref}".`,
    networkError: "Impossible de joindre esBiblia.net.",
  },
};

const EASTER_EGG_COPY: Record<
  LanguageCode,
  {
    eyebrow: string;
    title: string;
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
    eyebrow: "Agradecimientos especiales",
    title: "Agradecimientos especiales",
    legacyLabel: "Genaro Quinteros.",
    fatherQuote:
      "Cuando necesites respuesta para tu vida, primero busca aquí y encontrarás todas las respuestas. En este libro Santo encontrarás la vida y con él el verdadero propósito para tu vida. Este es mi mejor legado para ti. Con amor, tu padre.",
    thanksLabel: "Agradecimientos",
    thanksBody:
      "Él me enseñó a volver a este libro antes de buscar en cualquier otro lado, a sostener lo que creo y a hacer las cosas bien y terminar lo que empiezo. Esta app te la dedidco a ti y a todas las personas que me ayudaron a arreglarla com Gabriel Y., Migue M. Marion M. y muchos mas.",
    closing: "Con Gratitud Agustín Q. (Piru) — Desarrollador.",
    credit: "MERS",
    close: "Cerrar",
  },
  en: {
    eyebrow: "Special thanks",
    title: "Special thanks",
    legacyLabel: "Genaro Quinteros.",
    fatherQuote:
      "When you need an answer for your life, look here first and you will find all the answers. In this Holy Book you will find life and with it the true purpose for your life. This is my greatest legacy to you. With love, your father.",
    thanksLabel: "Thanks",
    thanksBody:
      "He taught me to return to this book before looking anywhere else, to stand by what I believe, and to do things well and finish what I start. I dedicate this app to you and to everyone who helped me fix it, such as Gabriel Y., Migue M., Marion M., and many others.",
    closing: "With gratitude, Agustín Q. (Piru) — Developer.",
    credit: "MERS",
    close: "Close",
  },
  pt: {
    eyebrow: "Agradecimentos especiais",
    title: "Agradecimentos especiais",
    legacyLabel: "Genaro Quinteros.",
    fatherQuote:
      "Quando você precisar de resposta para a sua vida, procure aqui primeiro e encontrará todas as respostas. Neste Livro Santo você encontrará a vida e com ele o verdadeiro propósito para a sua vida. Este é o meu melhor legado para você. Com amor, seu pai.",
    thanksLabel: "Agradecimentos",
    thanksBody:
      "Ele me ensinou a voltar a este livro antes de procurar em qualquer outro lugar, a sustentar o que creio e a fazer as coisas bem e terminar o que começo. Dedico este app a você e a todas as pessoas que me ajudaram a consertá-lo, como Gabriel Y., Migue M., Marion M. e muitos outros.",
    closing: "Com gratidão, Agustín Q. (Piru) — Desenvolvedor.",
    credit: "MERS",
    close: "Fechar",
  },
  fr: {
    eyebrow: "Remerciements spéciaux",
    title: "Remerciements spéciaux",
    legacyLabel: "Genaro Quinteros.",
    fatherQuote:
      "Quand tu as besoin d’une réponse pour ta vie, cherche d’abord ici et tu trouveras toutes les réponses. Dans ce Livre saint tu trouveras la vie et avec lui le véritable sens de ta vie. C’est mon meilleur héritage pour toi. Avec amour, ton père.",
    thanksLabel: "Remerciements",
    thanksBody:
      "Il m’a appris à revenir à ce livre avant de chercher ailleurs, à tenir ce que je crois, à bien faire les choses et à finir ce que je commence. Je te dédie cette application ainsi qu’à toutes les personnes qui m’ont aidé à la réparer, comme Gabriel Y., Migue M., Marion M. et bien d’autres.",
    closing: "Avec gratitude, Agustín Q. (Piru) — Développeur.",
    credit: "MERS",
    close: "Fermer",
  },
};

function BroadcastPhoto({ uri }: { uri: string }) {
  const [resolvedUri, setResolvedUri] = useState(uri);

  useEffect(() => {
    let active = true;
    setResolvedUri(uri);
    if (uri.startsWith("http://") || uri.startsWith("https://")) {
      void getCachedBroadcastImage(uri).then((cached) => {
        if (active && cached) setResolvedUri(cached);
      });
    }
    return () => {
      active = false;
    };
  }, [uri]);

  return (
    <Image
      source={{ uri: resolvedUri }}
      style={styles.broadcastImage}
      resizeMode="cover"
    />
  );
}

export default function HomeScreen() {
  const {
    theme,
    t,
    language,
    setLanguage,
    scFont,
    scSpace,
    currentAccount,
    isAdmin,
    isModerator,
    isPastor,
    openInAppVideo,
    videos,
    dailyVerse,
    broadcasts,
    isSyncingVideos,
    isLive,
    liveVideoId,
    liveTitle,
    isCheckingLive,
    refreshLiveStatus,
    refreshAll,
    toggleVideoLike,
    toggleFavoriteVideo,
    toggleVerseLike,
    toggleFavoriteVerse,
    toggleBroadcastLike,
    deleteBroadcast,
  } = useMers();

  const insets = useSafeAreaInsets();
  const isDark = isDarkColor(theme.bg);
  const bottomClearance = getFloatingTabClearance(insets.bottom, scSpace);
  const glassControlBg = withAlpha(theme.surfaceAlt, isDark ? 0.54 : 0.72);
  const glassControlBorder = withAlpha(isDark ? "#FFFFFF" : "#18181B", 0.14);
  const subtlePillBg = withAlpha(
    isDark ? "#FFFFFF" : "#18181B",
    isDark ? 0.08 : 0.06,
  );
  const subtlePillBorder = withAlpha(
    isDark ? "#FFFFFF" : "#18181B",
    isDark ? 0.2 : 0.14,
  );
  const modalBackdropColor = isDark ? "rgba(0,0,0,0.6)" : "rgba(0,0,0,0.35)";
  const likeColor = isDark ? "#F87171" : "#EF4444";
  const likeTextColor = isDark ? "#F87171" : "#DC2626";

  const canManageSchedule = isModerator || isPastor;
  const canDeleteBroadcast = isAdmin || isModerator || isPastor;
  const { activities: weeklyActivities } = useWeeklyActivities();
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [directionsOpen, setDirectionsOpen] = useState(false);
  const [langModalOpen, setLangModalOpen] = useState(false);
  const [easterEggOpen, setEasterEggOpen] = useState(false);
  const [isHoldingVerse, setIsHoldingVerse] = useState(false);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current);
      }
    };
  }, []);

  const startVerseHold = () => {
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    setIsHoldingVerse(true);
    holdTimerRef.current = setTimeout(() => {
      setIsHoldingVerse(false);
      setEasterEggOpen(true);
    }, 3000);
  };

  const cancelVerseHold = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setIsHoldingVerse(false);
  };

  const liveUi = LIVE_UI_COPY[language];
  const extraScheduleCopy = EXTRA_SCHEDULE_COPY[language];
  const verseStatusCopy = VERSE_STATUS_COPY[language];
  const eggCopy = EASTER_EGG_COPY[language];

  const openUrl = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(t.common.openErrorTitle, t.common.openErrorMsg);
    }
  };

  const openWhatsAppContact = async () => {
    try {
      await Linking.openURL(CONTACT_WHATSAPP_URL);
    } catch {
      try {
        await Linking.openURL(CONTACT_WHATSAPP_SCHEME);
      } catch {
        Alert.alert(t.common.openErrorTitle, t.common.openErrorMsg);
      }
    }
  };

  const extractYouTubeId = (url?: string, fallbackId?: string): string => {
    if (url) {
      const match = url.match(
        /(?:v=|youtu\.be\/|embed\/|live\/)([a-zA-Z0-9_-]{11})/,
      );
      if (match?.[1]) return match[1];
    }
    if (fallbackId && /^[a-zA-Z0-9_-]{11}$/.test(fallbackId)) return fallbackId;
    return "";
  };

  const openVideo = (
    video: { id: string; url: string; title: string },
    isLiveVideo = false,
  ) => {
    const videoId = extractYouTubeId(video.url, video.id);
    if (videoId) {
      openInAppVideo({ videoId, title: video.title, isLive: isLiveVideo });
    } else {
      openUrl(video.url);
    }
  };

  const openLiveInApp = (startAudioOnly = false) => {
    const videoId = liveVideoId
      ? extractYouTubeId(liveVideoId, liveVideoId)
      : "";
    if (videoId) {
      openInAppVideo({
        videoId,
        title: liveTitle || t.home.liveTitle,
        isLive: true,
        startAudioOnly,
      });
    } else if (liveVideoId) {
      openUrl(`https://www.youtube.com/watch?v=${liveVideoId}`);
    } else {
      openUrl(YOUTUBE_CHANNEL_URL);
    }
  };

  const requireAuthAlert = (result: {
    ok: boolean;
    requiresAuth?: boolean;
  }) => {
    if (!result.ok && result.requiresAuth) {
      Alert.alert(t.common.accountRequiredTitle, t.common.accountRequiredMsg, [
        { text: t.common.notNow, style: "cancel" },
        { text: t.common.goToProfile, onPress: () => router.push("/perfil") },
      ]);
    }
  };

  const handleToggleBroadcastLike = async (broadcastId: string) => {
    try {
      const res = await Promise.resolve(toggleBroadcastLike(broadcastId));
      requireAuthAlert(res);
    } catch {
      Alert.alert(t.common.openErrorTitle, t.common.openErrorMsg);
    }
  };

  const handleDeleteBroadcast = (broadcastId: string) => {
    Alert.alert(t.community.deleteTitle, t.community.deleteMsg, [
      { text: t.common.cancel, style: "cancel" },
      {
        text: t.community.deleteBtn,
        style: "destructive",
        onPress: async () => {
          try {
            const res = await deleteBroadcast(broadcastId);
            if (!res.ok) {
              if (res.requiresAuth) {
                Alert.alert(
                  t.common.accountRequiredTitle,
                  t.common.accountRequiredMsg,
                  [
                    { text: t.common.notNow, style: "cancel" },
                    {
                      text: t.common.goToProfile,
                      onPress: () => router.push("/perfil"),
                    },
                  ],
                );
              } else {
                Alert.alert(
                  t.community.deleteTitle,
                  res.error ?? t.common.openErrorMsg,
                );
              }
            }
          } catch {
            Alert.alert(t.community.deleteTitle, t.common.openErrorMsg);
          }
        },
      },
    ]);
  };

  const verseLiked =
    currentAccount?.likedVerseIds.includes(dailyVerse.id) ?? false;
  const verseFav = currentAccount?.favoriteVerseId === dailyVerse.id;
  const {
    reference: localizedVerseRef,
    text: localizedVerseText,
    versionLabel: verseVersionLabel,
    loading: verseLoading,
    errorReason: verseErrorReason,
    isSpanishFallback: verseIsSpanishFallback,
    retry: retryVerse,
  } = useEsBibliaVerse(dailyVerse.reference, language, {
    spanishText: dailyVerse.licensedText,
    version: "rvr",
    spanishVersionLabel: dailyVerse.version,
    allowSpanishFallback: true,
  });

  const encodedAddress = encodeURIComponent(CHURCH_INFO.address);
  const currentLangShort =
    LANGUAGE_OPTIONS.find((l) => l.code === language)?.short ?? "ES";
  const safeLiveId =
    isLive && liveVideoId ? extractYouTubeId(liveVideoId, liveVideoId) : "";
  const latestVideos = videos.slice(0, 7);

  const openDirections = async (app: "google" | "waze" | "apple") => {
    setDirectionsOpen(false);
    const urls = {
      google: `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`,
      waze: `https://waze.com/ul?q=${encodedAddress}&navigate=yes`,
      apple: `http://maps.apple.com/?daddr=${encodedAddress}`,
    };
    await openUrl(urls[app]);
  };

  const shareAddress = async () => {
    try {
      await Share.share({
        message: `${CHURCH_INFO.fullName} (${CHURCH_INFO.shortName})\n${CHURCH_INFO.address}`,
      });
    } catch {
      Alert.alert(t.common.openErrorTitle, t.common.shareErrorMsg);
    }
  };

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.safeArea, { backgroundColor: theme.bg }]}
    >
      <GlassAmbientOrbs
        primary={theme.primary}
        secondary={theme.secondary}
        glow={theme.accentGlow}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: scSpace(14),
            paddingHorizontal: scSpace(16),
            paddingBottom: bottomClearance,
            gap: scSpace(16),
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isSyncingVideos}
            onRefresh={refreshAll}
            tintColor={theme.primary}
          />
        }
      >
        {/* 1. MERS — Hero Header flotante en vidrio */}
        <FadeSlideIn delay={0} distance={10}>
          <GlassCard
            radius={24}
            isDark={isDark}
            gradientColors={theme.heroGradient}
            borderColor={withAlpha(theme.borderStrong, 0.9)}
            intensity={42}
            contentStyle={{ padding: scSpace(16), gap: scSpace(14) }}
          >
            <FloatingOrb
              color={theme.accentGlow}
              size={150}
              duration={6200}
              style={{ top: -55, right: -40 }}
            />
            <FloatingOrb
              color={withAlpha(theme.textMuted, isDark ? 0.1 : 0.12)}
              size={110}
              duration={5200}
              style={{ bottom: -45, left: -30 }}
            />

            <View style={styles.heroTopRow}>
              <View
                style={[
                  styles.livePill,
                  {
                    backgroundColor: isLive ? theme.liveSoft : subtlePillBg,
                    borderColor: isLive ? theme.live : subtlePillBorder,
                  },
                ]}
              >
                <PulseDot
                  color={isLive ? theme.live : theme.primary}
                  size={7}
                  active={isLive}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.livePillText,
                    {
                      color: isLive
                        ? isDark
                          ? "#FECACA"
                          : "#B91C1C"
                        : theme.primary,
                      fontSize: scFont(10),
                    },
                  ]}
                >
                  {isLive ? t.home.liveBadge : t.home.officialChannel}
                </Text>
              </View>

              <ScalePressable
                onPress={() => setLangModalOpen(true)}
                style={[
                  styles.langBtn,
                  {
                    backgroundColor: withAlpha(
                      isDark ? "#FFFFFF" : "#18181B",
                      isDark ? 0.1 : 0.06,
                    ),
                    borderColor: subtlePillBorder,
                  },
                ]}
              >
                <Ionicons name="globe-outline" size={14} color={theme.gold} />
                <Text
                  style={[
                    styles.langBtnText,
                    { color: theme.text, fontSize: scFont(11) },
                  ]}
                >
                  {currentLangShort}
                </Text>
              </ScalePressable>
            </View>

            <View style={styles.brandRow}>
              <LinearGradient
                colors={[theme.primary, theme.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[
                  styles.logoFrame,
                  { width: scSpace(64), height: scSpace(64) },
                ]}
              >
                <Image
                  source={MERS_LOGO}
                  style={styles.logo}
                  resizeMode="cover"
                />
              </LinearGradient>

              <View style={styles.flexOne}>
                <Text
                  style={[
                    styles.eyebrow,
                    { color: theme.primary, fontSize: scFont(11) },
                  ]}
                >
                  {CHURCH_INFO.shortName}
                </Text>
                <Text
                  numberOfLines={2}
                  style={[
                    styles.title,
                    {
                      color: theme.text,
                      fontSize: scFont(19),
                      lineHeight: Math.round(scFont(23)),
                    },
                  ]}
                >
                  {CHURCH_INFO.fullName}
                </Text>
                <Text
                  style={[
                    styles.subtitle,
                    { color: theme.textSoft, fontSize: scFont(13) },
                  ]}
                >
                  {t.home.tagline}
                </Text>
              </View>
            </View>
          </GlassCard>
        </FadeSlideIn>

        {/* 2. Transmisión conectada — Estado en vivo */}
        <FadeSlideIn delay={70}>
          {isLive && liveVideoId ? (
            <GlassCard
              radius={20}
              isDark={isDark}
              surfaceColor={theme.surface}
              borderColor={withAlpha(theme.live, 0.72)}
              intensity={36}
              contentStyle={{ padding: scSpace(13), gap: scSpace(11) }}
            >
              <View style={styles.rowBetween}>
                <View style={styles.liveCardHeaderLeft}>
                  <PulseDot color={theme.live} size={8} active />
                  <View style={styles.flexOne}>
                    <Text
                      style={[
                        styles.liveCardTitle,
                        { color: theme.text, fontSize: scFont(15) },
                      ]}
                    >
                      {t.home.liveTitle}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.metaText,
                        { color: theme.textMuted, fontSize: scFont(12) },
                      ]}
                    >
                      {liveTitle || t.home.liveSubtitle}
                    </Text>
                  </View>
                </View>

                <ScalePressable
                  onPress={() => openLiveInApp(false)}
                  style={[
                    styles.smallActionBtn,
                    { backgroundColor: theme.liveSoft },
                  ]}
                >
                  <Ionicons
                    name="expand-outline"
                    size={16}
                    color={theme.live}
                  />
                </ScalePressable>
              </View>

              <ScalePressable
                onPress={() => openLiveInApp(false)}
                scaleTo={0.985}
                style={styles.livePreviewWrap}
              >
                {safeLiveId ? (
                  <Image
                    source={{
                      uri: `https://i.ytimg.com/vi/${safeLiveId}/hqdefault.jpg`,
                    }}
                    style={styles.livePreviewImg}
                    resizeMode="cover"
                  />
                ) : null}
                <View style={styles.livePreviewOverlay}>
                  <View
                    style={[
                      styles.livePlayCircle,
                      { backgroundColor: theme.live },
                    ]}
                  >
                    <Ionicons
                      name="play"
                      size={28}
                      color="#FFFFFF"
                      style={{ marginLeft: 3 }}
                    />
                  </View>
                </View>
                <View
                  style={[
                    styles.livePreviewBadge,
                    { backgroundColor: theme.live },
                  ]}
                >
                  <View style={styles.livePreviewDot} />
                  <Text
                    style={[
                      styles.livePreviewBadgeText,
                      { fontSize: scFont(10.5) },
                    ]}
                  >
                    {t.home.liveBadge}
                  </Text>
                </View>
                <View style={styles.livePreviewFsHint}>
                  <Ionicons name="expand-outline" size={13} color="#FFFFFF" />
                  <Text
                    style={[
                      styles.livePreviewHintText,
                      { fontSize: scFont(10.5) },
                    ]}
                  >
                    {liveUi.fullscreenHint}
                  </Text>
                </View>
              </ScalePressable>

              <View style={styles.btnRow}>
                <ScalePressable
                  onPress={() => openLiveInApp(false)}
                  style={[
                    styles.primaryBtn,
                    { backgroundColor: theme.live, flex: 1 },
                  ]}
                >
                  <Ionicons
                    name="play-circle-outline"
                    size={18}
                    color="#FFFFFF"
                  />
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.primaryBtnText,
                      { color: "#FFFFFF", fontSize: scFont(13.5) },
                    ]}
                  >
                    {liveUi.watchHere}
                  </Text>
                </ScalePressable>

                <ScalePressable
                  onPress={() => openLiveInApp(true)}
                  style={[
                    styles.secondaryBtn,
                    {
                      backgroundColor: glassControlBg,
                      borderColor: glassControlBorder,
                      paddingHorizontal: scSpace(14),
                    },
                  ]}
                >
                  <Ionicons
                    name="headset-outline"
                    size={17}
                    color={theme.gold}
                  />
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.secondaryBtnText,
                      { color: theme.text, fontSize: scFont(13) },
                    ]}
                  >
                    {liveUi.audioOnly}
                  </Text>
                </ScalePressable>
              </View>
            </GlassCard>
          ) : (
            <GlassCard
              radius={16}
              isDark={isDark}
              surfaceColor={theme.surface}
              intensity={30}
              contentStyle={[
                styles.offlineCompactInner,
                {
                  paddingVertical: scSpace(10),
                  paddingHorizontal: scSpace(12),
                },
              ]}
            >
              <View
                style={[
                  styles.offlineIconWrap,
                  { backgroundColor: glassControlBg },
                ]}
              >
                <Ionicons
                  name="videocam-off-outline"
                  size={18}
                  color={theme.offline}
                />
              </View>
              <View style={styles.flexOne}>
                <View style={styles.offlineTitleRow}>
                  <View
                    style={[
                      styles.offlineDot,
                      { backgroundColor: theme.offline },
                    ]}
                  />
                  <Text
                    style={[
                      styles.offlineTitle,
                      { color: theme.text, fontSize: scFont(13) },
                    ]}
                  >
                    {t.home.offlineTitle}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.metaSmall,
                    { color: theme.textMuted, fontSize: scFont(11.5) },
                  ]}
                >
                  {t.home.nextStreamHint}
                </Text>
              </View>

              <ScalePressable
                onPress={refreshLiveStatus}
                style={[
                  styles.compactIconBtn,
                  {
                    backgroundColor: glassControlBg,
                    borderColor: glassControlBorder,
                  },
                ]}
              >
                {isCheckingLive ? (
                  <ActivityIndicator size="small" color={theme.primary} />
                ) : (
                  <Ionicons
                    name="refresh-outline"
                    size={16}
                    color={theme.gold}
                  />
                )}
              </ScalePressable>

              <ScalePressable
                onPress={() => openUrl(YOUTUBE_CHANNEL_URL)}
                style={[
                  styles.compactIconBtn,
                  {
                    backgroundColor: theme.secondarySoft,
                    borderColor: withAlpha(theme.borderStrong, 0.8),
                  },
                ]}
              >
                <Ionicons name="logo-youtube" size={16} color="#EF4444" />
              </ScalePressable>
            </GlassCard>
          )}
        </FadeSlideIn>

        {/* 3. Canal de difusión */}
        <FadeSlideIn delay={120} style={styles.section}>
          <View style={styles.rowBetween}>
            <Text
              style={[
                styles.sectionTitle,
                { color: theme.text, fontSize: scFont(16) },
              ]}
            >
              {t.home.broadcastTitle}
            </Text>
            <Pressable onPress={() => router.push("/comunidad")}>
              <Text
                style={[
                  styles.sectionAction,
                  { color: theme.primary, fontSize: scFont(13) },
                ]}
              >
                {t.home.goToCommunity}
              </Text>
            </Pressable>
          </View>

          {broadcasts.map((post) => {
            const liked =
              currentAccount?.likedBroadcastIds.includes(post.id) ?? false;
            const copy = post.localized[language] ?? post.localized.es;
            return (
              <GlassCard
                key={post.id}
                radius={18}
                isDark={isDark}
                surfaceColor={theme.surface}
                intensity={30}
                contentStyle={{ padding: scSpace(15), gap: scSpace(10) }}
              >
                <View style={styles.rowBetween}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      flexWrap: "wrap",
                      flexShrink: 1,
                    }}
                  >
                    <View
                      style={[
                        styles.tagBadge,
                        { backgroundColor: theme.secondarySoft },
                      ]}
                    >
                      <Ionicons
                        name="megaphone-outline"
                        size={12}
                        color={theme.gold}
                      />
                      <Text
                        style={[
                          styles.tagText,
                          { color: theme.secondary, fontSize: scFont(11) },
                        ]}
                      >
                        {t.broadcastTags[post.tag]}
                      </Text>
                    </View>

                    {post.isPastorsOnly ? (
                      <View
                        style={[
                          styles.tagBadge,
                          { backgroundColor: withAlpha(theme.primary, 0.14) },
                        ]}
                      >
                        <Ionicons
                          name="lock-closed-outline"
                          size={12}
                          color={theme.gold}
                        />
                        <Text
                          style={[
                            styles.tagText,
                            { color: theme.primary, fontSize: scFont(11) },
                          ]}
                        >
                          {t.community.onlyPastors}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text
                    style={[
                      styles.metaText,
                      { color: theme.textMuted, fontSize: scFont(12) },
                    ]}
                  >
                    {formatDateEs(post.publishedAt, language)}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.broadcastTitle,
                    { color: theme.text, fontSize: scFont(15) },
                  ]}
                >
                  {copy.title}
                </Text>
                <Text
                  style={[
                    styles.bodyText,
                    {
                      color: theme.textSoft,
                      fontSize: scFont(13),
                      lineHeight: Math.round(scFont(19)),
                    },
                  ]}
                >
                  {copy.body}
                </Text>

                {post.imageUrl ? <BroadcastPhoto uri={post.imageUrl} /> : null}

                <View style={styles.broadcastFooterRow}>
                  <View style={styles.inlineLikeWrap}>
                    <ReactionBurst
                      active={liked}
                      onPress={() => handleToggleBroadcastLike(post.id)}
                      activeIcon="heart"
                      inactiveIcon="heart-outline"
                      activeColor={likeColor}
                      inactiveColor={theme.textMuted}
                      size={Math.round(scFont(17))}
                      count={post.likes}
                      labelColor={liked ? likeTextColor : theme.textMuted}
                    />
                  </View>

                  {canDeleteBroadcast ? (
                    <Pressable
                      hitSlop={8}
                      accessibilityLabel={t.community.deleteBtn}
                      onPress={() => handleDeleteBroadcast(post.id)}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={Math.round(scFont(17))}
                        color={theme.gold}
                      />
                    </Pressable>
                  ) : null}
                </View>
              </GlassCard>
            );
          })}
        </FadeSlideIn>

        {/* 4. Horarios */}
        <FadeSlideIn delay={170} style={styles.section}>
          <View style={styles.rowBetween}>
            <Text
              style={[
                styles.sectionTitle,
                { color: theme.text, fontSize: scFont(16) },
              ]}
            >
              {t.home.schedulesTitle}
            </Text>

            {canManageSchedule ? (
              <ScalePressable
                onPress={() => setScheduleModalOpen(true)}
                style={[
                  styles.manageScheduleBtn,
                  {
                    backgroundColor: withAlpha(
                      theme.primary,
                      isDark ? 0.16 : 0.14,
                    ),
                    borderColor: withAlpha(theme.primary, 0.4),
                  },
                ]}
              >
                <Ionicons
                  name="add-circle-outline"
                  size={14}
                  color={theme.gold}
                />
                <Text
                  style={{
                    color: theme.primary,
                    fontSize: scFont(11.5),
                    fontWeight: "800",
                  }}
                >
                  {extraScheduleCopy.manage}
                </Text>
              </ScalePressable>
            ) : null}
          </View>

          <GlassCard
            radius={18}
            isDark={isDark}
            surfaceColor={theme.surface}
            intensity={30}
            contentStyle={{ padding: scSpace(15), gap: scSpace(10) }}
          >
            {CHURCH_INFO.schedules.map((item, idx) => (
              <View
                key={item.id}
                style={[
                  styles.scheduleRow,
                  idx > 0 && {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: withAlpha(theme.border, 0.8),
                    paddingTop: 12,
                  },
                ]}
              >
                <View style={[styles.flexOne, { minWidth: 110 }]}>
                  <Text
                    style={[
                      styles.scheduleDay,
                      { color: theme.text, fontSize: scFont(14) },
                    ]}
                  >
                    {t.schedules[item.dayKey]}
                  </Text>
                  <Text
                    style={[
                      styles.metaSmall,
                      { color: theme.textMuted, fontSize: scFont(11.5) },
                    ]}
                  >
                    {t.schedules[item.noteKey]}
                  </Text>
                </View>

                <View style={styles.scheduleTimesCol}>
                  <View
                    style={[
                      styles.timeBadge,
                      { backgroundColor: glassControlBg },
                    ]}
                  >
                    <Ionicons
                      name="people-outline"
                      size={12}
                      color={theme.gold}
                    />
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.timeBadgeText,
                        { color: theme.primary, fontSize: scFont(11.5) },
                      ]}
                    >
                      {t.home.inPersonLabel} {item.inPersonTime}
                    </Text>
                  </View>
                  {item.streamTime ? (
                    <View
                      style={[
                        styles.timeBadge,
                        { backgroundColor: theme.secondarySoft },
                      ]}
                    >
                      <Ionicons
                        name="radio-outline"
                        size={12}
                        color={theme.gold}
                      />
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.timeBadgeText,
                          { color: theme.secondary, fontSize: scFont(11.5) },
                        ]}
                      >
                        {t.home.streamLabel} {item.streamTime}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            ))}

            {weeklyActivities.map((act, idx) => (
              <View
                key={act.id}
                style={[
                  styles.scheduleRow,
                  (CHURCH_INFO.schedules.length > 0 || idx > 0) && {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: withAlpha(theme.border, 0.8),
                    paddingTop: 12,
                  },
                ]}
              >
                <View style={[styles.flexOne, { minWidth: 110, gap: 2 }]}>
                  <View style={styles.extraTitleRow}>
                    <Text
                      style={[
                        styles.scheduleDay,
                        { color: theme.text, fontSize: scFont(14) },
                      ]}
                    >
                      {DAY_LABELS[language].full[act.day]}
                    </Text>
                    <View
                      style={[
                        styles.extraActivityBadge,
                        { backgroundColor: withAlpha(theme.primary, 0.16) },
                      ]}
                    >
                      <Text
                        style={{
                          color: theme.primary,
                          fontSize: scFont(10),
                          fontWeight: "800",
                        }}
                      >
                        {extraScheduleCopy.extraBadge}
                      </Text>
                    </View>
                  </View>
                  <Text
                    style={{
                      color: theme.textSoft,
                      fontSize: scFont(13),
                      fontWeight: "600",
                    }}
                  >
                    {act.title}
                  </Text>
                  {act.note ? (
                    <Text
                      style={[
                        styles.metaSmall,
                        { color: theme.textMuted, fontSize: scFont(11.5) },
                      ]}
                    >
                      {act.note}
                    </Text>
                  ) : null}
                </View>

                <View style={styles.scheduleTimesCol}>
                  <View
                    style={[
                      styles.timeBadge,
                      { backgroundColor: glassControlBg },
                    ]}
                  >
                    <Ionicons
                      name="people-outline"
                      size={12}
                      color={theme.gold}
                    />
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.timeBadgeText,
                        { color: theme.primary, fontSize: scFont(11.5) },
                      ]}
                    >
                      {t.home.inPersonLabel} {act.inPersonTime}
                    </Text>
                  </View>
                  {act.streamTime ? (
                    <View
                      style={[
                        styles.timeBadge,
                        { backgroundColor: theme.secondarySoft },
                      ]}
                    >
                      <Ionicons
                        name="radio-outline"
                        size={12}
                        color={theme.gold}
                      />
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.timeBadgeText,
                          { color: theme.secondary, fontSize: scFont(11.5) },
                        ]}
                      >
                        {t.home.streamLabel} {act.streamTime}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            ))}
          </GlassCard>
        </FadeSlideIn>

        {/* 5. Instagram — Última publicación */}
        <FadeSlideIn delay={210} style={styles.section}>
          <LatestInstagramCard />
        </FadeSlideIn>

        {/* 6. Últimos 7 videos */}
        <FadeSlideIn delay={250} style={styles.section}>
          <View style={styles.rowBetween}>
            <Text
              style={[
                styles.sectionTitle,
                { color: theme.text, fontSize: scFont(16) },
              ]}
            >
              {t.home.latestVideos(latestVideos.length)}
            </Text>
            <Pressable onPress={() => router.push("/videos")}>
              <Text
                style={[
                  styles.sectionAction,
                  { color: theme.primary, fontSize: scFont(13) },
                ]}
              >
                {t.home.seeAll}
              </Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          >
            {latestVideos.map((video) => {
              const liked =
                currentAccount?.likedVideoIds.includes(video.id) ?? false;
              const fav = currentAccount?.favoriteVideoId === video.id;
              return (
                <GlassCard
                  key={video.id}
                  radius={18}
                  isDark={isDark}
                  surfaceColor={theme.surface}
                  intensity={28}
                  style={{ width: scSpace(242) }}
                  contentStyle={{ padding: 0 }}
                >
                  <ScalePressable
                    onPress={() => openVideo(video)}
                    scaleTo={0.98}
                  >
                    <Image
                      source={{ uri: video.thumbnail }}
                      style={[
                        styles.thumbnail,
                        { backgroundColor: isDark ? "#18181A" : "#E5E5E7" },
                      ]}
                    />
                    {video.duration ? (
                      <View style={styles.durationBadge}>
                        <Text
                          style={[
                            styles.durationText,
                            { fontSize: scFont(11) },
                          ]}
                        >
                          {video.duration}
                        </Text>
                      </View>
                    ) : null}
                  </ScalePressable>
                  <View
                    style={[
                      styles.videoBody,
                      { padding: scSpace(11), gap: scSpace(8) },
                    ]}
                  >
                    <Pressable onPress={() => openVideo(video)}>
                      <Text
                        numberOfLines={2}
                        style={[
                          styles.videoTitle,
                          {
                            color: theme.text,
                            fontSize: scFont(13),
                            lineHeight: Math.round(scFont(18)),
                          },
                        ]}
                      >
                        {video.title}
                      </Text>
                    </Pressable>
                    <View style={styles.rowBetween}>
                      <Text
                        style={[
                          styles.metaSmall,
                          { color: theme.textMuted, fontSize: scFont(11.5) },
                        ]}
                      >
                        {video.publishedAt
                          ? formatDateEs(video.publishedAt, language)
                          : "MERS"}
                      </Text>
                      <View style={styles.miniActions}>
                        <ReactionBurst
                          active={liked}
                          onPress={() =>
                            requireAuthAlert(toggleVideoLike(video.id))
                          }
                          activeIcon="heart"
                          inactiveIcon="heart-outline"
                          activeColor={likeColor}
                          inactiveColor={theme.textMuted}
                          size={Math.round(scFont(18))}
                        />
                        <ReactionBurst
                          active={fav}
                          onPress={() =>
                            requireAuthAlert(toggleFavoriteVideo(video.id))
                          }
                          activeIcon="star"
                          inactiveIcon="star-outline"
                          activeColor={theme.primary}
                          inactiveColor={theme.textMuted}
                          size={Math.round(scFont(18))}
                        />
                      </View>
                    </View>
                  </View>
                </GlassCard>
              );
            })}
          </ScrollView>
        </FadeSlideIn>

        {/* 7. Versículo diario (mantener presionado 3s abre el Easter Egg) */}
        <FadeSlideIn delay={290}>
          <Pressable
            onPressIn={startVerseHold}
            onPressOut={cancelVerseHold}
            delayLongPress={3000}
            style={({ pressed }) => [
              pressed || isHoldingVerse
                ? { transform: [{ scale: 0.992 }] }
                : undefined,
            ]}
          >
            <GlassCard
              radius={22}
              isDark={isDark}
              gradientColors={theme.verseGradient}
              borderColor={
                isHoldingVerse
                  ? withAlpha(theme.primary, 0.9)
                  : withAlpha(theme.borderStrong, 0.85)
              }
              intensity={36}
              contentStyle={{ padding: scSpace(16), gap: scSpace(8) }}
            >
              <View style={[styles.rowBetween, { flexWrap: "wrap" }]}>
                <Text
                  style={[
                    styles.cardEyebrow,
                    { color: theme.primary, fontSize: scFont(11) },
                  ]}
                >
                  {t.home.verseEyebrow}
                  {verseVersionLabel
                    ? ` · ${verseVersionLabel}${verseIsSpanishFallback ? " (ES)" : ""}`
                    : ""}
                </Text>
                <View
                  style={[
                    styles.themeChip,
                    { backgroundColor: theme.secondarySoft },
                  ]}
                >
                  <Text
                    style={[
                      styles.themeChipText,
                      { color: theme.secondary, fontSize: scFont(11) },
                    ]}
                  >
                    {dailyVerse.themes[language]}
                  </Text>
                </View>
              </View>

              <Text
                style={[
                  styles.verseRef,
                  { color: theme.text, fontSize: scFont(22) },
                ]}
              >
                {localizedVerseRef}
              </Text>

              {localizedVerseText ? (
                <Text
                  style={[
                    styles.verseBody,
                    {
                      color: theme.textMuted,
                      fontSize: scFont(13),
                      lineHeight: Math.round(scFont(19)),
                    },
                  ]}
                >
                  {localizedVerseText}
                </Text>
              ) : verseLoading ? (
                <View style={styles.verseLoadingRow}>
                  <ActivityIndicator size="small" color={theme.primary} />
                  <Text
                    style={[
                      styles.verseBody,
                      { color: theme.textMuted, fontSize: scFont(13) },
                    ]}
                  >
                    {verseStatusCopy.loading}
                  </Text>
                </View>
              ) : (
                <View style={styles.verseErrorBox}>
                  <Text
                    style={[
                      styles.verseBody,
                      {
                        color: theme.textMuted,
                        fontSize: scFont(12.5),
                        lineHeight: Math.round(scFont(18)),
                      },
                    ]}
                  >
                    {verseErrorReason === "parse_failed"
                      ? verseStatusCopy.parseError(dailyVerse.reference)
                      : verseErrorReason === "verse_not_found"
                        ? verseStatusCopy.notFoundError(dailyVerse.reference)
                        : verseErrorReason === "version_empty"
                          ? verseStatusCopy.emptyError(dailyVerse.reference)
                          : verseStatusCopy.networkError}
                  </Text>
                  <ScalePressable
                    onPress={retryVerse}
                    style={[
                      styles.verseRetryBtn,
                      {
                        backgroundColor: glassControlBg,
                        borderColor: glassControlBorder,
                      },
                    ]}
                  >
                    <Ionicons
                      name="refresh-outline"
                      size={14}
                      color={theme.gold}
                    />
                    <Text
                      style={{
                        color: theme.primary,
                        fontSize: scFont(12),
                        fontWeight: "700",
                      }}
                    >
                      {verseStatusCopy.retry}
                    </Text>
                  </ScalePressable>
                </View>
              )}

              <Text
                style={[
                  styles.verseReflection,
                  {
                    color: theme.textSoft,
                    fontSize: scFont(14),
                    lineHeight: Math.round(scFont(20)),
                  },
                ]}
              >
                {dailyVerse.reflections[language]}
              </Text>

              <View style={styles.verseActions}>
                <View
                  style={[
                    styles.iconChip,
                    {
                      backgroundColor: verseLiked
                        ? withAlpha(likeColor, isDark ? 0.18 : 0.1)
                        : subtlePillBg,
                      borderColor: verseLiked
                        ? withAlpha(likeColor, 0.5)
                        : glassControlBorder,
                      paddingVertical: scSpace(3),
                      paddingHorizontal: scSpace(9),
                    },
                  ]}
                >
                  <ReactionBurst
                    active={verseLiked}
                    onPress={() =>
                      requireAuthAlert(toggleVerseLike(dailyVerse.id))
                    }
                    activeIcon="heart"
                    inactiveIcon="heart-outline"
                    activeColor={likeColor}
                    inactiveColor={theme.textSoft}
                    size={Math.round(scFont(15))}
                    label={verseLiked ? t.home.liked : t.home.like}
                    labelColor={theme.text}
                  />
                </View>

                <View
                  style={[
                    styles.iconChip,
                    {
                      backgroundColor: verseFav
                        ? withAlpha(theme.primary, isDark ? 0.16 : 0.1)
                        : subtlePillBg,
                      borderColor: verseFav
                        ? withAlpha(theme.primary, isDark ? 0.48 : 0.36)
                        : glassControlBorder,
                      paddingVertical: scSpace(3),
                      paddingHorizontal: scSpace(9),
                    },
                  ]}
                >
                  <ReactionBurst
                    active={verseFav}
                    onPress={() =>
                      requireAuthAlert(toggleFavoriteVerse(dailyVerse.id))
                    }
                    activeIcon="star"
                    inactiveIcon="star-outline"
                    activeColor={theme.primary}
                    inactiveColor={theme.textSoft}
                    size={Math.round(scFont(15))}
                    label={verseFav ? t.home.favorite : t.home.pin}
                    labelColor={theme.text}
                  />
                </View>

                <ScalePressable
                  style={styles.readPassageBtn}
                  onPress={() =>
                    openUrl(getRvr1960ReadUrl(dailyVerse.reference))
                  }
                >
                  <Text
                    style={[
                      styles.readPassageText,
                      { color: theme.primary, fontSize: scFont(13) },
                    ]}
                  >
                    {t.home.read}
                  </Text>
                  <Ionicons name="open-outline" size={14} color={theme.gold} />
                </ScalePressable>
              </View>
            </GlassCard>
          </Pressable>
        </FadeSlideIn>

        {/* 8. Dirección */}
        <FadeSlideIn delay={320}>
          <GlassCard
            radius={18}
            isDark={isDark}
            surfaceColor={theme.surface}
            intensity={30}
            contentStyle={{ padding: scSpace(15), gap: scSpace(10) }}
          >
            <View style={styles.addressRow}>
              <View
                style={[
                  styles.locationBadge,
                  { backgroundColor: theme.secondarySoft },
                ]}
              >
                <Ionicons
                  name="location-outline"
                  size={18}
                  color={theme.gold}
                />
              </View>
              <View style={styles.flexOne}>
                <Text
                  style={[
                    styles.cardEyebrow,
                    { color: theme.primary, fontSize: scFont(11) },
                  ]}
                >
                  {t.home.addressLabel}
                </Text>
                <Text
                  style={[
                    styles.addressText,
                    {
                      color: theme.text,
                      fontSize: scFont(14),
                      lineHeight: Math.round(scFont(20)),
                    },
                  ]}
                >
                  {CHURCH_INFO.address}
                </Text>
              </View>
            </View>

            <View style={styles.btnRow}>
              <ScalePressable
                style={[
                  styles.primaryBtn,
                  { backgroundColor: theme.primary, flex: 1 },
                ]}
                onPress={() => setDirectionsOpen(true)}
              >
                <Ionicons
                  name="navigate-outline"
                  size={16}
                  color={theme.primaryText}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.primaryBtnText,
                    { color: theme.primaryText, fontSize: scFont(13.5) },
                  ]}
                >
                  {t.home.directions}
                </Text>
              </ScalePressable>
              <ScalePressable
                style={[
                  styles.secondaryBtn,
                  {
                    backgroundColor: glassControlBg,
                    borderColor: glassControlBorder,
                  },
                ]}
                onPress={shareAddress}
              >
                <Ionicons name="share-outline" size={16} color={theme.gold} />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.secondaryBtnText,
                    { color: theme.text, fontSize: scFont(13.5) },
                  ]}
                >
                  {t.common.share}
                </Text>
              </ScalePressable>
            </View>
          </GlassCard>
        </FadeSlideIn>

        {/* 9. Redes y streaming */}
        <FadeSlideIn delay={350} style={styles.section}>
          <Text
            style={[
              styles.sectionTitle,
              { color: theme.text, fontSize: scFont(16) },
            ]}
          >
            {t.home.socialsTitle}
          </Text>
          <View style={styles.socialGrid}>
            {SOCIAL_PROFILES.map((profile) => (
              <ScalePressable
                key={profile.key}
                style={styles.socialTileWrap}
                onPress={() => openUrl(profile.url)}
              >
                <GlassCard
                  radius={18}
                  isDark={isDark}
                  surfaceColor={theme.surface}
                  intensity={26}
                  contentStyle={{ padding: scSpace(13), gap: 4 }}
                >
                  <View
                    style={[
                      styles.socialIconWrap,
                      { backgroundColor: profile.bgTint },
                    ]}
                  >
                    <FontAwesome5
                      name={profile.icon}
                      size={16}
                      color={profile.color}
                      brand
                    />
                  </View>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.socialName,
                      { color: theme.text, fontSize: scFont(14) },
                    ]}
                  >
                    {profile.label}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.metaSmall,
                      { color: theme.textMuted, fontSize: scFont(11.5) },
                    ]}
                  >
                    {profile.handle}
                  </Text>
                </GlassCard>
              </ScalePressable>
            ))}
          </View>
        </FadeSlideIn>

        {/* Contacto al pie */}
        <FadeSlideIn delay={380}>
          <View style={styles.contactFooter}>
            <Text
              style={[
                styles.contactLabel,
                { color: theme.textMuted, fontSize: scFont(12) },
              ]}
            >
              {CONTACT_COPY[language].label}
            </Text>
            <Text
              style={[
                styles.contactPhoneText,
                { color: theme.textSoft, fontSize: scFont(13) },
              ]}
            >
              {CONTACT_PHONE_DISPLAY}
            </Text>
            <View style={styles.contactRow}>
              <Pressable
                onPress={() => openUrl(CONTACT_PHONE_TEL)}
                hitSlop={6}
                accessibilityLabel={CONTACT_COPY[language].call}
                style={[
                  styles.contactActionBtn,
                  {
                    backgroundColor: glassControlBg,
                    borderColor: glassControlBorder,
                  },
                ]}
              >
                <Ionicons name="call" size={18} color={theme.gold} />
                <Text
                  style={[
                    styles.contactActionText,
                    { color: theme.text, fontSize: scFont(13) },
                  ]}
                >
                  {CONTACT_COPY[language].call}
                </Text>
              </Pressable>

              <Pressable
                onPress={openWhatsAppContact}
                hitSlop={6}
                accessibilityLabel={CONTACT_COPY[language].whatsapp}
                style={[
                  styles.contactActionBtn,
                  {
                    backgroundColor: withAlpha("#25D366", isDark ? 0.16 : 0.12),
                    borderColor: withAlpha("#25D366", 0.45),
                  },
                ]}
              >
                <Ionicons name="logo-whatsapp" size={20} color="#25D366" />
                <Text
                  style={[
                    styles.contactActionText,
                    { color: theme.text, fontSize: scFont(13) },
                  ]}
                >
                  {CONTACT_COPY[language].whatsapp}
                </Text>
              </Pressable>
            </View>
          </View>
        </FadeSlideIn>
      </ScrollView>

      {/* Easter Egg Modal: Agradecimientos especiales */}
      <Modal
        visible={easterEggOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setEasterEggOpen(false)}
      >
        <Pressable
          style={[styles.backdrop, { backgroundColor: modalBackdropColor }]}
          onPress={() => setEasterEggOpen(false)}
        >
          <Pressable onPress={() => undefined}>
            <GlassSheet
              isDark={isDark}
              surfaceColor={theme.surface}
              borderColor={withAlpha(theme.primary, 0.55)}
              bottomOffset={Math.max(insets.bottom, 16)}
            >
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ gap: 12 }}
              >
                <Text
                  style={[
                    styles.cardEyebrow,
                    { color: theme.primary, fontSize: scFont(11) },
                  ]}
                >
                  {eggCopy.eyebrow}
                </Text>

                <Text
                  style={[
                    styles.sheetTitle,
                    { color: theme.text, fontSize: scFont(20) },
                  ]}
                >
                  {eggCopy.title}
                </Text>

                <View
                  style={[
                    styles.eggQuoteBox,
                    {
                      backgroundColor: glassControlBg,
                      borderColor: glassControlBorder,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: theme.textMuted,
                      fontSize: scFont(11.5),
                      fontWeight: "700",
                    }}
                  >
                    {eggCopy.legacyLabel}
                  </Text>
                  <Text
                    style={{
                      color: theme.text,
                      fontSize: scFont(14),
                      lineHeight: Math.round(scFont(21)),
                      fontStyle: "italic",
                    }}
                  >
                    {eggCopy.fatherQuote}
                  </Text>
                </View>

                <View style={{ gap: 4 }}>
                  <Text
                    style={{
                      color: theme.textSoft,
                      fontSize: scFont(12),
                      fontWeight: "800",
                    }}
                  >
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
                  <Text
                    style={{
                      color: theme.textSoft,
                      fontSize: scFont(13),
                      fontWeight: "700",
                    }}
                  >
                    {eggCopy.closing}
                  </Text>
                  <Text
                    style={{
                      color: theme.textMuted,
                      fontSize: scFont(11.5),
                    }}
                  >
                    {eggCopy.credit}
                  </Text>
                </View>

                <ScalePressable
                  onPress={() => setEasterEggOpen(false)}
                  style={[
                    styles.primaryBtn,
                    { backgroundColor: theme.primary, marginTop: 4 },
                  ]}
                >
                  <Text
                    style={[
                      styles.primaryBtnText,
                      { color: theme.primaryText, fontSize: scFont(13.5) },
                    ]}
                  >
                    {eggCopy.close}
                  </Text>
                </ScalePressable>
              </ScrollView>
            </GlassSheet>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Modal flotante de vidrio: idioma */}
      <Modal
        visible={langModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLangModalOpen(false)}
      >
        <Pressable
          style={[styles.backdrop, { backgroundColor: modalBackdropColor }]}
          onPress={() => setLangModalOpen(false)}
        >
          <Pressable onPress={() => undefined}>
            <GlassSheet
              isDark={isDark}
              surfaceColor={theme.surface}
              borderColor={withAlpha(theme.borderStrong, 0.9)}
              bottomOffset={Math.max(insets.bottom, 16)}
            >
              <Text
                style={[
                  styles.sheetTitle,
                  { color: theme.text, fontSize: scFont(17) },
                ]}
              >
                {t.common.chooseLanguage}
              </Text>
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = opt.code === language;
                return (
                  <Pressable
                    key={opt.code}
                    style={[
                      styles.sheetBtn,
                      {
                        backgroundColor: active
                          ? theme.secondarySoft
                          : glassControlBg,
                        borderWidth: 1,
                        borderColor: active
                          ? theme.secondary
                          : glassControlBorder,
                      },
                    ]}
                    onPress={() => {
                      setLanguage(opt.code);
                      setLangModalOpen(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.langCodeBadge,
                        { color: theme.primary, fontSize: scFont(12) },
                      ]}
                    >
                      {opt.short}
                    </Text>
                    <Text
                      style={[
                        styles.sheetBtnText,
                        { color: theme.text, flex: 1, fontSize: scFont(15) },
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {active ? (
                      <Ionicons
                        name="checkmark"
                        size={18}
                        color={theme.gold}
                      />
                    ) : null}
                  </Pressable>
                );
              })}
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setLangModalOpen(false)}
              >
                <Text
                  style={[
                    styles.cancelText,
                    { color: theme.textMuted, fontSize: scFont(14) },
                  ]}
                >
                  {t.common.close}
                </Text>
              </Pressable>
            </GlassSheet>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Modal flotante de vidrio: mapas */}
      <Modal
        visible={directionsOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setDirectionsOpen(false)}
      >
        <Pressable
          style={[styles.backdrop, { backgroundColor: modalBackdropColor }]}
          onPress={() => setDirectionsOpen(false)}
        >
          <Pressable onPress={() => undefined}>
            <GlassSheet
              isDark={isDark}
              surfaceColor={theme.surface}
              borderColor={withAlpha(theme.borderStrong, 0.9)}
              bottomOffset={Math.max(insets.bottom, 16)}
            >
              <Text
                style={[
                  styles.sheetTitle,
                  { color: theme.text, fontSize: scFont(17) },
                ]}
              >
                {t.home.openRouteIn}
              </Text>
              <Text
                style={[
                  styles.metaText,
                  { color: theme.textMuted, fontSize: scFont(12) },
                ]}
              >
                {CHURCH_INFO.address}
              </Text>

              <Pressable
                style={[
                  styles.sheetBtn,
                  {
                    backgroundColor: glassControlBg,
                    borderWidth: 1,
                    borderColor: glassControlBorder,
                  },
                ]}
                onPress={() => openDirections("google")}
              >
                <Ionicons name="map-outline" size={18} color={theme.gold} />
                <Text
                  style={[
                    styles.sheetBtnText,
                    { color: theme.text, fontSize: scFont(15) },
                  ]}
                >
                  Google Maps
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.sheetBtn,
                  {
                    backgroundColor: glassControlBg,
                    borderWidth: 1,
                    borderColor: glassControlBorder,
                  },
                ]}
                onPress={() => openDirections("waze")}
              >
                <Ionicons name="car-outline" size={18} color={theme.gold} />
                <Text
                  style={[
                    styles.sheetBtnText,
                    { color: theme.text, fontSize: scFont(15) },
                  ]}
                >
                  Waze
                </Text>
              </Pressable>
              {Platform.OS === "ios" ? (
                <Pressable
                  style={[
                    styles.sheetBtn,
                    {
                      backgroundColor: glassControlBg,
                      borderWidth: 1,
                      borderColor: glassControlBorder,
                    },
                  ]}
                  onPress={() => openDirections("apple")}
                >
                  <Ionicons
                    name="compass-outline"
                    size={18}
                    color={theme.gold}
                  />
                  <Text
                    style={[
                      styles.sheetBtnText,
                      { color: theme.text, fontSize: scFont(15) },
                    ]}
                  >
                    Apple Maps
                  </Text>
                </Pressable>
              ) : null}
              <Pressable
                style={styles.cancelBtn}
                onPress={() => setDirectionsOpen(false)}
              >
                <Text
                  style={[
                    styles.cancelText,
                    { color: theme.textMuted, fontSize: scFont(14) },
                  ]}
                >
                  {t.common.cancel}
                </Text>
              </Pressable>
            </GlassSheet>
          </Pressable>
        </Pressable>
      </Modal>

      {canManageSchedule ? (
        <ScheduleManagerModal
          visible={scheduleModalOpen}
          onClose={() => setScheduleModalOpen(false)}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { gap: 16 },
  flexOne: { flex: 1 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexShrink: 1,
  },
  livePillText: { fontWeight: "800", letterSpacing: 1 },
  langBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  langBtnText: { fontWeight: "700" },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  logoFrame: {
    borderRadius: 17,
    padding: 2,
  },
  logo: {
    width: "100%",
    height: "100%",
    borderRadius: 15,
    backgroundColor: "#141415",
  },
  eyebrow: { fontWeight: "800", letterSpacing: 2.2 },
  title: { fontWeight: "800", marginTop: 1 },
  subtitle: { marginTop: 3 },
  liveCardHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  liveCardTitle: { fontWeight: "700" },
  smallActionBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  livePreviewWrap: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#000000",
  },
  livePreviewImg: {
    width: "100%",
    height: "100%",
  },
  livePreviewOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.28)",
    alignItems: "center",
    justifyContent: "center",
  },
  livePlayCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  livePreviewBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  livePreviewDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FFFFFF",
  },
  livePreviewBadgeText: {
    color: "#FFFFFF",
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  livePreviewFsHint: {
    position: "absolute",
    bottom: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(0,0,0,0.68)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  livePreviewHintText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  offlineCompactInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  offlineIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  offlineTitleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  offlineDot: { width: 6, height: 6, borderRadius: 3 },
  offlineTitle: { fontWeight: "700" },
  compactIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cardEyebrow: { fontWeight: "800", letterSpacing: 1.1 },
  themeChip: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  themeChipText: { fontWeight: "700" },
  verseRef: { fontWeight: "800" },
  verseBody: {},
  verseLoadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 2,
  },
  verseErrorBox: {
    gap: 8,
    alignItems: "flex-start",
  },
  verseRetryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  verseReflection: {},
  verseActions: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 6,
  },
  iconChip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
  },
  readPassageBtn: {
    marginLeft: "auto",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 7,
  },
  readPassageText: { fontWeight: "800" },
  section: { gap: 10 },
  sectionTitle: { fontWeight: "800" },
  sectionAction: { fontWeight: "700" },
  manageScheduleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  extraTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  extraActivityBadge: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  tagBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tagText: { fontWeight: "700" },
  broadcastTitle: { fontWeight: "700" },
  bodyText: {},
  broadcastImage: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: 12,
  },
  broadcastFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  inlineLikeWrap: {
    alignSelf: "flex-start",
    marginLeft: -4,
  },
  metaText: {},
  metaSmall: {},
  horizontalList: { gap: 12, paddingRight: 8 },
  thumbnail: {
    width: "100%",
    aspectRatio: 16 / 9,
    backgroundColor: "#18181A",
  },
  durationBadge: {
    position: "absolute",
    right: 8,
    bottom: 8,
    backgroundColor: "rgba(0,0,0,0.82)",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  durationText: { color: "#FFFFFF", fontWeight: "700" },
  videoBody: {},
  videoTitle: { fontWeight: "700" },
  miniActions: { flexDirection: "row", alignItems: "center", gap: 4 },
  scheduleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    paddingVertical: 2,
  },
  scheduleDay: { fontWeight: "700" },
  scheduleTimesCol: {
    alignItems: "flex-end",
    gap: 5,
    maxWidth: "100%",
  },
  timeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    maxWidth: "100%",
  },
  timeBadgeText: { fontWeight: "700", flexShrink: 1 },
  addressRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  locationBadge: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  addressText: { marginTop: 2 },
  btnRow: { flexDirection: "row", gap: 10 },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  primaryBtnText: { fontWeight: "800" },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  secondaryBtnText: { fontWeight: "700" },
  socialGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },
  socialTileWrap: {
    width: "48.2%",
  },
  socialIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  socialName: { fontWeight: "700" },
  contactFooter: {
    alignItems: "center",
    gap: 4,
    paddingTop: 6,
    paddingBottom: 2,
  },
  contactLabel: {
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  contactPhoneText: {
    fontWeight: "700",
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 4,
  },
  contactActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  contactActionText: {
    fontWeight: "700",
  },
  eggQuoteBox: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 4,
  },
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheetTitle: { fontWeight: "800" },
  sheetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 14,
    padding: 14,
  },
  sheetBtnText: { fontWeight: "700" },
  langCodeBadge: { fontWeight: "800", width: 26 },
  cancelBtn: { alignItems: "center", paddingVertical: 10 },
  cancelText: { fontWeight: "700" },
});