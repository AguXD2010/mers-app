import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useMers } from "../context/MersContext";
import type { BroadcastPost } from "../data/mersData";
import type { LanguageCode } from "../i18n/translations";
import {
  pickBroadcastImage,
  uploadBroadcastImage,
} from "../services/communityMediaService";
import { GlassCard, ScalePressable, isDarkColor, withAlpha } from "./MersMotion";

export type StaffRole = "moderator" | "pastor" | "admin";

export type BroadcastTopicId =
  | "anuncio"
  | "cambio_horario"
  | "transmision"
  | "evento"
  | "urgente";

interface BroadcastTopicMeta {
  id: BroadcastTopicId;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  tag: BroadcastPost["tag"];
  labels: Record<LanguageCode, string>;
}

export const BROADCAST_TOPICS: BroadcastTopicMeta[] = [
  {
    id: "anuncio",
    icon: "megaphone-outline",
    tag: "Anuncio",
    labels: {
      es: "Anuncio",
      en: "Announcement",
      pt: "Anúncio",
      fr: "Annonce",
    },
  },
  {
    id: "cambio_horario",
    icon: "time-outline",
    tag: "Culto",
    labels: {
      es: "Cambio de horario",
      en: "Schedule change",
      pt: "Mudança de horário",
      fr: "Changement d'horaire",
    },
  },
  {
    id: "transmision",
    icon: "radio-outline",
    tag: "Transmisión",
    labels: {
      es: "Transmisión",
      en: "Livestream",
      pt: "Transmissão",
      fr: "Diffusion",
    },
  },
  {
    id: "evento",
    icon: "calendar-outline",
    tag: "Culto",
    labels: {
      es: "Evento",
      en: "Event",
      pt: "Evento",
      fr: "Événement",
    },
  },
  {
    id: "urgente",
    icon: "alert-circle-outline",
    tag: "Anuncio",
    labels: {
      es: "Urgente",
      en: "Urgent",
      pt: "Urgente",
      fr: "Urgent",
    },
  },
];

const COPY: Record<
  LanguageCode,
  {
    sectionTitle: string;
    topicLabel: string;
    audienceLabel: string;
    audienceAll: string;
    audiencePastors: string;
    titlePlaceholder: string;
    bodyPlaceholder: string;
    addPhotoBtn: string;
    removePhotoBtn: string;
    publishBtn: string;
    sentFeedback: string;
  }
> = {
  es: {
    sectionTitle: "Canal de difusión",
    topicLabel: "Motivo del aviso",
    audienceLabel: "¿Quién puede leerlo?",
    audienceAll: "Todas las personas",
    audiencePastors: "Solo pastores",
    titlePlaceholder: "Título breve del aviso",
    bodyPlaceholder: "Escribe el mensaje para la comunidad...",
    addPhotoBtn: "Agregar foto",
    removePhotoBtn: "Quitar foto",
    publishBtn: "Publicar en difusión",
    sentFeedback: "Aviso enviado",
  },
  en: {
    sectionTitle: "Broadcast channel",
    topicLabel: "Notice topic",
    audienceLabel: "Who can read it?",
    audienceAll: "Everyone",
    audiencePastors: "Pastors only",
    titlePlaceholder: "Short notice title",
    bodyPlaceholder: "Write the message for the community...",
    addPhotoBtn: "Add photo",
    removePhotoBtn: "Remove photo",
    publishBtn: "Publish broadcast",
    sentFeedback: "Notice sent",
  },
  pt: {
    sectionTitle: "Canal de transmissão",
    topicLabel: "Motivo do aviso",
    audienceLabel: "Quem pode ler?",
    audienceAll: "Todas as pessoas",
    audiencePastors: "Apenas pastores",
    titlePlaceholder: "Título curto do aviso",
    bodyPlaceholder: "Escreva a mensagem para a comunidade...",
    addPhotoBtn: "Adicionar foto",
    removePhotoBtn: "Remover foto",
    publishBtn: "Publicar aviso",
    sentFeedback: "Aviso enviado",
  },
  fr: {
    sectionTitle: "Canal de diffusion",
    topicLabel: "Sujet de l'avis",
    audienceLabel: "Qui peut le lire ?",
    audienceAll: "Tout le monde",
    audiencePastors: "Pasteurs uniquement",
    titlePlaceholder: "Titre court de l'avis",
    bodyPlaceholder: "Écrivez le message pour la communauté...",
    addPhotoBtn: "Ajouter une photo",
    removePhotoBtn: "Retirer la photo",
    publishBtn: "Publier l'annonce",
    sentFeedback: "Avis envoyé",
  },
};

