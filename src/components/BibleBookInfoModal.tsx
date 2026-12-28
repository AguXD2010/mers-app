import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useMers } from "../context/MersContext";
import { getBibleBookInfo } from "../data/mersData";
import type { LanguageCode } from "../i18n/translations";
import { getBookName } from "../services/bibleReaderService";
import {
  GlassSheet,
  ScalePressable,
  isDarkColor,
  withAlpha,
} from "./MersMotion";

interface BibleBookInfoModalProps {
  visible: boolean;
  bookId: string;
  onClose: () => void;
}

const LABELS: Record<
  LanguageCode,
  {
    summary: string;
    author: string;
    date: string;
    bibliography: string;
    bibliographyNote: string;
    missing: string;
    close: string;
  }
> = {
  es: {
    summary: "Resumen",
    author: "Autor",
    date: "Fecha aproximada",
    bibliography: "Bibliografía de referencia",
    bibliographyNote:
      "Las fechas y autorías reflejan posturas tradicionales junto con rangos históricos estudiados.",
    missing: "No se encontró una ficha informativa para este libro.",
    close: "Cerrar",
  },
  en: {
    summary: "Summary",
    author: "Author",
    date: "Approximate date",
    bibliography: "Reference bibliography",
    bibliographyNote:
      "Dates and authorship reflect traditional views alongside widely discussed historical ranges.",
    missing: "No background sheet was found for this book.",
    close: "Close",
  },
  pt: {
    summary: "Resumo",
    author: "Autor",
    date: "Data aproximada",
    bibliography: "Bibliografia de referência",
    bibliographyNote:
      "Datas e autorias refletem visões tradicionais junto a faixas históricas estudadas.",
    missing: "Nenhuma ficha informativa foi encontrada para este livro.",
    close: "Fechar",
  },
  fr: {
    summary: "Résumé",
    author: "Auteur",
    date: "Date approximative",
    bibliography: "Bibliographie de référence",
    bibliographyNote:
      "Les dates et auteurs reflètent les attributions traditionnelles ainsi que les repères historiques étudiés.",
    missing: "Aucune fiche informative trouvée pour ce livre.",
    close: "Fermer",
  },
};

