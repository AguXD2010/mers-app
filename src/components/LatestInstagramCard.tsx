import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Linking,
  StyleSheet,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { useMers } from "../context/MersContext";
import type { LanguageCode } from "../i18n/translations";
import {
  fetchLatestInstagramPost,
  type InstagramMediaItem,
  type InstagramPost,
} from "../services/instagramService";
import {
  GlassCard,
  ScalePressable,
  isDarkColor,
  withAlpha,
} from "./MersMotion";

const MONTHS_BY_LANG: Record<LanguageCode, string[]> = {
  es: [
    "ene",
    "feb",
    "mar",
    "abr",
    "may",
    "jun",
    "jul",
    "ago",
    "sep",
    "oct",
    "nov",
    "dic",
  ],
  en: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ],
  pt: [
    "jan",
    "fev",
    "mar",
    "abr",
    "mai",
    "jun",
    "jul",
    "ago",
    "set",
    "out",
    "nov",
    "dez",
  ],
  fr: [
    "janv.",
    "févr.",
    "mars",
    "avr.",
    "mai",
    "juin",
    "juil.",
    "août",
    "sept.",
    "oct.",
    "nov.",
    "déc.",
  ],
};

const COPY_BY_LANG: Record<
  LanguageCode,
  {
    sectionTitle: string;
    loading: string;
    errorText: string;
    retry: string;
    imageUnavailable: string;
    viewPost: string;
    reel: string;
    carousel: string;
    photo: string;
  }
> = {
  es: {
    sectionTitle: "Último en Instagram",
    loading: "Cargando publicación…",
    errorText: "No se pudo cargar la publicación.",
    retry: "Reintentar",
    imageUnavailable: "Vista previa no disponible",
    viewPost: "Ver en Instagram",
    reel: "Reel",
    carousel: "Carrusel",
    photo: "Foto",
  },
  en: {
    sectionTitle: "Latest on Instagram",
    loading: "Loading post…",
    errorText: "Could not load the latest post.",
    retry: "Retry",
    imageUnavailable: "Preview unavailable",
    viewPost: "View on Instagram",
    reel: "Reel",
    carousel: "Carousel",
    photo: "Photo",
  },
  pt: {
    sectionTitle: "Último no Instagram",
    loading: "Carregando publicação…",
    errorText: "Não foi possível carregar a publicação.",
    retry: "Tentar novamente",
    imageUnavailable: "Prévia indisponível",
    viewPost: "Ver no Instagram",
    reel: "Reel",
    carousel: "Carrossel",
    photo: "Foto",
  },
  fr: {
    sectionTitle: "Dernier post Instagram",
    loading: "Chargement du post…",
    errorText: "Impossible de charger la publication.",
    retry: "Réessayer",
    imageUnavailable: "Aperçu indisponible",
    viewPost: "Voir sur Instagram",
    reel: "Reel",
    carousel: "Carrousel",
    photo: "Photo",
  },
};

function formatInstagramDate(
  timestamp: string | null,
  language: LanguageCode,
): string {
  if (!timestamp) return "";
  const normalized = timestamp.replace(/([+-]\d{2})(\d{2})$/, "$1:$2");
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return "";

  const month = MONTHS_BY_LANG[language][date.getMonth()];
  if (language === "en") {
    return `${month} ${date.getDate()}, ${date.getFullYear()}`;
  }
  return `${date.getDate()} ${month} ${date.getFullYear()}`;
}

