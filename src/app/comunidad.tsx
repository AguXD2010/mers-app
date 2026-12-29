import * as Notifications from 'expo-notifications';
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Keyboard,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import {
  BroadcastComposerCard,
  type BroadcastSubmitPayload,
} from "../components/BroadcastComposerCard";
import { CountryPickerModal } from "../components/CountryPickerModal";
import { SlideButton, SlidingSwitch } from "../components/GlassControls";
import {
  BrandAvatar,
  FadeSlideIn,
  GlassAmbientOrbs,
  GlassCard,
  getFloatingTabClearance,
  isDarkColor,
  withAlpha,
} from "../components/MersMotion";
import { ReactionBurst } from "../components/ReactionBurst";
import { useMers } from "../context/MersContext";
import {
  COMMUNITY_CATEGORY_META,
  CommunityCategory,
  formatDateEs,
} from "../data/mersData";
import {
  detectCountryByIp,
  getCountryItem,
  type CountryItem,
} from "../services/countryGeoService";
import { isSupabaseConfigured } from "../services/supabaseClient";

type Filter = "all" | CommunityCategory;
type CountrySource = "ip" | "manual" | "locale";

interface NoticeState {
  title: string;
  message: string;
  primaryLabel: string;
  secondaryLabel?: string;
  destructive?: boolean;
  onPrimary?: () => void;
}

const WHATSAPP_CHANNEL_URL =
  "https://whatsapp.com/channel/0029Vb8J9r9Jpe8XUA1Y7g0i";

async function notifyAdminCommunityEvent(title: string, body: string) {
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: true },
      trigger: null,
    });
  } catch {
    // Silencioso si el dispositivo no otorgó permisos
  }
}

const CATEGORIES: CommunityCategory[] = [
  "peticion",
  "agradecimiento",
  "sanidad",
];

function normalizeCountrySource(source: unknown): CountrySource {
  if (source === "ip" || source === "manual" || source === "locale") {
    return source;
  }
  return "locale";
}