export function BibleBookInfoModal({
  visible,
  bookId,
  onClose,
}: BibleBookInfoModalProps) {
  const { theme, language, scFont, scSpace } = useMers();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const isDark = isDarkColor(theme.bg);
  const t = LABELS[language];

  const bookName = useMemo(
    () => getBookName(bookId, language),
    [bookId, language],
  );
  const info = useMemo(
    () => getBibleBookInfo(bookId, language),
    [bookId, language],
  );

  const cardBg = withAlpha(theme.surfaceAlt, isDark ? 0.56 : 0.72);
  const cardBorder = withAlpha("#FFFFFF", isDark ? 0.14 : 0.44);
  const scrollMaxHeight = Math.max(240, Math.round(windowHeight * 0.58));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <GlassSheet
          isDark={isDark}
          surfaceColor={theme.surface}
          borderColor={theme.goldBorder}
          bottomOffset={Math.max(insets.bottom, 16)}
        >
          <View style={{ gap: scSpace(10), flexShrink: 1 }}>
            <View style={styles.headerRow}>
              <View style={styles.titleBlock}>
                <Text
                  style={[
                    styles.bookTitle,
                    { color: theme.gold, fontSize: scFont(19) },
                  ]}
                >
                  {bookName}
                </Text>
                {info ? (
                  <View
                    style={[
                      styles.categoryBadge,
                      {
                        backgroundColor: theme.goldSoft,
                        borderColor: theme.goldBorder,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: theme.gold,
                        fontSize: scFont(11),
                        fontWeight: "800",
                      }}
                    >
                      {info.categoryLabel}
                    </Text>
                  </View>
                ) : null}
              </View>

              <Pressable onPress={onClose} hitSlop={10}>
                <Ionicons name="close-circle" size={24} color={theme.gold} />
              </Pressable>
            </View>

            {!info ? (
              <Text
                style={{
                  color: theme.textMuted,
                  fontSize: scFont(14),
                  paddingVertical: scSpace(18),
                  textAlign: "center",
                }}
              >
                {t.missing}
              </Text>
            ) : (
              <ScrollView
                showsVerticalScrollIndicator
                nestedScrollEnabled
                bounces
                style={{ maxHeight: scrollMaxHeight, flexGrow: 0 }}
                contentContainerStyle={{
                  gap: scSpace(10),
                  paddingBottom: scSpace(18),
                  paddingRight: 4,
                }}
              >
                <View
                  style={[
                    styles.sectionCard,
                    { backgroundColor: cardBg, borderColor: cardBorder },
                  ]}
                >
                  <View style={styles.sectionHeader}>
                    <Ionicons
                      name="book-outline"
                      size={15}
                      color={theme.gold}
                    />
                    <Text
                      style={[
                        styles.sectionLabel,
                        { color: theme.gold, fontSize: scFont(12) },
                      ]}
                    >
                      {t.summary}
                    </Text>
                  </View>
                  <Text
                    style={{
                      color: theme.text,
                      fontSize: scFont(14),
                      lineHeight: Math.round(scFont(21)),
                    }}
                  >
                    {info.summary}
                  </Text>
                </View>

                <View style={styles.metaGrid}>
                  <View
                    style={[
                      styles.metaCard,
                      { backgroundColor: cardBg, borderColor: cardBorder },
                    ]}
                  >
                    <View style={styles.sectionHeader}>
                      <Ionicons
                        name="person-outline"
                        size={14}
                        color={theme.gold}
                      />
                      <Text
                        style={[
                          styles.sectionLabel,
                          { color: theme.gold, fontSize: scFont(11.5) },
                        ]}
                      >
                        {t.author}
                      </Text>
                    </View>
                    <Text
                      style={{
                        color: theme.text,
                        fontSize: scFont(13),
                        lineHeight: Math.round(scFont(18)),
                      }}
                    >
                      {info.author}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.metaCard,
                      { backgroundColor: cardBg, borderColor: cardBorder },
                    ]}
                  >
                    <View style={styles.sectionHeader}>
                      <Ionicons
                        name="time-outline"
                        size={14}
                        color={theme.gold}
                      />
                      <Text
                        style={[
                          styles.sectionLabel,
                          { color: theme.gold, fontSize: scFont(11.5) },
                        ]}
                      >
                        {t.date}
                      </Text>
                    </View>
                    <Text
                      style={{
                        color: theme.text,
                        fontSize: scFont(13),
                        lineHeight: Math.round(scFont(18)),
                      }}
                    >
                      {info.date}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.sectionCard,
                    { backgroundColor: cardBg, borderColor: cardBorder },
                  ]}
                >
                  <View style={styles.sectionHeader}>
                    <Ionicons
                      name="library-outline"
                      size={15}
                      color={theme.gold}
                    />
                    <Text
                      style={[
                        styles.sectionLabel,
                        { color: theme.gold, fontSize: scFont(12) },
                      ]}
                    >
                      {t.bibliography}
                    </Text>
                  </View>
                  <View style={{ gap: scSpace(6) }}>
                    {info.bibliography.map((ref, idx) => (
                      <View
                        key={`${idx}-${ref.slice(0, 12)}`}
                        style={styles.biblioRow}
                      >
                        <Text
                          style={{
                            color: theme.gold,
                            fontSize: scFont(13),
                            fontWeight: "800",
                          }}
                        >
                          •
                        </Text>
                        <Text
                          style={{
                            color: theme.textSoft,
                            fontSize: scFont(12.5),
                            lineHeight: Math.round(scFont(18)),
                            flex: 1,
                          }}
                        >
                          {ref}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>

                <Text
                  style={{
                    color: theme.textMuted,
                    fontSize: scFont(11),
                    lineHeight: Math.round(scFont(15.5)),
                    paddingHorizontal: 2,
                  }}
                >
                  {t.bibliographyNote}
                </Text>
              </ScrollView>
            )}

            <ScalePressable
              onPress={onClose}
              style={[
                styles.closeBtn,
                {
                  backgroundColor: theme.goldSoft,
                  borderColor: theme.goldBorder,
                },
              ]}
            >
              <Text
                style={{
                  color: theme.gold,
                  fontSize: scFont(13.5),
                  fontWeight: "800",
                }}
              >
                {t.close}
              </Text>
            </ScalePressable>
          </View>
        </GlassSheet>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.56)",
    justifyContent: "flex-end",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  titleBlock: {
    flex: 1,
    gap: 6,
    alignItems: "flex-start",
  },
  bookTitle: {
    fontWeight: "800",
  },
  categoryBadge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  sectionCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    gap: 6,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sectionLabel: {
    fontWeight: "800",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  metaGrid: {
    gap: 8,
  },
  metaCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 5,
  },
  biblioRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
  },
  closeBtn: {
    borderWidth: 1,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 11,
    marginTop: 2,
  },
});