export function LatestInstagramCard() {
  const { theme, language, scFont, scSpace } = useMers();
  const isDark = isDarkColor(theme.bg);
  const copy = COPY_BY_LANG[language];

  const glassControlBg = withAlpha(theme.surfaceAlt, isDark ? 0.54 : 0.72);
  const glassControlBorder = withAlpha(isDark ? "#FFFFFF" : "#18181B", 0.14);

  const [post, setPost] = useState<InstagramPost | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedSlideIds, setFailedSlideIds] = useState<Record<string, boolean>>(
    {},
  );
  const [carouselWidth, setCarouselWidth] = useState(0);

  const loadPost = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const { post: data, error: err } =
        await fetchLatestInstagramPost(forceRefresh);
      setPost(data);
      setError(err);
      setActiveIndex(0);
      setFailedSlideIds({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchLatestInstagramPost()
      .then(({ post: data, error: err }) => {
        if (!active) return;
        setPost(data);
        setError(err);
        setActiveIndex(0);
        setFailedSlideIds({});
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const slides: InstagramMediaItem[] = useMemo(() => {
    if (!post) return [];
    if (post.mediaItems && post.mediaItems.length > 0) {
      return post.mediaItems;
    }
    if (post.thumbnailUrl) {
      return [
        {
          id: `${post.id}_cover`,
          type: post.type,
          url: post.thumbnailUrl,
        },
      ];
    }
    return [];
  }, [post]);

  const handleScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (carouselWidth <= 0) return;
      const offsetX = e.nativeEvent.contentOffset.x;
      const nextIdx = Math.round(offsetX / carouselWidth);
      const clamped = Math.max(
        0,
        Math.min(nextIdx, Math.max(slides.length - 1, 0)),
      );
      setActiveIndex(clamped);
    },
    [carouselWidth, slides.length],
  );

  const getTypeInfo = (type: string) => {
    if (type === "VIDEO") {
      return { label: copy.reel, icon: "play-outline" as const };
    }
    if (type === "CAROUSEL_ALBUM") {
      return { label: copy.carousel, icon: "layers-outline" as const };
    }
    return { label: copy.photo, icon: "image-outline" as const };
  };

  const handleOpen = () => {
    if (!post?.permalink) return;
    Linking.openURL(post.permalink).catch(() => {});
  };

  const handleOpenProfile = () => {
    Linking.openURL("https://www.instagram.com/mers_chile/").catch(() => {});
  };

  const headerRow = (
    <View style={styles.sectionHeader}>
      <Text
        style={[
          styles.sectionTitle,
          { color: theme.text, fontSize: scFont(16) },
        ]}
      >
        {copy.sectionTitle}
      </Text>
      <ScalePressable onPress={handleOpenProfile}>
        <Text
          style={[
            styles.sectionAction,
            { color: theme.textSoft, fontSize: scFont(13) },
          ]}
        >
          @mers_chile
        </Text>
      </ScalePressable>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        {headerRow}
        <GlassCard
          radius={18}
          isDark={isDark}
          surfaceColor={theme.surface}
          intensity={30}
          contentStyle={[styles.centerBox, { padding: scSpace(22) }]}
        >
          <ActivityIndicator color={theme.textMuted} size="small" />
          <Text
            style={[
              styles.mutedText,
              { color: theme.textMuted, fontSize: scFont(13) },
            ]}
          >
            {copy.loading}
          </Text>
        </GlassCard>
      </View>
    );
  }

  if (!post) {
    return (
      <View style={styles.container}>
        {headerRow}
        <GlassCard
          radius={18}
          isDark={isDark}
          surfaceColor={theme.surface}
          intensity={30}
          contentStyle={[styles.centerBox, { padding: scSpace(18) }]}
        >
          <Ionicons name="logo-instagram" size={20} color={theme.textMuted} />
          <Text
            style={[
              styles.errorText,
              { color: theme.textSoft, fontSize: scFont(13) },
            ]}
          >
            {copy.errorText}
          </Text>
          {error ? (
            <Text
              style={[
                styles.mutedText,
                { color: theme.textMuted, fontSize: scFont(11.5) },
              ]}
            >
              {error}
            </Text>
          ) : null}
          <ScalePressable
            onPress={() => loadPost(true)}
            style={[
              styles.retryBtn,
              {
                backgroundColor: glassControlBg,
                borderColor: glassControlBorder,
              },
            ]}
          >
            <Ionicons name="refresh-outline" size={14} color={theme.text} />
            <Text
              style={[
                styles.retryText,
                { color: theme.text, fontSize: scFont(12) },
              ]}
            >
              {copy.retry}
            </Text>
          </ScalePressable>
        </GlassCard>
      </View>
    );
  }

  const formattedDate = formatInstagramDate(post.timestamp, language);
  const previewText = post.caption.replace(/\s+/g, " ").trim();
  const typeInfo = getTypeInfo(post.type);
  const isCarousel = slides.length > 1;
  const slideHeight =
    carouselWidth > 0 ? Math.round((carouselWidth * 5) / 4) : 360;

  return (
    <View style={styles.container}>
      {headerRow}
      <GlassCard
        radius={18}
        isDark={isDark}
        surfaceColor={theme.surface}
        intensity={30}
        contentStyle={{ padding: 0 }}
      >
        <ScalePressable onPress={handleOpen} scaleTo={0.99}>
          <View
            style={[
              styles.cardTop,
              {
                paddingHorizontal: scSpace(14),
                paddingVertical: scSpace(11),
              },
            ]}
          >
            <View style={styles.handleRow}>
              <View
                style={[
                  styles.iconWrap,
                  {
                    backgroundColor: glassControlBg,
                    borderColor: glassControlBorder,
                  },
                ]}
              >
                <Ionicons name="logo-instagram" size={15} color={theme.text} />
              </View>
              <View>
                <Text
                  style={[
                    styles.handle,
                    { color: theme.text, fontSize: scFont(13.5) },
                  ]}
                >
                  mers_chile
                </Text>
                {formattedDate ? (
                  <Text
                    style={[
                      styles.date,
                      { color: theme.textMuted, fontSize: scFont(11.5) },
                    ]}
                  >
                    {formattedDate}
                  </Text>
                ) : null}
              </View>
            </View>

            <View
              style={[
                styles.badge,
                {
                  backgroundColor: glassControlBg,
                  borderColor: glassControlBorder,
                },
              ]}
            >
              <Ionicons name={typeInfo.icon} size={12} color={theme.textSoft} />
              <Text
                style={[
                  styles.badgeText,
                  { color: theme.textSoft, fontSize: scFont(11) },
                ]}
              >
                {isCarousel
                  ? `${activeIndex + 1}/${slides.length}`
                  : typeInfo.label}
              </Text>
            </View>
          </View>
        </ScalePressable>

        {slides.length > 0 ? (
          <View
            onLayout={(e) => {
              const w = Math.round(e.nativeEvent.layout.width);
              if (w > 0 && w !== carouselWidth) setCarouselWidth(w);
            }}
            style={[
              styles.carouselWrap,
              {
                height: slideHeight,
                backgroundColor: isDark ? "#141415" : "#E5E5E7",
              },
            ]}
          >
            {carouselWidth > 0 ? (
              <FlatList
                data={slides}
                keyExtractor={(item) => item.id}
                horizontal
                pagingEnabled
                nestedScrollEnabled
                initialNumToRender={2}
                maxToRenderPerBatch={3}
                windowSize={3}
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={handleScrollEnd}
                getItemLayout={(_, index) => ({
                  length: carouselWidth,
                  offset: carouselWidth * index,
                  index,
                })}
                renderItem={({ item }) => {
                  const failed = Boolean(failedSlideIds[item.id]);
                  return (
                    <ScalePressable
                      onPress={handleOpen}
                      scaleTo={1}
                      style={{ width: carouselWidth, height: slideHeight }}
                    >
                      {!failed ? (
                        <Image
                          source={{ uri: item.url }}
                          style={styles.image}
                          resizeMode="cover"
                          onError={() =>
                            setFailedSlideIds((prev) => ({
                              ...prev,
                              [item.id]: true,
                            }))
                          }
                        />
                      ) : (
                        <View style={styles.slideFallback}>
                          <Ionicons
                            name="image-outline"
                            size={22}
                            color={theme.textMuted}
                          />
                          <Text
                            style={[
                              styles.mutedText,
                              {
                                color: theme.textMuted,
                                fontSize: scFont(12.5),
                              },
                            ]}
                          >
                            {copy.imageUnavailable}
                          </Text>
                        </View>
                      )}
                    </ScalePressable>
                  );
                }}
              />
            ) : null}

            {isCarousel ? (
              <View style={styles.dotsOverlay} pointerEvents="none">
                {slides.map((slide, idx) => (
                  <View
                    key={slide.id}
                    style={[
                      styles.dot,
                      idx === activeIndex
                        ? styles.dotActive
                        : styles.dotInactive,
                    ]}
                  />
                ))}
              </View>
            ) : null}
          </View>
        ) : (
          <View
            style={[
              styles.imageFallback,
              { backgroundColor: isDark ? "#141415" : "#E5E5E7" },
            ]}
          >
            <Ionicons name="image-outline" size={22} color={theme.textMuted} />
            <Text
              style={[
                styles.mutedText,
                { color: theme.textMuted, fontSize: scFont(12.5) },
              ]}
            >
              {copy.imageUnavailable}
            </Text>
          </View>
        )}

        <ScalePressable onPress={handleOpen} scaleTo={0.99}>
          <View
            style={[styles.body, { padding: scSpace(14), gap: scSpace(10) }]}
          >
            {previewText ? (
              <Text
                style={[
                  styles.caption,
                  {
                    color: theme.textSoft,
                    fontSize: scFont(13),
                    lineHeight: Math.round(scFont(19)),
                  },
                ]}
                numberOfLines={3}
              >
                {previewText}
              </Text>
            ) : null}

            {post.permalink ? (
              <View style={styles.footer}>
                <Text
                  style={[
                    styles.linkText,
                    { color: theme.text, fontSize: scFont(13) },
                  ]}
                >
                  {copy.viewPost}
                </Text>
                <Ionicons
                  name="open-outline"
                  size={14}
                  color={theme.textSoft}
                />
              </View>
            ) : null}
          </View>
        </ScalePressable>
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontWeight: "800",
  },
  sectionAction: {
    fontWeight: "700",
  },
  centerBox: {
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  mutedText: {
    textAlign: "center",
  },
  errorText: {
    fontWeight: "600",
    textAlign: "center",
  },
  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 2,
  },
  retryText: {
    fontWeight: "700",
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  handleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  handle: {
    fontWeight: "700",
  },
  date: {},
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontWeight: "700",
  },
  carouselWrap: {
    width: "100%",
    overflow: "hidden",
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  slideFallback: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  dotsOverlay: {
    position: "absolute",
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 16,
    backgroundColor: "#FFFFFF",
  },
  dotInactive: {
    width: 6,
    backgroundColor: "rgba(255,255,255,0.52)",
  },
  imageFallback: {
    width: "100%",
    paddingVertical: 36,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  body: {},
  caption: {},
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 2,
  },
  linkText: {
    fontWeight: "700",
  },
});