export default function ComunidadScreen() {
  const insets = useSafeAreaInsets();
  const {
    theme,
    t,
    language,
    uiScale,
    scFont,
    scSpace,
    accounts,
    currentAccount,
    isAdmin,
    isModerator,
    isPastor,
    communityPosts,
    addCommunityPost,
    publishBroadcast,
    togglePostSupport,
    addPostComment,
    reportPost,
    deleteOwnPost,
    deletePostAsModerator,
  } = useMers();

  const canPublishBroadcast = isAdmin || isModerator || isPastor;
  const canDeleteMessages = isAdmin || isModerator || isPastor;
  const isDark = isDarkColor(theme.bg);
  const bottomClearance = getFloatingTabClearance(insets.bottom, scSpace);
  const glassControlBg = withAlpha("#FFFFFF", isDark ? 0.08 : 0.45);
  const glassControlBorder = withAlpha("#FFFFFF", isDark ? 0.14 : 0.44);
  const glassChipBg = withAlpha(theme.surface, isDark ? 0.56 : 0.72);
  const glassChipBorder = withAlpha("#FFFFFF", isDark ? 0.16 : 0.52);

  const [filter, setFilter] = useState<Filter>("all");
  const [composerOpen, setComposerOpen] = useState(false);
  const [category, setCategory] = useState<CommunityCategory>("peticion");
  const [authorName, setAuthorName] = useState("");
  const [draftText, setDraftText] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isPrivateForPastors, setIsPrivateForPastors] = useState(false);
  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(
    null,
  );
  const [commentText, setCommentText] = useState("");
  const [notice, setNotice] = useState<NoticeState | null>(null);

  const switchScale = Math.min(1.16, Math.max(1, uiScale));
  const [countryCode, setCountryCode] = useState("CL");
  const [countrySource, setCountrySource] = useState<CountrySource>("locale");
  const [detectingIp, setDetectingIp] = useState(false);
  const [countryModalOpen, setCountryModalOpen] = useState(false);

  const keyboardOffset = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // En Android, el sistema suele redimensionar la ventana del Modal solo;
    // desplazar además con translateY causa el bug de "se va para arriba".
    if (Platform.OS !== "ios") return;

    const showSub = Keyboard.addListener("keyboardWillShow", (e) => {
      const h = e.endCoordinates?.height ?? 0;
      const moveY = -Math.max(0, h - Math.max(insets.bottom, 8));
      Animated.timing(keyboardOffset, {
        toValue: moveY,
        duration: e.duration ?? 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    });

    const hideSub = Keyboard.addListener("keyboardWillHide", (e) => {
      Animated.timing(keyboardOffset, {
        toValue: 0,
        duration: e?.duration ?? 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [insets.bottom, keyboardOffset]);

  const triggerIpDetect = async (force = false) => {
    setDetectingIp(true);
    try {
      const res = await detectCountryByIp(force);
      setCountryCode(res.code);
      setCountrySource(normalizeCountrySource(res.source));
    } finally {
      setDetectingIp(false);
    }
  };

  useEffect(() => {
    triggerIpDetect(false);
  }, []);

  const activeCountry = getCountryItem(countryCode);

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: t.community.all },
    { key: "peticion", label: t.categoriesShort.peticion },
    { key: "agradecimiento", label: t.categoriesShort.agradecimiento },
    { key: "sanidad", label: t.categoriesShort.sanidad },
  ];

  const visiblePosts = useMemo(() => {
    return communityPosts.filter((post) => {
      if (post.isPrivateForPastors && post.authorId !== currentAccount?.id)
        return false;
      if (filter !== "all" && post.category !== filter) return false;
      return true;
    });
  }, [communityPosts, currentAccount?.id, filter]);

  const askSignIn = () => {
    setNotice({
      title: t.common.accountRequiredTitle,
      message: t.community.signInToComment,
      secondaryLabel: t.common.cancel,
      primaryLabel: t.common.goToProfile,
      onPrimary: () => router.push("/perfil"),
    });
  };

  const handleOpenComposer = () => {
    if (!currentAccount) {
      askSignIn();
      return;
    }
    keyboardOffset.setValue(0);
    setComposerOpen(true);
  };

  const handlePublish = () => {
    const trimmedName = authorName.trim();
    const postPayload = {
      category,
      text: draftText,
      isAnonymous,
      isPrivateForPastors,
      authorName: isAnonymous ? undefined : trimmedName || undefined,
      countryCode: activeCountry.code,
      countryName: activeCountry.names[language],
      countryFlag: activeCountry.flag,
      countrySource,
    };

    const res = addCommunityPost(
      postPayload as Parameters<typeof addCommunityPost>[0],
    );
    if (!res.ok) {
      setNotice({
        title: t.community.couldNotPublish,
        message: res.error ?? t.common.openErrorMsg,
        primaryLabel: "Entendido",
      });
      return;
    }
    setAuthorName("");
    setDraftText("");
    setIsAnonymous(false);
    setIsPrivateForPastors(false);
    Keyboard.dismiss();
    setComposerOpen(false);
  };

  const handleBroadcastPublish = async (
    payload: BroadcastSubmitPayload & { isPastorsOnly?: boolean },
  ): Promise<boolean> => {
    const res = await publishBroadcast(payload);
    if (!res.ok) {
      if (res.requiresAuth) {
        askSignIn();
      } else {
        setNotice({
          title: t.community.couldNotPublish,
          message: res.error ?? t.common.openErrorMsg,
          primaryLabel: "Entendido",
        });
      }
      return false;
    }

    setNotice({
      title: "Aviso publicado",
      message: isSupabaseConfigured
        ? payload.isPastorsOnly
          ? "La difusión se guardó en Supabase y solo la podrán leer los pastores (y administradores)."
          : "La difusión se guardó en Supabase y aparecerá en Inicio para todos."
        : "Se guardó solo en este teléfono. Revisa el archivo .env y reinicia Expo con -c.",
      primaryLabel: "Perfecto",
    });
    return true;
  };

  const handleCommentSubmit = (postId: string) => {
    const res = addPostComment(postId, commentText);
    if (!res.ok) {
      if (res.requiresAuth) askSignIn();
      else
        setNotice({
          title: t.community.commentTitle,
          message: res.error ?? t.common.openErrorMsg,
          primaryLabel: "Entendido",
        });
      return;
    }
    setCommentText("");
  };

  const handleReport = (postId: string) => {
    setNotice({
      title: t.community.reportTitle,
      message: t.community.reportMsg,
      secondaryLabel: t.common.cancel,
      primaryLabel: t.community.reportBtn,
      destructive: true,
      onPrimary: () => {
        const res = reportPost(postId);
        if (res.requiresAuth) {
          askSignIn();
        } else {
          setNotice({
            title: t.community.reportThanksTitle,
            message: t.community.reportThanksMsg,
            primaryLabel: "Entendido",
          });
        }
      },
    });
  };

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.safeArea, { backgroundColor: theme.bg }]}
    >
      <GlassAmbientOrbs
        primary={theme.gold}
        secondary={theme.secondary}
        glow={theme.accentGlow}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: scSpace(14),
            paddingHorizontal: scSpace(16),
            paddingBottom: bottomClearance,
            gap: scSpace(13),
          },
        ]}
      >
        <FadeSlideIn delay={0} style={[styles.header, { gap: scSpace(12) }]}>
          <View style={[styles.flexOne, { minWidth: 160 }]}>
            <Text
              style={[
                styles.title,
                { color: theme.gold, fontSize: scFont(24) },
              ]}
            >
              {t.community.title}
            </Text>
            <Text
              style={[
                styles.subtitle,
                { color: theme.textMuted, fontSize: scFont(12) },
              ]}
            >
              {t.community.subtitle}
            </Text>
          </View>
          <SlideButton
            style={[
              styles.newBtn,
              {
                backgroundColor: theme.goldSoft,
                borderColor: theme.goldBorder,
                borderWidth: 1,
                paddingHorizontal: scSpace(14),
                paddingVertical: scSpace(9),
              },
            ]}
            onPress={handleOpenComposer}
          >
            <Ionicons
              name="add"
              size={Math.round(scFont(18))}
              color={theme.gold}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.newBtnText,
                { color: theme.gold, fontSize: scFont(13) },
              ]}
            >
              {t.community.write}
            </Text>
          </SlideButton>
        </FadeSlideIn>
        <FadeSlideIn delay={20}>
          <Pressable
            onPress={() => Linking.openURL(WHATSAPP_CHANNEL_URL).catch(() => undefined)}
            style={({ pressed }) => ({ opacity: pressed ? 0.84 : 1 })}
          >
            <GlassCard
              radius={18}
              isDark={isDark}
              surfaceColor={theme.surface}
              borderColor={theme.goldBorder}
              intensity={30}
              contentStyle={{
                flexDirection: "row",
                alignItems: "center",
                gap: scSpace(12),
                padding: scSpace(14),
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  backgroundColor: theme.goldSoft,
                  borderWidth: 1,
                  borderColor: theme.goldBorder,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons name="logo-whatsapp" size={22} color={theme.gold} />
              </View>
              <View style={styles.flexOne}>
                <Text style={{ color: theme.gold, fontSize: scFont(14), fontWeight: "800" }}>
                  Canal de WhatsApp
                </Text>
                <Text style={{ color: theme.textMuted, fontSize: scFont(12) }}>
                  Únete para recibir avisos y novedades de la comunidad
                </Text>
              </View>
              <Ionicons name="open-outline" size={18} color={theme.gold} />
            </GlassCard>
          </Pressable>
        </FadeSlideIn>
        {canPublishBroadcast ? (
          <FadeSlideIn delay={35}>
            <BroadcastComposerCard onPublish={handleBroadcastPublish} />
          </FadeSlideIn>
        ) : null}

        <FadeSlideIn delay={50}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[styles.chipsRow, { gap: scSpace(8) }]}
          >
            {filters.map((f) => {
              const active = filter === f.key;
              return (
                <SlideButton
                  key={f.key}
                  onPress={() => setFilter(f.key)}
                  sheenColor={
                    active ? "rgba(212,175,55,0.28)" : "rgba(255,255,255,0.18)"
                  }
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? theme.goldSoft : glassChipBg,
                      borderColor: active ? theme.goldBorder : glassChipBorder,
                      paddingHorizontal: scSpace(14),
                      paddingVertical: scSpace(7),
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color: active ? theme.gold : theme.textSoft,
                        fontSize: scFont(13),
                      },
                    ]}
                  >
                    {f.label}
                  </Text>
                </SlideButton>
              );
            })}
          </ScrollView>
        </FadeSlideIn>

        {visiblePosts.length === 0 ? (
          <FadeSlideIn delay={90}>
            <GlassCard
              radius={20}
              isDark={isDark}
              surfaceColor={theme.surface}
              borderColor={theme.goldBorder}
              intensity={30}
              contentStyle={[
                styles.emptyInner,
                { padding: scSpace(24), gap: scSpace(6) },
              ]}
            >
              <Ionicons
                name="chatbubbles-outline"
                size={Math.round(scFont(26))}
                color={theme.gold}
              />
              <Text
                style={[
                  styles.emptyTitle,
                  { color: theme.gold, fontSize: scFont(15) },
                ]}
              >
                {t.community.emptyTitle}
              </Text>
              <Text
                style={[
                  styles.emptySub,
                  { color: theme.textMuted, fontSize: scFont(13) },
                ]}
              >
                {t.community.emptySub}
              </Text>
            </GlassCard>
          </FadeSlideIn>
        ) : (
          visiblePosts.map((post, idx) => {
            const meta = COMMUNITY_CATEGORY_META[post.category];
            const isMine = post.authorId === currentAccount?.id;
            const authorAcc = accounts.find((a) => a.id === post.authorId);
            const supported = currentAccount
              ? post.supportedByUserIds.includes(currentAccount.id)
              : false;
            const showComments = openCommentsPostId === post.id;
            const postRecord = post as typeof post & {
              countryCode?: string;
              countryFlag?: string;
            };
            const postCountry = postRecord.countryCode
              ? getCountryItem(postRecord.countryCode)
              : null;

            return (
              <FadeSlideIn key={post.id} delay={90 + Math.min(idx, 8) * 40}>
                <GlassCard
                  radius={20}
                  isDark={isDark}
                  surfaceColor={theme.surface}
                  borderColor={
                    post.isPrivateForPastors
                      ? theme.goldBorder
                      : withAlpha(theme.gold, 0.24)
                  }
                  intensity={32}
                  contentStyle={{ padding: scSpace(15), gap: scSpace(10) }}
                >
                  <View style={styles.rowBetween}>
                    <View
                      style={[
                        styles.catBadge,
                        {
                          backgroundColor: meta.bg,
                          borderColor: meta.border,
                          paddingHorizontal: scSpace(10),
                          paddingVertical: scSpace(4),
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.catText,
                          { color: meta.color, fontSize: scFont(11) },
                        ]}
                      >
                        {t.categories[post.category]}
                      </Text>
                    </View>

                    <View style={styles.badgeGroup}>
                      {postCountry ? (
                        <View
                          style={[
                            styles.countryBadge,
                            {
                              backgroundColor: theme.goldSoft,
                              borderColor: theme.goldBorder,
                            },
                          ]}
                        >
                          <Text style={{ fontSize: scFont(12) }}>
                            {postRecord.countryFlag ?? postCountry.flag}
                          </Text>
                          <Text
                            style={{
                              color: theme.gold,
                              fontSize: scFont(10.5),
                              fontWeight: "800",
                            }}
                          >
                            {postCountry.code}
                          </Text>
                        </View>
                      ) : null}

                      {post.isPrivateForPastors ? (
                        <View
                          style={[
                            styles.privateBadge,
                            {
                              backgroundColor: theme.goldSoft,
                              borderColor: theme.goldBorder,
                            },
                          ]}
                        >
                          <Ionicons
                            name="lock-closed-outline"
                            size={Math.round(scFont(12))}
                            color={theme.gold}
                          />
                          <Text
                            style={[
                              styles.privateText,
                              { color: theme.gold, fontSize: scFont(11) },
                            ]}
                          >
                            {t.community.onlyPastors}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  </View>

                  <View style={[styles.authorRow, { gap: scSpace(10) }]}>
                    <BrandAvatar
                      name={post.isAnonymous ? "A" : post.authorName}
                      uri={post.isAnonymous ? null : authorAcc?.avatarUri}
                      size={Math.round(scSpace(36))}
                      accentColor={
                        post.isAnonymous
                          ? theme.surfaceAlt
                          : (authorAcc?.accentColor ?? theme.secondary)
                      }
                      ringColor={theme.gold}
                    />
                    <View style={styles.flexOne}>
                      <Text
                        style={[
                          styles.authorText,
                          { color: theme.text, fontSize: scFont(13.5) },
                        ]}
                      >
                        {post.isAnonymous
                          ? t.community.anonymous
                          : post.authorName}
                      </Text>
                      <Text
                        style={[
                          styles.metaDate,
                          { color: theme.textMuted, fontSize: scFont(11.5) },
                        ]}
                      >
                        {post.isAnonymous
                          ? formatDateEs(post.createdAt, language)
                          : `@${post.authorUsername} · ${formatDateEs(post.createdAt, language)}`}
                      </Text>
                    </View>
                  </View>

                  <Text
                    style={[
                      styles.postText,
                      {
                        color: theme.textSoft,
                        fontSize: scFont(14),
                        lineHeight: Math.round(scFont(20)),
                      },
                    ]}
                  >
                    {post.text}
                  </Text>

                  <View
                    style={[
                      styles.actionsBar,
                      {
                        borderTopColor: withAlpha(theme.gold, 0.22),
                        gap: scSpace(10),
                        paddingTop: scSpace(10),
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.actionPill,
                        {
                          backgroundColor: supported
                            ? "rgba(248, 113, 113, 0.18)"
                            : glassControlBg,
                          borderColor: supported
                            ? "rgba(248, 113, 113, 0.55)"
                            : theme.goldBorder,
                          paddingVertical: scSpace(3),
                          paddingHorizontal: scSpace(9),
                        },
                      ]}
                    >
                      <ReactionBurst
                        active={supported}
                        onPress={() => {
                          const res = togglePostSupport(post.id);
                          if (res.requiresAuth) askSignIn();
                        }}
                        activeIcon="heart"
                        inactiveIcon="heart-outline"
                        activeColor="#F87171"
                        inactiveColor={theme.gold}
                        size={Math.round(scFont(16))}
                        label={`${t.community.amen} (${post.supportCount})`}
                        labelColor={supported ? "#F87171" : theme.gold}
                      />
                    </View>

                    <SlideButton
                      sheenColor="rgba(212,175,55,0.22)"
                      style={[
                        styles.actionItem,
                        {
                          backgroundColor: showComments
                            ? theme.goldSoft
                            : glassControlBg,
                          borderColor: showComments
                            ? theme.goldBorder
                            : withAlpha(theme.gold, 0.3),
                          paddingHorizontal: scSpace(10),
                          paddingVertical: scSpace(6),
                        },
                      ]}
                      onPress={() =>
                        setOpenCommentsPostId(showComments ? null : post.id)
                      }
                    >
                      <Ionicons
                        name={
                          showComments ? "chatbubble" : "chatbubble-outline"
                        }
                        size={Math.round(scFont(15))}
                        color={theme.gold}
                      />
                      <Text
                        style={[
                          styles.actionLabel,
                          {
                            color: theme.gold,
                            fontSize: scFont(12.5),
                          },
                        ]}
                      >
                        {post.comments.length}
                      </Text>
                    </SlideButton>

                    <View style={styles.rightActions}>
                      {isMine || canDeleteMessages ? (
                        <Pressable
                          hitSlop={8}
                          onPress={() =>
                            setNotice({
                              title: t.community.deleteTitle,
                              message: t.community.deleteMsg,
                              secondaryLabel: t.common.cancel,
                              primaryLabel: t.community.deleteBtn,
                              destructive: true,
                              onPrimary: () => {
                                if (canDeleteMessages && !isMine) {
                                  const res = deletePostAsModerator(post.id);
                                  if (!res.ok) {
                                    setNotice({
                                      title: t.community.deleteTitle,
                                      message:
                                        res.error ?? t.common.openErrorMsg,
                                      primaryLabel: "Entendido",
                                    });
                                  }
                                } else {
                                  deleteOwnPost(post.id);
                                }
                              },
                            })
                          }
                        >
                          <Ionicons
                            name="trash-outline"
                            size={Math.round(scFont(16))}
                            color={theme.gold}
                          />
                        </Pressable>
                      ) : (
                        <Pressable
                          hitSlop={8}
                          onPress={() => handleReport(post.id)}
                        >
                          <Ionicons
                            name="flag-outline"
                            size={Math.round(scFont(16))}
                            color={theme.gold}
                          />
                        </Pressable>
                      )}
                    </View>
                  </View>

                  {showComments ? (
                    <View
                      style={[
                        styles.commentsBox,
                        {
                          borderTopColor: withAlpha(theme.gold, 0.22),
                          paddingTop: scSpace(10),
                          gap: scSpace(8),
                        },
                      ]}
                    >
                      {post.comments.map((c) => (
                        <View
                          key={c.id}
                          style={[
                            styles.commentRow,
                            {
                              backgroundColor: glassControlBg,
                              borderColor: withAlpha(theme.gold, 0.24),
                              padding: scSpace(10),
                              gap: scSpace(2),
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.commentAuthor,
                              { color: theme.gold, fontSize: scFont(11) },
                            ]}
                          >
                            {c.authorLabel}
                          </Text>
                          <Text
                            style={[
                              styles.commentBody,
                              {
                                color: theme.textSoft,
                                fontSize: scFont(13),
                                lineHeight: Math.round(scFont(18)),
                              },
                            ]}
                          >
                            {c.text}
                          </Text>
                        </View>
                      ))}

                      <View
                        style={[styles.commentComposer, { gap: scSpace(8) }]}
                      >
                        <TextInput
                          value={commentText}
                          onChangeText={setCommentText}
                          maxLength={260}
                          placeholder={t.community.commentPlaceholder}
                          placeholderTextColor={theme.textMuted}
                          style={[
                            styles.commentInput,
                            {
                              backgroundColor: glassControlBg,
                              borderColor: withAlpha(theme.gold, 0.3),
                              color: theme.text,
                              paddingHorizontal: scSpace(12),
                              paddingVertical: scSpace(8),
                              fontSize: scFont(13),
                            },
                          ]}
                        />
                        <SlideButton
                          style={[
                            styles.sendIconBtn,
                            {
                              backgroundColor: theme.gold,
                              width: scSpace(36),
                              height: scSpace(36),
                            },
                          ]}
                          onPress={() => handleCommentSubmit(post.id)}
                        >
                          <Ionicons
                            name="send"
                            size={Math.round(scFont(16))}
                            color={isDark ? "#0C0C0D" : "#FFFFFF"}
                          />
                        </SlideButton>
                      </View>
                    </View>
                  ) : null}
                </GlassCard>
              </FadeSlideIn>
            );
          })
        )}
      </ScrollView>

      {/* Modal flotante de vidrio: nueva publicación (sin doble desplazamiento en Android) */}
      <Modal
        visible={composerOpen}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setComposerOpen(false)}
      >
        <View style={styles.backdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => {
              Keyboard.dismiss();
              setComposerOpen(false);
            }}
          />
          <Animated.View
            style={[
              styles.sheetShadow,
              {
                marginBottom: Math.max(insets.bottom, 14),
                transform:
                  Platform.OS === "ios"
                    ? [{ translateY: keyboardOffset }]
                    : [],
                ...(Platform.OS === "ios"
                  ? {
                      shadowColor: "#000000",
                      shadowOpacity: isDark ? 0.34 : 0.14,
                      shadowRadius: 18,
                      shadowOffset: { width: 0, height: 10 },
                    }
                  : {}),
              },
            ]}
          >
            <View
              style={[
                styles.sheetGlassClip,
                { borderColor: theme.goldBorder },
              ]}
            >
              <BlurView
                intensity={52}
                tint={isDark ? "dark" : "light"}
                style={StyleSheet.absoluteFill}
              />
              <View
                style={[
                  StyleSheet.absoluteFill,
                  {
                    backgroundColor: withAlpha(
                      theme.surface,
                      isDark ? 0.96 : 0.98,
                    ),
                  },
                ]}
              />
              <LinearGradient
                pointerEvents="none"
                colors={
                  isDark
                    ? [
                        "rgba(229,193,88,0.14)",
                        "rgba(255,255,255,0.025)",
                        "rgba(255,255,255,0)",
                      ]
                    : [
                        "rgba(176,132,24,0.14)",
                        "rgba(255,255,255,0.14)",
                        "rgba(255,255,255,0)",
                      ]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 0.7, y: 0.9 }}
                style={StyleSheet.absoluteFill}
              />

              <View
                style={[
                  styles.sheetInner,
                  { padding: scSpace(18), gap: scSpace(12) },
                ]}
              >
                <View style={styles.rowBetween}>
                  <Text
                    style={[
                      styles.sheetTitle,
                      { color: theme.gold, fontSize: scFont(18) },
                    ]}
                  >
                    {t.community.modalTitle}
                  </Text>
                  <Pressable hitSlop={8} onPress={() => setComposerOpen(false)}>
                    <Ionicons
                      name="close-circle"
                      size={Math.round(scFont(24))}
                      color={theme.gold}
                    />
                  </Pressable>
                </View>

                <ScrollView
                  showsVerticalScrollIndicator
                  keyboardShouldPersistTaps="handled"
                  style={styles.sheetScroll}
                  contentContainerStyle={{ gap: scSpace(12), paddingBottom: 6 }}
                >
                  <View style={[styles.catSelector, { gap: scSpace(8) }]}>
                    {CATEGORIES.map((cat) => {
                      const meta = COMMUNITY_CATEGORY_META[cat];
                      const selected = category === cat;
                      return (
                        <SlideButton
                          key={cat}
                          onPress={() => setCategory(cat)}
                          sheenColor="rgba(212,175,55,0.25)"
                          style={[
                            styles.catOption,
                            {
                              backgroundColor: selected
                                ? meta.bg
                                : glassControlBg,
                              borderColor: selected
                                ? meta.border
                                : withAlpha(theme.gold, 0.25),
                              paddingVertical: scSpace(9),
                              paddingHorizontal: scSpace(6),
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.catOptionText,
                              {
                                color: selected ? meta.color : theme.textSoft,
                                fontSize: scFont(12),
                              },
                            ]}
                          >
                            {t.categoriesShort[cat]}
                          </Text>
                        </SlideButton>
                      );
                    })}
                  </View>

                  <Pressable
                    onPress={() => setCountryModalOpen(true)}
                    style={[
                      styles.countryPickerBar,
                      {
                        backgroundColor: glassControlBg,
                        borderColor: theme.goldBorder,
                      },
                    ]}
                  >
                    <Text style={{ fontSize: scFont(20) }}>
                      {activeCountry.flag}
                    </Text>
                    <View style={styles.flexOne}>
                      <Text
                        style={{
                          color: theme.text,
                          fontSize: scFont(13.5),
                          fontWeight: "700",
                        }}
                      >
                        {activeCountry.names[language]} ({activeCountry.code})
                      </Text>
                      <Text
                        style={{ color: theme.textMuted, fontSize: scFont(11) }}
                      >
                        {countrySource === "ip"
                          ? "Detectado por IP · Toca para cambiar"
                          : countrySource === "manual"
                            ? "Elegido manualmente · Toca para cambiar"
                            : "Región del dispositivo · Toca para cambiar"}
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={theme.gold}
                    />
                  </Pressable>

                  {!isAnonymous ? (
                    <TextInput
                      value={authorName}
                      onChangeText={setAuthorName}
                      maxLength={40}
                      placeholder="Tu nombre (opcional, ej. Agustín, Familia Pérez...)"
                      placeholderTextColor={theme.textMuted}
                      style={[
                        styles.nameInput,
                        {
                          backgroundColor: glassControlBg,
                          borderColor: withAlpha(theme.gold, 0.35),
                          color: theme.text,
                          paddingHorizontal: scSpace(12),
                          paddingVertical: scSpace(10),
                          fontSize: scFont(14),
                        },
                      ]}
                    />
                  ) : null}

                  <TextInput
                    value={draftText}
                    onChangeText={setDraftText}
                    maxLength={500}
                    multiline
                    textAlignVertical="top"
                    placeholder={t.community.messagePlaceholder}
                    placeholderTextColor={theme.textMuted}
                    style={[
                      styles.textArea,
                      {
                        backgroundColor: glassControlBg,
                        borderColor: withAlpha(theme.gold, 0.35),
                        color: theme.text,
                        minHeight: scSpace(100),
                        padding: scSpace(12),
                        fontSize: scFont(14),
                      },
                    ]}
                  />

                  <View style={styles.switchRow}>
                    <Text
                      style={[
                        styles.switchLabel,
                        styles.flexOne,
                        { color: theme.text, fontSize: scFont(14) },
                      ]}
                    >
                      {t.community.postAnonymous}
                    </Text>
                    <SlidingSwitch
                      value={isAnonymous}
                      onValueChange={setIsAnonymous}
                      activeColor={theme.gold}
                      inactiveColor={glassControlBg}
                      borderColor={glassControlBorder}
                      activeBorderColor={theme.gold}
                      thumbColor="#FFFFFF"
                      scale={switchScale}
                    />
                  </View>

                  <View style={styles.switchRow}>
                    <View style={styles.flexOne}>
                      <Text
                        style={[
                          styles.switchLabel,
                          { color: theme.text, fontSize: scFont(14) },
                        ]}
                      >
                        {t.community.postPrivate}
                      </Text>
                      <Text
                        style={[
                          styles.metaDate,
                          { color: theme.textMuted, fontSize: scFont(11.5) },
                        ]}
                      >
                        {t.community.postPrivateHint}
                      </Text>
                    </View>
                    <SlidingSwitch
                      value={isPrivateForPastors}
                      onValueChange={setIsPrivateForPastors}
                      activeColor={theme.gold}
                      inactiveColor={glassControlBg}
                      borderColor={glassControlBorder}
                      activeBorderColor={theme.gold}
                      thumbColor="#FFFFFF"
                      scale={switchScale}
                    />
                  </View>

                  <SlideButton
                    style={[
                      styles.publishBtn,
                      {
                        backgroundColor: theme.gold,
                        paddingVertical: scSpace(13),
                      },
                    ]}
                    onPress={handlePublish}
                  >
                    <Text
                      style={[
                        styles.publishBtnText,
                        {
                          color: isDark ? "#0C0C0D" : "#FFFFFF",
                          fontSize: scFont(15),
                        },
                      ]}
                    >
                      {t.community.publish}
                    </Text>
                  </SlideButton>
                </ScrollView>
              </View>
            </View>
          </Animated.View>
        </View>
      </Modal>

      {/* Pop-up de aviso con estilo MERS */}
      <Modal
        visible={notice !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setNotice(null)}
      >
        <View style={styles.noticeBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setNotice(null)}
          />
          <View
            style={[
              styles.noticeCard,
              {
                backgroundColor: theme.surface,
                borderColor: notice?.destructive
                  ? withAlpha(theme.live, 0.55)
                  : theme.goldBorder,
              },
            ]}
          >
            <Text
              style={[
                styles.noticeTitle,
                {
                  color: notice?.destructive ? theme.live : theme.gold,
                  fontSize: scFont(17),
                },
              ]}
            >
              {notice?.title}
            </Text>
            <Text
              style={[
                styles.noticeBody,
                { color: theme.textSoft, fontSize: scFont(14) },
              ]}
            >
              {notice?.message}
            </Text>
            <View style={styles.noticeActions}>
              {notice?.secondaryLabel ? (
                <Pressable
                  style={[
                    styles.noticeSecondaryBtn,
                    {
                      backgroundColor: glassControlBg,
                      borderColor: glassControlBorder,
                    },
                  ]}
                  onPress={() => setNotice(null)}
                >
                  <Text style={{ color: theme.textSoft, fontWeight: "700" }}>
                    {notice.secondaryLabel}
                  </Text>
                </Pressable>
              ) : null}
              <Pressable
                style={[
                  styles.noticePrimaryBtn,
                  {
                    backgroundColor: notice?.destructive
                      ? theme.live
                      : theme.gold,
                  },
                ]}
                onPress={() => {
                  const action = notice?.onPrimary;
                  setNotice(null);
                  action?.();
                }}
              >
                <Text
                  style={{
                    color: notice?.destructive
                      ? "#FFFFFF"
                      : isDark
                        ? "#0C0C0D"
                        : "#FFFFFF",
                    fontWeight: "800",
                  }}
                >
                  {notice?.primaryLabel}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <CountryPickerModal
        visible={countryModalOpen}
        selectedCode={activeCountry.code}
        detectingIp={detectingIp}
        onDetectIp={() => triggerIpDetect(true)}
        onSelect={(country: CountryItem) => {
          setCountryCode(country.code);
          setCountrySource("manual");
        }}
        onClose={() => setCountryModalOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: {},
  flexOne: { flex: 1 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  title: { fontWeight: "800" },
  subtitle: { marginTop: 2 },
  newBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 12,
  },
  newBtnText: { fontWeight: "800" },
  chipsRow: { paddingBottom: 2 },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: { fontWeight: "700" },
  emptyInner: {
    alignItems: "center",
  },
  emptyTitle: { fontWeight: "700" },
  emptySub: { textAlign: "center" },
  catBadge: {
    borderRadius: 8,
    borderWidth: 1,
  },
  catText: { fontWeight: "800" },
  badgeGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  countryBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  privateBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  privateText: { fontWeight: "700" },
  authorRow: { flexDirection: "row", alignItems: "center" },
  authorText: { fontWeight: "700" },
  metaDate: {},
  postText: {},
  actionsBar: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  actionPill: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 1,
  },
  actionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  actionLabel: { fontWeight: "700" },
  rightActions: { marginLeft: "auto" },
  commentsBox: { borderTopWidth: StyleSheet.hairlineWidth },
  commentRow: {
    borderRadius: 12,
    borderWidth: 1,
  },
  commentAuthor: { fontWeight: "800" },
  commentBody: {},
  commentComposer: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
  },
  sendIconBtn: {
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.58)",
    justifyContent: "flex-end",
  },
  sheetShadow: {
    marginHorizontal: 14,
    maxHeight: "82%",
    borderRadius: 28,
  },
  sheetGlassClip: {
    borderRadius: 28,
    borderWidth: 1,
    overflow: "hidden",
  },
  sheetInner: {
    flexShrink: 1,
  },
  sheetScroll: {
    flexGrow: 0,
  },
  sheetTitle: { fontWeight: "800", flexShrink: 1 },
  catSelector: { flexDirection: "row", flexWrap: "wrap" },
  catOption: {
    flex: 1,
    minWidth: 90,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 1,
  },
  catOptionText: { fontWeight: "800", textAlign: "center" },
  countryPickerBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  nameInput: {
    borderRadius: 12,
    borderWidth: 1,
  },
  textArea: {
    borderRadius: 12,
    borderWidth: 1,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  switchLabel: { fontWeight: "700" },
  publishBtn: { borderRadius: 12, alignItems: "center" },
  publishBtnText: { fontWeight: "800" },
  noticeBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.68)",
    justifyContent: "center",
    padding: 20,
  },
  noticeCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  noticeTitle: { fontWeight: "800" },
  noticeBody: { lineHeight: 21 },
  noticeActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 4,
  },
  noticeSecondaryBtn: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  noticePrimaryBtn: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
});