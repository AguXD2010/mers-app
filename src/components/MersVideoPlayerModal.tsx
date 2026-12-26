import { Ionicons } from "@expo/vector-icons";
import * as ScreenOrientation from "expo-screen-orientation";
import React, { useEffect, useMemo, useState } from "react";
import {
  Linking,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { useMers } from "../context/MersContext";

/**
 * Origen HTTPS usado como identidad (Referer / origin) frente a YouTube.
 * Si MERS tiene sitio web propio HTTPS o ya definiste android.package en app.json,
 * puedes cambiar esta constante por ese dominio (ej. 'https://merschile.cl').
 */
const EMBED_ORIGIN = "https://merschile.app";

const ANDROID_MOBILE_UA =
  "Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";

type PlayerMode = "direct" | "nocookie-html";

function extractVideoId(raw: string): string {
  const trimmed = raw.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(
    /(?:v=|youtu\.be\/|\/embed\/|\/live\/)([a-zA-Z0-9_-]{11})/,
  );
  return match ? match[1] : trimmed.replace(/[^a-zA-Z0-9_-]/g, "");
}

function buildYouTubeEmbedUrl(videoId: string, useNoCookie: boolean): string {
  const host = useNoCookie
    ? "https://www.youtube-nocookie.com"
    : "https://www.youtube.com";
  const params = [
    "autoplay=1",
    "playsinline=1",
    "rel=0",
    "fs=1",
    "controls=1",
    "enablejsapi=1",
    `origin=${encodeURIComponent(EMBED_ORIGIN)}`,
    `widget_referrer=${encodeURIComponent(EMBED_ORIGIN)}`,
  ].join("&");
  return `${host}/embed/${videoId}?${params}`;
}

function buildYouTubeEmbedHtml(embedUrl: string): string {
  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 100%; height: 100%; background: #000; overflow: hidden; }
      iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
    </style>
  </head>
  <body>
    <iframe
      src="${embedUrl}"
      title="MERS Video"
      referrerpolicy="strict-origin-when-cross-origin"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
      allowfullscreen
      webkitallowfullscreen
      mozallowfullscreen
    ></iframe>
  </body>
</html>`;
}

export function MersVideoPlayerModal() {
  const { activeVideo, closeInAppVideo, theme, scFont, scSpace } = useMers();
  const insets = useSafeAreaInsets();

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [audioOnly, setAudioOnly] = useState(false);
  const [playerMode, setPlayerMode] = useState<PlayerMode>("direct");

  const safeVideoId = useMemo(
    () => (activeVideo?.videoId ? extractVideoId(activeVideo.videoId) : ""),
    [activeVideo?.videoId],
  );

  const embedUrl = useMemo(
    () =>
      safeVideoId
        ? buildYouTubeEmbedUrl(safeVideoId, playerMode === "nocookie-html")
        : "",
    [safeVideoId, playerMode],
  );

  const html = useMemo(
    () => (embedUrl ? buildYouTubeEmbedHtml(embedUrl) : ""),
    [embedUrl],
  );

  const lockPortrait = () => {
    if (Platform.OS === "web") return;
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.PORTRAIT_UP,
    ).catch(() => undefined);
  };

  const lockLandscape = () => {
    if (Platform.OS === "web") return;
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.LANDSCAPE,
    ).catch(() => undefined);
  };

  useEffect(() => {
    setPlayerMode("direct");
  }, [safeVideoId]);

  // Al abrir un video permitimos girar el teléfono; al cerrarlo volvemos a vertical
  useEffect(() => {
    if (!activeVideo) {
      setIsFullscreen(false);
      setIsMinimized(false);
      setAudioOnly(false);
      lockPortrait();
      return;
    }

    setIsMinimized(false);
    setAudioOnly(Boolean(activeVideo.startAudioOnly));

    if (Platform.OS === "web") return;
    ScreenOrientation.unlockAsync().catch(() => undefined);

    const sub = ScreenOrientation.addOrientationChangeListener((event) => {
      const o = event.orientationInfo.orientation;
      if (
        o === ScreenOrientation.Orientation.LANDSCAPE_LEFT ||
        o === ScreenOrientation.Orientation.LANDSCAPE_RIGHT
      ) {
        setIsFullscreen(true);
        setIsMinimized(false);
      } else if (o === ScreenOrientation.Orientation.PORTRAIT_UP) {
        setIsFullscreen(false);
      }
    });

    return () => {
      ScreenOrientation.removeOrientationChangeListener(sub);
    };
  }, [activeVideo]);

  if (!activeVideo) return null;

  const handleToggleFullscreen = () => {
    if (isFullscreen) {
      setIsFullscreen(false);
      lockPortrait();
    } else {
      setIsMinimized(false);
      setAudioOnly(false);
      setIsFullscreen(true);
      lockLandscape();
    }
  };

  const handleClose = () => {
    setIsFullscreen(false);
    setIsMinimized(false);
    setAudioOnly(false);
    lockPortrait();
    closeInAppVideo();
  };

  const handleMinimize = () => {
    if (isFullscreen) {
      setIsFullscreen(false);
      lockPortrait();
    }
    setIsMinimized(true);
  };

  const handleExpand = () => {
    setIsMinimized(false);
  };

  const openExternal = () => {
    const url = safeVideoId
      ? `https://www.youtube.com/watch?v=${safeVideoId}`
      : "https://www.youtube.com/@merschile";
    Linking.openURL(url).catch(() => undefined);
  };

  const togglePlayerMode = () => {
    setPlayerMode((prev) => (prev === "direct" ? "nocookie-html" : "direct"));
  };

  const handleShouldStartLoad = (url: string): boolean => {
    const u = url || "";
    if (!u) return false;

    // Permite enlaces explícitos para ver en YouTube abriendo la app/navegador externo
    if (
      u.includes("youtube.com/watch") ||
      u.includes("youtu.be/") ||
      u.includes("youtube.com/@") ||
      u.includes("youtube.com/channel/")
    ) {
      Linking.openURL(u).catch(() => undefined);
      return false;
    }

    if (
      u.startsWith("about:blank") ||
      u.startsWith("data:") ||
      u.startsWith("blob:") ||
      u.startsWith(EMBED_ORIGIN) ||
      u.includes("youtube.com/embed") ||
      u.includes("youtube-nocookie.com/embed") ||
      u.includes("youtube.com/s/") ||
      u.includes("googlevideo.com") ||
      u.includes("ytimg.com") ||
      u.includes("gstatic.com") ||
      u.includes("googleapis.com") ||
      u.includes("google.com/recaptcha") ||
      u.includes("google.com/js") ||
      u === "https://www.youtube.com/" ||
      u === "https://www.youtube.com"
    ) {
      return true;
    }

    return false;
  };

  const renderPlayerSurface = () => {
    if (!safeVideoId) {
      return (
        <View style={styles.invalidBox}>
          <Ionicons name="alert-circle-outline" size={28} color="#F87171" />
          <Text style={styles.invalidText}>
            No se encontró un ID de video válido.
          </Text>
        </View>
      );
    }

    if (Platform.OS === "web") {
      return React.createElement("iframe", {
        src: embedUrl,
        style: { width: "100%", height: "100%", border: 0 },
        allow:
          "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen",
        allowFullScreen: true,
        referrerPolicy: "strict-origin-when-cross-origin",
      });
    }

    const webViewSource =
      playerMode === "direct"
        ? {
            uri: embedUrl,
            headers: { Referer: EMBED_ORIGIN },
          }
        : {
            html,
            baseUrl: EMBED_ORIGIN,
          };

    return (
      <WebView
        key={`${safeVideoId}-${playerMode}`}
        source={webViewSource}
        style={styles.webview}
        allowsFullscreenVideo
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        javaScriptEnabled
        domStorageEnabled
        thirdPartyCookiesEnabled
        sharedCookiesEnabled
        mixedContentMode="compatibility"
        originWhitelist={["*"]}
        setSupportMultipleWindows={false}
        userAgent={Platform.OS === "android" ? ANDROID_MOBILE_UA : undefined}
        onShouldStartLoadWithRequest={(req) => handleShouldStartLoad(req.url)}
      />
    );
  };

  // Siempre mantenemos montado el mismo WebView para que no se corte ni recargue al minimizar
  return (
    <View
      pointerEvents={isMinimized ? "box-none" : "auto"}
      style={[
        isMinimized
          ? [
              styles.miniWrapper,
              {
                bottom: Math.max(insets.bottom, 8) + 66,
                backgroundColor: theme.surface,
                borderColor: theme.borderStrong,
              },
              audioOnly ? styles.miniWrapperAudio : styles.miniWrapperVideo,
            ]
          : [
              styles.fullOverlay,
              { backgroundColor: isFullscreen ? "#000000" : theme.bg },
            ],
      ]}
    >
      {!isMinimized && isFullscreen ? <StatusBar hidden /> : null}

      {/* Cabecera en modo normal (no pantalla completa ni minimizado) */}
      {!isMinimized && !isFullscreen ? (
        <View
          style={[
            styles.header,
            {
              paddingTop: Math.max(insets.top, 12) + 6,
              borderBottomColor: theme.border,
              backgroundColor: theme.surface,
            },
          ]}
        >
          <View style={styles.headerLeft}>
            {activeVideo.isLive ? (
              <View style={styles.liveChip}>
                <View style={styles.liveDot} />
                <Text style={[styles.liveChipText, { fontSize: scFont(10.5) }]}>
                  EN VIVO
                </Text>
              </View>
            ) : null}
            <Text
              numberOfLines={1}
              style={[
                styles.title,
                { color: theme.text, fontSize: scFont(14.5) },
              ]}
            >
              {activeVideo.title}
            </Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              hitSlop={8}
              onPress={handleMinimize}
              style={[styles.iconBtn, { backgroundColor: theme.surfaceAlt }]}
            >
              <Ionicons name="chevron-down" size={20} color={theme.text} />
            </Pressable>
            <Pressable
              hitSlop={8}
              onPress={handleClose}
              style={[styles.iconBtn, { backgroundColor: theme.surfaceAlt }]}
            >
              <Ionicons name="close" size={20} color={theme.text} />
            </Pressable>
          </View>
        </View>
      ) : null}

      {/* Superficie de video (nunca se desmonta; en "solo audio" se encoge a 1x1 para seguir sonando) */}
      <View
        style={[
          isFullscreen
            ? styles.videoFullscreen
            : isMinimized
              ? audioOnly
                ? styles.hiddenAudioKeeper
                : styles.videoMini
              : audioOnly
                ? styles.hiddenAudioKeeper
                : styles.videoNormal,
        ]}
      >
        {renderPlayerSurface()}

        {!isMinimized && isFullscreen ? (
          <Pressable
            onPress={handleToggleFullscreen}
            style={[
              styles.exitFsBtn,
              {
                top: Math.max(insets.top, 12) + 8,
                right: Math.max(insets.right, 16) + 8,
              },
            ]}
          >
            <Ionicons name="contract-outline" size={18} color="#FFFFFF" />
            <Text style={styles.exitFsText}>Vertical</Text>
          </Pressable>
        ) : null}
      </View>

      {/* Vista "Solo audio" cuando está expandido */}
      {!isMinimized && !isFullscreen && audioOnly ? (
        <View
          style={[
            styles.audioStage,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View
            style={[styles.audioIconCircle, { backgroundColor: theme.primary }]}
          >
            <Ionicons name="headset" size={38} color={theme.primaryText} />
          </View>
          <Text
            style={[
              styles.audioTitle,
              { color: theme.text, fontSize: scFont(16) },
            ]}
          >
            Modo solo audio
          </Text>
          <Text
            numberOfLines={2}
            style={[
              styles.audioSub,
              { color: theme.textMuted, fontSize: scFont(13) },
            ]}
          >
            {activeVideo.title}
          </Text>
          <Text
            style={[
              styles.audioHint,
              { color: theme.textMuted, fontSize: scFont(11.5) },
            ]}
          >
            Puedes minimizar para seguir escuchando mientras navegas por la app.
          </Text>
        </View>
      ) : null}

      {/* Controles inferiores en vista expandida */}
      {!isMinimized && !isFullscreen ? (
        <View
          style={[
            styles.controlsWrap,
            { padding: scSpace(16), gap: scSpace(12) },
          ]}
        >
          <View style={styles.controlsRow}>
            <Pressable
              onPress={handleToggleFullscreen}
              style={[
                styles.ctrlBtn,
                { backgroundColor: theme.primary, flex: 1 },
              ]}
            >
              <Ionicons
                name="expand-outline"
                size={18}
                color={theme.primaryText}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.ctrlBtnText,
                  { color: theme.primaryText, fontSize: scFont(12.5) },
                ]}
              >
                Pantalla completa
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setAudioOnly((v) => !v)}
              style={[
                styles.ctrlBtn,
                {
                  flex: 1,
                  backgroundColor: audioOnly ? theme.secondary : theme.surface,
                  borderWidth: 1,
                  borderColor: audioOnly ? theme.secondary : theme.border,
                },
              ]}
            >
              <Ionicons
                name={audioOnly ? "videocam-outline" : "headset-outline"}
                size={18}
                color={audioOnly ? "#08101E" : theme.text}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.ctrlBtnText,
                  {
                    color: audioOnly ? "#08101E" : theme.text,
                    fontSize: scFont(12.5),
                  },
                ]}
              >
                {audioOnly ? "Ver video" : "Solo audio"}
              </Text>
            </Pressable>
          </View>

          <View style={styles.controlsRow}>
            <Pressable
              onPress={handleMinimize}
              style={[
                styles.ctrlBtn,
                {
                  flex: 1,
                  backgroundColor: theme.surface,
                  borderWidth: 1,
                  borderColor: theme.border,
                },
              ]}
            >
              <Ionicons name="browsers-outline" size={17} color={theme.text} />
              <Text
                numberOfLines={1}
                style={[
                  styles.ctrlBtnText,
                  { color: theme.text, fontSize: scFont(12.5) },
                ]}
              >
                Minimizar en la app
              </Text>
            </Pressable>

            <Pressable
              onPress={openExternal}
              style={[
                styles.ctrlBtn,
                {
                  backgroundColor: theme.surface,
                  borderWidth: 1,
                  borderColor: theme.border,
                  paddingHorizontal: 14,
                },
              ]}
            >
              <Ionicons name="open-outline" size={17} color={theme.textSoft} />
            </Pressable>
          </View>

          <View
            style={[
              styles.infoCard,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                padding: scSpace(14),
                gap: scSpace(8),
              },
            ]}
          >
            <Text
              style={[
                styles.infoTitle,
                { color: theme.text, fontSize: scFont(14) },
              ]}
            >
              {activeVideo.title}
            </Text>
            <Text
              style={[
                styles.infoText,
                { color: theme.textMuted, fontSize: scFont(12.5) },
              ]}
            >
              Gira tu teléfono horizontalmente o toca «Pantalla completa» para
              ampliar la imagen.
            </Text>

            {Platform.OS !== "web" ? (
              <Pressable
                onPress={togglePlayerMode}
                style={[
                  styles.altModeBtn,
                  {
                    backgroundColor: theme.surfaceAlt,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Ionicons
                  name="refresh-outline"
                  size={15}
                  color={theme.primary}
                />
                <Text
                  style={[
                    styles.altModeText,
                    { color: theme.textSoft, fontSize: scFont(12) },
                  ]}
                >
                  {playerMode === "direct"
                    ? "¿No carga? Probar reproductor alternativo (no-cookie)"
                    : "Volver al reproductor directo"}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}

      {/* Barra compacta del mini-reproductor flotante */}
      {isMinimized ? (
        <View style={styles.miniBar}>
          <Pressable style={styles.miniTitleArea} onPress={handleExpand}>
            {audioOnly ? (
              <Ionicons name="headset" size={15} color={theme.primary} />
            ) : null}
            <Text
              numberOfLines={1}
              style={[
                styles.miniTitle,
                { color: theme.text, fontSize: scFont(12) },
              ]}
            >
              {activeVideo.title}
            </Text>
          </Pressable>
          <Pressable hitSlop={8} onPress={() => setAudioOnly((v) => !v)}>
            <Ionicons
              name={audioOnly ? "videocam-outline" : "headset-outline"}
              size={16}
              color={theme.primary}
            />
          </Pressable>
          <Pressable hitSlop={8} onPress={handleExpand}>
            <Ionicons name="expand-outline" size={16} color={theme.text} />
          </Pressable>
          <Pressable hitSlop={8} onPress={handleClose}>
            <Ionicons name="close" size={17} color="#F87171" />
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fullOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
    elevation: 25,
  },
  miniWrapper: {
    position: "absolute",
    right: 12,
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    zIndex: 999,
    elevation: 25,
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  miniWrapperVideo: { width: 224 },
  miniWrapperAudio: { left: 12, right: 12 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 10,
  },
  headerLeft: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8 },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  liveChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#DC2626",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#FFFFFF" },
  liveChipText: { color: "#FFFFFF", fontWeight: "800", letterSpacing: 0.5 },
  title: { fontWeight: "800", flexShrink: 1 },
  videoNormal: { width: "100%", aspectRatio: 16 / 9, backgroundColor: "#000" },
  videoMini: { width: 224, height: 126, backgroundColor: "#000" },
  videoFullscreen: { flex: 1, backgroundColor: "#000" },
  hiddenAudioKeeper: {
    position: "absolute",
    width: 1,
    height: 1,
    opacity: 0.01,
    overflow: "hidden",
  },
  webview: { flex: 1, backgroundColor: "#000" },
  invalidBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#000",
    gap: 8,
    padding: 16,
  },
  invalidText: { color: "#E5E7EB", fontSize: 13, textAlign: "center" },
  exitFsBtn: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(0,0,0,0.68)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.28)",
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
  },
  exitFsText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  audioStage: {
    margin: 16,
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 34,
    paddingHorizontal: 20,
    alignItems: "center",
    gap: 10,
  },
  audioIconCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  audioTitle: { fontWeight: "800" },
  audioSub: { textAlign: "center", fontWeight: "600" },
  audioHint: { textAlign: "center", lineHeight: 18 },
  controlsWrap: { flex: 1 },
  controlsRow: { flexDirection: "row", gap: 10 },
  ctrlBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  ctrlBtnText: { fontWeight: "800" },
  infoCard: { borderRadius: 14, borderWidth: 1 },
  infoTitle: { fontWeight: "800" },
  infoText: { lineHeight: 18 },
  altModeBtn: {
    marginTop: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 9,
    paddingHorizontal: 10,
  },
  altModeText: { fontWeight: "700", flexShrink: 1, textAlign: "center" },
  miniBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 9,
  },
  miniTitleArea: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  miniTitle: { fontWeight: "700", flexShrink: 1 },
});
