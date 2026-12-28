import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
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
  const [draftText, setDraftText] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isPrivateForPastors, setIsPrivateForPastors] = useState(false);

  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(
    null,
  );
  const [commentText, setCommentText] = useState("");

  const switchScale = Math.min(1.16, Math.max(1, uiScale));
  const [countryCode, setCountryCode] = useState("CL");
  const [countrySource, setCountrySource] = useState<CountrySource>("locale");
  const [detectingIp, setDetectingIp] = useState(false);
  const [countryModalOpen, setCountryModalOpen] = useState(false);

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
    Alert.alert(t.common.accountRequiredTitle, t.community.signInToComment, [
      { text: t.common.cancel, style: "cancel" },
      { text: t.common.goToProfile, onPress: () => router.push("/perfil") },
    ]);
  };

  const handleOpenComposer = () => {
    if (!currentAccount) {
      askSignIn();
      return;
    }
    setComposerOpen(true);
  };

  const handlePublish = () => {
    const postPayload = {
      category,
      text: draftText,
      isAnonymous,
      isPrivateForPastors,
      countryCode: activeCountry.code,
      countryName: activeCountry.names[language],
      countryFlag: activeCountry.flag,
      countrySource,
    };

    const res = addCommunityPost(
      postPayload as Parameters<typeof addCommunityPost>[0],
    );
    if (!res.ok) {
      Alert.alert(
        t.community.couldNotPublish,
        res.error ?? t.common.openErrorMsg,
      );
      return;
    }
    setDraftText("");
    setIsAnonymous(false);
    setIsPrivateForPastors(false);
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
        Alert.alert(
          t.community.couldNotPublish,
          res.error ?? t.common.openErrorMsg,
        );
      }
      return false;
    }

    Alert.alert(
      "Aviso publicado",
      isSupabaseConfigured
        ? payload.isPastorsOnly
          ? "La difusión se guardó en Supabase y solo la podrán leer los pastores (y administradores)."
          : "La difusión se guardó en Supabase y aparecerá en Inicio para todos."
        : "Se guardó solo en este teléfono. Revisa el archivo .env y reinicia Expo con -c.",
    );
    return true;
  };

  const handleCommentSubmit = (postId: string) => {
    const res = addPostComment(postId, commentText);
    if (!res.ok) {
      if (res.requiresAuth) askSignIn();
      else
        Alert.alert(
          t.community.commentTitle,
          res.error ?? t.common.openErrorMsg,
        );
      return;
    }
    setCommentText("");
  };

  const handleReport = (postId: string) => {
    Alert.alert(t.community.reportTitle, t.community.reportMsg, [
      { text: t.common.cancel, style: "cancel" },
      {
        text: t.community.reportBtn,
        style: "destructive",
        onPress: () => {
          const res = reportPost(postId);
          if (res.requiresAuth) askSignIn();
          else
            Alert.alert(
              t.community.reportThanksTitle,
              t.community.reportThanksMsg,
            );
        },
      },
    ]);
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
                { color: theme.text, fontSize: scFont(24) },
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
                backgroundColor: theme.primary,
                paddingHorizontal: scSpace(14),
                paddingVertical: scSpace(9),
              },
            ]}
            onPress={handleOpenComposer}
          >
            <Ionicons
              name="add"
              size={Math.round(scFont(18))}
              color={theme.primaryText}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.newBtnText,
                { color: theme.primaryText, fontSize: scFont(13) },
              ]}
            >
              {t.community.write}
            </Text>
          </SlideButton>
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
                    active ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.18)"
                  }
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? theme.primary : glassChipBg,
                      borderColor: active ? theme.primary : glassChipBorder,
                      paddingHorizontal: scSpace(14),
                      paddingVertical: scSpace(7),
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color: active ? theme.primaryText : theme.textSoft,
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
              intensity={30}
              contentStyle={[
                styles.emptyInner,
                { padding: scSpace(24), gap: scSpace(6) },
              ]}
            >
              <Ionicons
                name="chatbubbles-outline"
                size={Math.round(scFont(26))}
                color={theme.textMuted}
              />
              <Text
                style={[
                  styles.emptyTitle,
                  { color: theme.text, fontSize: scFont(15) },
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
                      ? withAlpha(theme.primary, 0.55)
                      : undefined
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
                              backgroundColor: glassControlBg,
                              borderColor: glassControlBorder,
                            },
                          ]}
                        >
                          <Text style={{ fontSize: scFont(12) }}>
                            {postRecord.countryFlag ?? postCountry.flag}
                          </Text>
                          <Text
                            style={{
                              color: theme.textSoft,
                              fontSize: scFont(10.5),
                              fontWeight: "700",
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
                              backgroundColor: withAlpha(theme.primary, 0.14),
                              borderColor: withAlpha(theme.primary, 0.35),
                            },
                          ]}
                        >
                          <Ionicons
                            name="lock-closed-outline"
                            size={Math.round(scFont(12))}
                            color={theme.primary}
                          />
                          <Text
                            style={[
                              styles.privateText,
                              { color: theme.primary, fontSize: scFont(11) },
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
                      ringColor={
                        post.isAnonymous ? theme.border : theme.primary
                      }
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
                        borderTopColor: withAlpha(theme.border, 0.8),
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
                            : glassControlBorder,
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
                        inactiveColor={theme.textMuted}
                        size={Math.round(scFont(16))}
                        label={`${t.community.amen} (${post.supportCount})`}
                        labelColor={supported ? "#F87171" : theme.textSoft}
                      />
                    </View>

                    <SlideButton
                      sheenColor="rgba(255,255,255,0.16)"
                      style={[
                        styles.actionItem,
                        {
                          backgroundColor: showComments
                            ? theme.secondarySoft
                            : glassControlBg,
                          borderColor: showComments
                            ? withAlpha(theme.secondary, 0.5)
                            : glassControlBorder,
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
                        color={showComments ? theme.secondary : theme.textMuted}
                      />
                      <Text
                        style={[
                          styles.actionLabel,
                          {
                            color: showComments
                              ? theme.secondary
                              : theme.textSoft,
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
                            Alert.alert(
                              t.community.deleteTitle,
                              t.community.deleteMsg,
                              [
                                { text: t.common.cancel, style: "cancel" },
                                {
                                  text: t.community.deleteBtn,
                                  style: "destructive",
                                  onPress: () => {
                                    if (canDeleteMessages && !isMine) {
                                      const res = deletePostAsModerator(post.id);
                                      if (!res.ok) {
                                        Alert.alert(
                                          t.community.deleteTitle,
                                          res.error ?? t.common.openErrorMsg,
                                        );
                                      }
                                    } else {
                                      deleteOwnPost(post.id);
                                    }
                                  },
                                },
                              ],
                            )
                          }
                        >
                          <Ionicons
                            name="trash-outline"
                            size={Math.round(scFont(16))}
                            color={theme.textMuted}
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
                            color={theme.textMuted}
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
                          borderTopColor: withAlpha(theme.border, 0.8),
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
                              borderColor: glassControlBorder,
                              padding: scSpace(10),
                              gap: scSpace(2),
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.commentAuthor,
                              { color: theme.primary, fontSize: scFont(11) },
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
                              borderColor: glassControlBorder,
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
                              backgroundColor: theme.primary,
                              width: scSpace(36),
                              height: scSpace(36),
                            },
                          ]}
                          onPress={() => handleCommentSubmit(post.id)}
                        >
                          <Ionicons
                            name="send"
                            size={Math.round(scFont(16))}
                            color={theme.primaryText}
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

      {/* Modal flotante de vidrio: nueva publicación */}
      <Modal
        visible={composerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setComposerOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.backdrop}
        >
          <View
            style={[
              styles.sheetShadow,
              {
                marginBottom: Math.max(insets.bottom, 16),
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
                { borderColor: withAlpha(theme.borderStrong, 0.9) },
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
                      isDark ? 0.94 : 0.98,
                    ),
                  },
                ]}
              />
              <LinearGradient
                pointerEvents="none"
                colors={
                  isDark
                    ? [
                        "rgba(255,255,255,0.12)",
                        "rgba(255,255,255,0.025)",
                        "rgba(255,255,255,0)",
                      ]
                    : [
                        "rgba(255,255,255,0.52)",
                        "rgba(255,255,255,0.14)",
                        "rgba(255,255,255,0)",
                      ]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 0.7, y: 0.9 }}
                style={StyleSheet.absoluteFill}
              />
              <View
                pointerEvents="none"
                style={[
                  styles.glassHairline,
                  {
                    backgroundColor: isDark
                      ? "rgba(255,255,255,0.22)"
                      : "rgba(255,255,255,0.75)",
                  },
                ]}
              />

              <View
                style={[
                  styles.sheetInner,
                  { padding: scSpace(20), gap: scSpace(14) },
                ]}
              >
                <View style={styles.rowBetween}>
                  <Text
                    style={[
                      styles.sheetTitle,
                      { color: theme.text, fontSize: scFont(18) },
                    ]}
                  >
                    {t.community.modalTitle}
                  </Text>
                  <Pressable hitSlop={8} onPress={() => setComposerOpen(false)}>
                    <Ionicons
                      name="close"
                      size={Math.round(scFont(22))}
                      color={theme.textMuted}
                    />
                  </Pressable>
                </View>

                <ScrollView
                  style={styles.sheetScroll}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={{ gap: scSpace(14) }}
                >
                  <View style={[styles.catSelector, { gap: scSpace(8) }]}>
                    {CATEGORIES.map((cat) => {
                      const meta = COMMUNITY_CATEGORY_META[cat];
                      const selected = category === cat;
                      return (
                        <SlideButton
                          key={cat}
                          onPress={() => setCategory(cat)}
                          sheenColor="rgba(255,255,255,0.22)"
                          style={[
                            styles.catOption,
                            {
                              backgroundColor: selected
                                ? meta.bg
                                : glassControlBg,
                              borderColor: selected
                                ? meta.border
                                : glassControlBorder,
                              paddingVertical: scSpace(9),
                              paddingHorizontal: scSpace(6),
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.catOptionText,
                              {
                                color: selected ? meta.color : theme.textMuted,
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
                        borderColor: glassControlBorder,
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
                      color={theme.textMuted}
                    />
                  </Pressable>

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
                        borderColor: glassControlBorder,
                        color: theme.text,
                        minHeight: scSpace(110),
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
                      activeColor={theme.primary}
                      inactiveColor={glassControlBg}
                      borderColor={glassControlBorder}
                      activeBorderColor={theme.primary}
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
                      activeColor={theme.primary}
                      inactiveColor={glassControlBg}
                      borderColor={glassControlBorder}
                      activeBorderColor={theme.primary}
                      thumbColor="#FFFFFF"
                      scale={switchScale}
                    />
                  </View>

                  <SlideButton
                    style={[
                      styles.publishBtn,
                      {
                        backgroundColor: theme.primary,
                        paddingVertical: scSpace(13),
                      },
                    ]}
                    onPress={handlePublish}
                  >
                    <Text
                      style={[
                        styles.publishBtnText,
                        { color: theme.primaryText, fontSize: scFont(15) },
                      ]}
                    >
                      {t.community.publish}
                    </Text>
                  </SlideButton>
                </ScrollView>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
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
    backgroundColor: "rgba(0,0,0,0.52)",
    justifyContent: "flex-end",
  },
  sheetShadow: {
    marginHorizontal: 14,
    maxHeight: "88%",
    flexShrink: 1,
    borderRadius: 28,
  },
  sheetGlassClip: {
    borderRadius: 28,
    borderWidth: 1,
    overflow: "hidden",
    flexShrink: 1,
  },
  glassHairline: {
    position: "absolute",
    top: 0,
    left: 20,
    right: 20,
    height: StyleSheet.hairlineWidth,
  },
  sheetInner: {
    flexShrink: 1,
  },
  sheetScroll: {
    flexShrink: 1,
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
});