function normalizeStaffRole(role: unknown): StaffRole | null {
  if (typeof role !== "string") return null;
  const r = role.trim().toLowerCase();
  if (r === "admin" || r === "administrator" || r === "administrador") {
    return "admin";
  }
  if (r === "pastor" || r === "pastora") return "pastor";
  if (r === "moderator" || r === "moderador" || r === "mod") {
    return "moderator";
  }
  return null;
}

export interface BroadcastSubmitPayload {
  topic: BroadcastTopicId;
  tag: BroadcastPost["tag"];
  title: string;
  body: string;
  imageUrl?: string;
  authorRole: StaffRole;
  isPastorsOnly: boolean;
}

interface BroadcastComposerCardProps {
  onPublish: (payload: BroadcastSubmitPayload) => Promise<boolean> | boolean;
}

export function BroadcastComposerCard({ onPublish }: BroadcastComposerCardProps) {
  const {
    theme,
    language,
    scFont,
    scSpace,
    currentAccount,
    isModerator,
    isPastor,
  } = useMers();
  const isDark = isDarkColor(theme.bg);
  const c = COPY[language];

  const normalizedRole = normalizeStaffRole(currentAccount?.role);
  const hasAccess =
    normalizedRole !== null || Boolean(isModerator) || Boolean(isPastor);
  const authorRole: StaffRole =
    normalizedRole ?? (isPastor ? "pastor" : "moderator");

  const [topic, setTopic] = useState<BroadcastTopicId>("anuncio");
  const [isPastorsOnly, setIsPastorsOnly] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  if (!hasAccess) return null;

  const glassControlBg = withAlpha(theme.surfaceAlt, isDark ? 0.54 : 0.72);
  const glassControlBorder = withAlpha(isDark ? "#FFFFFF" : "#18181B", 0.14);

  const handlePickPhoto = async () => {
    if (submitting) return;
    const uri = await pickBroadcastImage();
    if (uri) setPhotoUri(uri);
  };

  const handleSubmit = async () => {
    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    if (!cleanBody || submitting) return;

    const selectedMeta =
      BROADCAST_TOPICS.find((item) => item.id === topic) ?? BROADCAST_TOPICS[0];

    setSubmitting(true);
    try {
      let imageUrl: string | undefined;
      if (photoUri) {
        const uploadedUrl = await uploadBroadcastImage(photoUri);
        imageUrl = uploadedUrl ?? photoUri;
      }

      const ok = await onPublish({
        topic,
        tag: selectedMeta.tag,
        title: cleanTitle || selectedMeta.labels[language] || "Aviso",
        body: cleanBody,
        imageUrl,
        authorRole,
        isPastorsOnly,
      });
      if (ok) {
        setTitle("");
        setBody("");
        setPhotoUri(null);
        setIsPastorsOnly(false);
        setSent(true);
        setTimeout(() => setSent(false), 1800);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <GlassCard
      radius={20}
      isDark={isDark}
      surfaceColor={theme.surface}
      borderColor={withAlpha(theme.primary, 0.42)}
      intensity={34}
      contentStyle={{ padding: scSpace(15), gap: scSpace(11) }}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.iconWrap,
            {
              backgroundColor: withAlpha(theme.primary, 0.15),
              borderColor: withAlpha(theme.primary, 0.35),
            },
          ]}
        >
          <Ionicons name="megaphone-outline" size={16} color={theme.gold} />
        </View>
        <View style={styles.flexOne}>
          <Text
            style={[
              styles.title,
              { color: theme.text, fontSize: scFont(15) },
            ]}
          >
            {c.sectionTitle}
          </Text>
        </View>
      </View>

      <View style={{ gap: scSpace(6) }}>
        <Text
          style={[
            styles.label,
            { color: theme.textSoft, fontSize: scFont(12) },
          ]}
        >
          {c.topicLabel}
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {BROADCAST_TOPICS.map((item) => {
            const active = topic === item.id;
            return (
              <ScalePressable
                key={item.id}
                onPress={() => setTopic(item.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.primary : glassControlBg,
                    borderColor: active ? theme.primary : glassControlBorder,
                  },
                ]}
              >
                <Ionicons
                  name={item.icon}
                  size={13}
                  color={active ? theme.primaryText : theme.textSoft}
                />
                <Text
                  style={[
                    styles.chipText,
                    {
                      color: active ? theme.primaryText : theme.textSoft,
                      fontSize: scFont(12),
                    },
                  ]}
                >
                  {item.labels[language]}
                </Text>
              </ScalePressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={{ gap: scSpace(6) }}>
        <Text
          style={[
            styles.label,
            { color: theme.textSoft, fontSize: scFont(12) },
          ]}
        >
          {c.audienceLabel}
        </Text>
        <View style={styles.audienceRow}>
          <ScalePressable
            onPress={() => setIsPastorsOnly(false)}
            style={[
              styles.audienceChip,
              {
                backgroundColor: !isPastorsOnly ? theme.primary : glassControlBg,
                borderColor: !isPastorsOnly ? theme.primary : glassControlBorder,
              },
            ]}
          >
            <Ionicons
              name="people-outline"
              size={14}
              color={!isPastorsOnly ? theme.primaryText : theme.textSoft}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.chipText,
                {
                  color: !isPastorsOnly ? theme.primaryText : theme.textSoft,
                  fontSize: scFont(12),
                },
              ]}
            >
              {c.audienceAll}
            </Text>
          </ScalePressable>

          <ScalePressable
            onPress={() => setIsPastorsOnly(true)}
            style={[
              styles.audienceChip,
              {
                backgroundColor: isPastorsOnly ? theme.primary : glassControlBg,
                borderColor: isPastorsOnly ? theme.primary : glassControlBorder,
              },
            ]}
          >
            <Ionicons
              name="lock-closed-outline"
              size={14}
              color={isPastorsOnly ? theme.primaryText : theme.textSoft}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.chipText,
                {
                  color: isPastorsOnly ? theme.primaryText : theme.textSoft,
                  fontSize: scFont(12),
                },
              ]}
            >
              {c.audiencePastors}
            </Text>
          </ScalePressable>
        </View>
      </View>

      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder={c.titlePlaceholder}
        placeholderTextColor={theme.textMuted}
        style={[
          styles.input,
          {
            color: theme.text,
            backgroundColor: glassControlBg,
            borderColor: glassControlBorder,
            fontSize: scFont(13.5),
          },
        ]}
      />

      <TextInput
        value={body}
        onChangeText={setBody}
        placeholder={c.bodyPlaceholder}
        placeholderTextColor={theme.textMuted}
        multiline
        numberOfLines={3}
        style={[
          styles.input,
          styles.textArea,
          {
            color: theme.text,
            backgroundColor: glassControlBg,
            borderColor: glassControlBorder,
            fontSize: scFont(13.5),
          },
        ]}
      />

      {photoUri ? (
        <View style={styles.photoPreviewWrap}>
          <Image source={{ uri: photoUri }} style={styles.photoPreview} />
        </View>
      ) : null}

      <View style={styles.photoActionsRow}>
        <ScalePressable
          onPress={handlePickPhoto}
          disabled={submitting}
          style={[
            styles.photoBtn,
            {
              backgroundColor: glassControlBg,
              borderColor: glassControlBorder,
              flex: 1,
            },
          ]}
        >
          <Ionicons name="image-outline" size={16} color={theme.gold} />
          <Text
            style={[
              styles.chipText,
              { color: theme.text, fontSize: scFont(12.5) },
            ]}
          >
            {c.addPhotoBtn}
          </Text>
        </ScalePressable>

        {photoUri ? (
          <ScalePressable
            onPress={() => setPhotoUri(null)}
            disabled={submitting}
            style={[
              styles.photoBtn,
              {
                backgroundColor: withAlpha("#EF4444", 0.14),
                borderColor: withAlpha("#EF4444", 0.35),
              },
            ]}
          >
            <Ionicons name="trash-outline" size={16} color="#EF4444" />
            <Text
              style={[
                styles.chipText,
                { color: "#EF4444", fontSize: scFont(12.5) },
              ]}
            >
              {c.removePhotoBtn}
            </Text>
          </ScalePressable>
        ) : null}
      </View>

      <ScalePressable
        onPress={handleSubmit}
        disabled={!body.trim() || submitting}
        style={[
          styles.submitBtn,
          {
            backgroundColor: sent ? theme.secondary : theme.primary,
            opacity: !body.trim() || submitting ? 0.55 : 1,
          },
        ]}
      >
        <Ionicons
          name={sent ? "checkmark-circle-outline" : "send-outline"}
          size={16}
          color={theme.primaryText}
        />
        <Text
          style={[
            styles.submitText,
            { color: theme.primaryText, fontSize: scFont(13.5) },
          ]}
        >
          {sent ? c.sentFeedback : c.publishBtn}
        </Text>
      </ScalePressable>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontWeight: "800" },
  label: { fontWeight: "700" },
  chipsRow: { gap: 8, paddingRight: 4 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  audienceRow: {
    flexDirection: "row",
    gap: 8,
  },
  audienceChip: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  chipText: { fontWeight: "700" },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  textArea: {
    minHeight: 82,
    textAlignVertical: "top",
  },
  photoPreviewWrap: {
    borderRadius: 12,
    overflow: "hidden",
    aspectRatio: 16 / 9,
  },
  photoPreview: {
    width: "100%",
    height: "100%",
  },
  photoActionsRow: {
    flexDirection: "row",
    gap: 8,
  },
  photoBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  submitText: { fontWeight: "800" },
});