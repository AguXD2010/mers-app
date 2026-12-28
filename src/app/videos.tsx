import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
  Linking,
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
import {
  FadeSlideIn,
  GlassAmbientOrbs,
  GlassCard,
  PulseDot,
  ScalePressable,
  getFloatingTabClearance,
  isDarkColor,
  withAlpha,
} from "../components/MersMotion";
import { ReactionBurst } from "../components/ReactionBurst";
import { useMers } from "../context/MersContext";
import {
  YOUTUBE_CHANNEL_URL,
  formatDateEs,
  formatTimeShort,
} from "../data/mersData";

const TRANSFER_DATA = {
  title: "Datos de transferencia",
  organization: "Ministerio Evangelístico Roca de Salvación",
  bank: "Banco de Chile",
  rut: "65.047.406-6",
  accountType: "Cuenta Corriente",
  accountNumber: "001697736701",
};

const TRANSFER_COPY_TEXT = [
  TRANSFER_DATA.organization,
  TRANSFER_DATA.bank,
  `RUT: ${TRANSFER_DATA.rut}`,
  TRANSFER_DATA.accountType,
  `N° Cuenta: ${TRANSFER_DATA.accountNumber}`,
].join("\n");

export default function VideosScreen() {
  const {
    theme,
    t,
    language,
    scFont,
    scSpace,
    currentAccount,
    openInAppVideo,
    videos,
    videosFromLiveFeed,
    isSyncingVideos,
    lastVideosSync,
    isLive,
    liveVideoId,
    liveTitle,
    refreshAll,
    toggleVideoLike,
    toggleFavoriteVideo,
  } = useMers();

  const insets = useSafeAreaInsets();
  const isDark = isDarkColor(theme.bg);
  const bottomClearance = getFloatingTabClearance(insets.bottom, scSpace);
  const glassControlBg = withAlpha("#FFFFFF", isDark ? 0.08 : 0.45);
  const glassControlBorder = withAlpha("#FFFFFF", isDark ? 0.14 : 0.44);
  const syncInnerSize = Math.max(36, Math.round(scSpace(40)) - 2);
  const [copiedTransfer, setCopiedTransfer] = useState(false);

  const handleCopyTransfer = async () => {
    try {
      await Clipboard.setStringAsync(TRANSFER_COPY_TEXT);
      setCopiedTransfer(true);
      setTimeout(() => setCopiedTransfer(false), 1800);
    } catch {
      Alert.alert(t.common.openErrorTitle, t.common.openErrorMsg);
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
    startAudioOnly = false,
  ) => {
    const videoId = extractYouTubeId(video.url, video.id);
    if (videoId) {
      openInAppVideo({
        videoId,
        title: video.title,
        isLive: false,
        startAudioOnly,
      });
    } else {
      Linking.openURL(video.url).catch(() =>
        Alert.alert(t.common.openErrorTitle, t.common.openErrorMsg),
      );
    }
  };

  const openLiveInApp = () => {
    const videoId = liveVideoId
      ? extractYouTubeId(liveVideoId, liveVideoId)
      : "";
    if (videoId) {
      openInAppVideo({
        videoId,
        title: liveTitle || t.home.liveTitle,
        isLive: true,
      });
    } else {
      router.push("/");
    }
  };

  const handleAuthNeeded = (
    res:
      | { ok: boolean; requiresAuth?: boolean }
      | Promise<{ ok: boolean; requiresAuth?: boolean }>,
  ) => {
    Promise.resolve(res).then((resolved) => {
      if (!resolved.ok && resolved.requiresAuth) {
        Alert.alert(t.common.accountRequiredTitle, t.common.accountRequiredMsg, [
          { text: t.common.cancel, style: "cancel" },
          { text: t.common.goToProfile, onPress: () => router.push("/perfil") },
        ]);
      }
    });
  };

  const liveAccentText = isDark ? "#FECACA" : "#991B1B";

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
            gap: scSpace(13),
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isSyncingVideos}
            onRefresh={() => {
              void refreshAll();
            }}
            tintColor={theme.primary}
          />
        }
      >
        <FadeSlideIn delay={0} style={styles.header}>
          <View style={styles.flexOne}>
            <Text
              style={[
                styles.title,
                { color: theme.text, fontSize: scFont(24) },
              ]}
            >
              {t.videos.title}
            </Text>
            <Text
              style={[
                styles.subtitle,
                { color: theme.textMuted, fontSize: scFont(12) },
              ]}
            >
              {videosFromLiveFeed
                ? t.videos.liveFeed
                : t.videos.offlineFallback}
              {lastVideosSync ? ` · ${formatTimeShort(lastVideosSync)}` : ""}
            </Text>
          </View>

          <ScalePressable
            onPress={() => {
              void refreshAll();
            }}
          >
            <GlassCard
              radius={14}
              isDark={isDark}
              surfaceColor={theme.surface}
              intensity={30}
              contentStyle={{
                width: syncInnerSize,
                height: syncInnerSize,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="refresh-outline" size={18} color={theme.text} />
            </GlassCard>
          </ScalePressable>
        </FadeSlideIn>

        {isLive ? (
          <FadeSlideIn delay={40}>
            <ScalePressable scaleTo={0.985} onPress={openLiveInApp}>
              <GlassCard
                radius={16}
                isDark={isDark}
                surfaceColor={theme.live}
                gradientColors={[
                  withAlpha(theme.live, isDark ? 0.34 : 0.22),
                  withAlpha(theme.live, isDark ? 0.16 : 0.1),
                ]}
                borderColor={withAlpha(theme.live, 0.72)}
                intensity={32}
                contentStyle={[
                  styles.liveBannerInner,
                  {
                    paddingHorizontal: scSpace(13),
                    paddingVertical: scSpace(11),
                  },
                ]}
              >
                <PulseDot color={theme.live} size={7} active />
                <Text
                  style={[
                    styles.liveBannerText,
                    { color: liveAccentText, fontSize: scFont(13) },
                  ]}
                >
                  {t.videos.liveNowBanner}
                </Text>
                <Ionicons
                  name="play-circle-outline"
                  size={18}
                  color={liveAccentText}
                />
              </GlassCard>
            </ScalePressable>
          </FadeSlideIn>
        ) : null}

        <FadeSlideIn delay={60}>
          <GlassCard
            radius={20}
            isDark={isDark}
            surfaceColor={theme.surface}
            intensity={32}
            contentStyle={{ padding: scSpace(14), gap: scSpace(8) }}
          >
            <View style={styles.transferHeader}>
              <View style={styles.transferTitleRow}>
                <Ionicons name="card-outline" size={17} color={theme.primary} />
                <Text
                  style={[
                    styles.transferTitle,
                    { color: theme.text, fontSize: scFont(15) },
                  ]}
                >
                  {TRANSFER_DATA.title}
                </Text>
              </View>

              <ScalePressable
                onPress={() => {
                  void handleCopyTransfer();
                }}
                style={[
                  styles.copyBtn,
                  {
                    backgroundColor: glassControlBg,
                    borderColor: glassControlBorder,
                  },
                ]}
              >
                <Ionicons
                  name={copiedTransfer ? "checkmark" : "copy-outline"}
                  size={13}
                  color={copiedTransfer ? theme.primary : theme.text}
                />
                <Text
                  style={[
                    styles.copyBtnText,
                    {
                      color: copiedTransfer ? theme.primary : theme.text,
                      fontSize: scFont(12),
                    },
                  ]}
                >
                  {copiedTransfer ? "Copiado" : "Copiar"}
                </Text>
              </ScalePressable>
            </View>

            <Text
              style={[
                styles.transferOrg,
                { color: theme.text, fontSize: scFont(13.5) },
              ]}
            >
              {TRANSFER_DATA.organization}
            </Text>
            <Text
              style={[
                styles.meta,
                { color: theme.textSoft, fontSize: scFont(12.5) },
              ]}
            >
              {TRANSFER_DATA.bank} · {TRANSFER_DATA.accountType}
            </Text>
            <Text
              style={[
                styles.meta,
                { color: theme.textSoft, fontSize: scFont(12.5) },
              ]}
            >
              RUT: {TRANSFER_DATA.rut}
            </Text>
            <Text
              style={[
                styles.meta,
                { color: theme.textSoft, fontSize: scFont(12.5) },
              ]}
            >
              N° Cuenta: {TRANSFER_DATA.accountNumber}
            </Text>
          </GlassCard>
        </FadeSlideIn>

        <FadeSlideIn delay={80}>
          <ScalePressable
            scaleTo={0.985}
            onPress={() =>
              Linking.openURL(YOUTUBE_CHANNEL_URL).catch(() => undefined)
            }
          >
            <GlassCard
              radius={16}
              isDark={isDark}
              surfaceColor={theme.surface}
              intensity={30}
              contentStyle={[styles.channelBarInner, { padding: scSpace(12) }]}
            >
              <Ionicons name="logo-youtube" size={18} color="#EF4444" />
              <Text
                numberOfLines={1}
                style={[
                  styles.channelBarText,
                  { color: theme.textSoft, fontSize: scFont(13) },
                ]}
              >
                {t.videos.openChannel}
              </Text>
              <Ionicons name="open-outline" size={14} color={theme.textMuted} />
            </GlassCard>
          </ScalePressable>
        </FadeSlideIn>

        {videos.map((video, index) => {
          const liked =
            currentAccount?.likedVideoIds.includes(video.id) ?? false;
          const fav = currentAccount?.favoriteVideoId === video.id;

          return (
            <FadeSlideIn key={video.id} delay={110 + Math.min(index, 8) * 45}>
              <GlassCard
                radius={20}
                isDark={isDark}
                surfaceColor={theme.surface}
                intensity={32}
                contentStyle={{ padding: 0 }}
              >
                <ScalePressable
                  scaleTo={0.985}
                  style={styles.thumbnailWrap}
                  onPress={() => openVideo(video, false)}
                >
                  <Image
                    source={{ uri: video.thumbnail }}
                    style={styles.thumbnail}
                    resizeMode="cover"
                  />
                  <View style={styles.playOverlay}>
                    <View style={styles.playCircle}>
                      <Ionicons
                        name="play"
                        size={24}
                        color="#FFFFFF"
                        style={{ marginLeft: 3 }}
                      />
                    </View>
                  </View>
                  <View
                    style={[
                      styles.indexBadge,
                      { borderColor: withAlpha(theme.primary, 0.8) },
                    ]}
                  >
                    <Text
                      style={[
                        styles.indexText,
                        { color: theme.primary, fontSize: scFont(11) },
                      ]}
                    >
                      #{index + 1}
                    </Text>
                  </View>
                  {video.duration ? (
                    <View style={styles.durationBadge}>
                      <Text
                        style={[styles.durationText, { fontSize: scFont(11) }]}
                      >
                        {video.duration}
                      </Text>
                    </View>
                  ) : null}
                </ScalePressable>

                <View
                  style={[
                    styles.body,
                    { padding: scSpace(14), gap: scSpace(6) },
                  ]}
                >
                  <Pressable onPress={() => openVideo(video, false)}>
                    <Text
                      style={[
                        styles.videoTitle,
                        {
                          color: theme.text,
                          fontSize: scFont(15),
                          lineHeight: Math.round(scFont(20)),
                        },
                      ]}
                    >
                      {video.title}
                    </Text>
                  </Pressable>
                  <Text
                    style={[
                      styles.meta,
                      { color: theme.textMuted, fontSize: scFont(12) },
                    ]}
                  >
                    {video.publishedAt
                      ? formatDateEs(video.publishedAt, language)
                      : "MERS Chile"}
                  </Text>

                  <View style={styles.actionsRow}>
                    <View
                      style={[
                        styles.actionBtn,
                        {
                          backgroundColor: liked
                            ? "rgba(248, 113, 113, 0.18)"
                            : glassControlBg,
                          borderColor: liked
                            ? "rgba(248, 113, 113, 0.55)"
                            : glassControlBorder,
                          paddingVertical: scSpace(3),
                          paddingHorizontal: scSpace(6),
                        },
                      ]}
                    >
                      <ReactionBurst
                        active={liked}
                        onPress={() =>
                          handleAuthNeeded(toggleVideoLike(video.id))
                        }
                        activeIcon="heart"
                        inactiveIcon="heart-outline"
                        activeColor="#F87171"
                        inactiveColor={theme.textSoft}
                        size={Math.round(scFont(16))}
                        label={liked ? t.videos.saved : t.videos.like}
                        labelColor={theme.text}
                      />
                    </View>

                    <View
                      style={[
                        styles.actionBtn,
                        {
                          backgroundColor: fav
                            ? "rgba(251, 191, 36, 0.18)"
                            : glassControlBg,
                          borderColor: fav
                            ? "rgba(251, 191, 36, 0.55)"
                            : glassControlBorder,
                          paddingVertical: scSpace(3),
                          paddingHorizontal: scSpace(6),
                        },
                      ]}
                    >
                      <ReactionBurst
                        active={fav}
                        onPress={() =>
                          handleAuthNeeded(toggleFavoriteVideo(video.id))
                        }
                        activeIcon="star"
                        inactiveIcon="star-outline"
                        activeColor={theme.primary}
                        inactiveColor={theme.textSoft}
                        size={Math.round(scFont(16))}
                        label={fav ? t.videos.favorite : t.videos.pin}
                        labelColor={theme.text}
                      />
                    </View>

                    <View accessibilityLabel="Solo audio">
                      <ScalePressable
                        style={[
                          styles.iconOnlyBtn,
                          {
                            backgroundColor: glassControlBg,
                            borderColor: glassControlBorder,
                            width: scSpace(40),
                            height: scSpace(40),
                          },
                        ]}
                        onPress={() => openVideo(video, true)}
                      >
                        <Ionicons
                          name="headset-outline"
                          size={17}
                          color={theme.textSoft}
                        />
                      </ScalePressable>
                    </View>

                    <View accessibilityLabel={t.common.share}>
                      <ScalePressable
                        style={[
                          styles.iconOnlyBtn,
                          {
                            backgroundColor: glassControlBg,
                            borderColor: glassControlBorder,
                            width: scSpace(40),
                            height: scSpace(40),
                          },
                        ]}
                        onPress={() =>
                          Share.share({
                            message: `${video.title}\n${video.url}`,
                          }).catch(() => undefined)
                        }
                      >
                        <Ionicons
                          name="share-outline"
                          size={17}
                          color={theme.textSoft}
                        />
                      </ScalePressable>
                    </View>
                  </View>
                </View>
              </GlassCard>
            </FadeSlideIn>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { gap: 13 },
  flexOne: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 12 },
  title: { fontWeight: "800" },
  subtitle: { marginTop: 2 },
  liveBannerInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  liveBannerText: { flex: 1, fontWeight: "700" },
  channelBarInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  channelBarText: { flex: 1, fontWeight: "700" },
  thumbnailWrap: {
    width: "100%",
    overflow: "hidden",
    backgroundColor: "#111827",
  },
  thumbnail: {
    width: "100%",
    aspectRatio: 16 / 9,
    backgroundColor: "#111827",
  },
  playOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.22)",
    alignItems: "center",
    justifyContent: "center",
  },
  playCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(5,11,22,0.62)",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.68)",
    alignItems: "center",
    justifyContent: "center",
  },
  indexBadge: {
    position: "absolute",
    left: 10,
    top: 10,
    backgroundColor: "rgba(5,11,22,0.72)",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  indexText: { fontWeight: "800" },
  durationBadge: {
    position: "absolute",
    right: 10,
    bottom: 10,
    backgroundColor: "rgba(5,11,22,0.78)",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255,255,255,0.22)",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  durationText: { color: "#FFFFFF", fontWeight: "700" },
  body: {},
  videoTitle: { fontWeight: "700" },
  meta: {},
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  actionBtn: {
    flex: 1,
    minWidth: 102,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 10,
  },
  iconOnlyBtn: {
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  transferHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  transferTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  transferTitle: { fontWeight: "800" },
  transferOrg: { fontWeight: "700" },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  copyBtnText: { fontWeight: "700" },
});