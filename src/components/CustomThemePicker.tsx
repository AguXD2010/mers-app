import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useMers } from "../context/MersContext";
import { GlassSheet, ScalePressable, isDarkColor, withAlpha } from "./MersMotion";

interface CustomThemePickerProps {
  visible: boolean;
  initialBase: string;
  initialSecondary: string;
  onClose: () => void;
  onApply: (baseColor: string, secondaryColor: string) => void;
}

const BASE_SWATCHES = [
  "#09090B",
  "#0B0E14",
  "#111827",
  "#18181B",
  "#1C1917",
  "#1E1B4B",
  "#0F2922",
  "#2A0D16",
  "#F8FAFC",
  "#F5F5F4",
  "#EFECE6",
  "#E5E7EB",
] as const;

const ACCENT_SWATCHES = [
  "#D4AF37",
  "#EAB308",
  "#F59E0B",
  "#F97316",
  "#EF4444",
  "#EC4899",
  "#A855F7",
  "#6366F1",
  "#3B82F6",
  "#06B6D4",
  "#10B981",
  "#84CC16",
  "#F4F4F5",
  "#A1A1AA",
  "#52525B",
  "#27272A",
] as const;

export function CustomThemePicker({
  visible,
  initialBase,
  initialSecondary,
  onClose,
  onApply,
}: CustomThemePickerProps) {
  const { theme, language, scFont, scSpace } = useMers();
  const insets = useSafeAreaInsets();
  const isDark = isDarkColor(theme.bg);

  const [baseColor, setBaseColor] = useState(initialBase);
  const [secondaryColor, setSecondaryColor] = useState(initialSecondary);

  useEffect(() => {
    if (!visible) return;
    setBaseColor(initialBase);
    setSecondaryColor(initialSecondary);
  }, [visible, initialBase, initialSecondary]);

  const labels = {
    es: {
      title: "Tema personalizado",
      base: "Fondo",
      accent: "Acento",
      apply: "Aplicar tema",
    },
    en: {
      title: "Custom theme",
      base: "Background",
      accent: "Accent",
      apply: "Apply theme",
    },
    pt: {
      title: "Tema personalizado",
      base: "Fundo",
      accent: "Destaque",
      apply: "Aplicar tema",
    },
    fr: {
      title: "Thème personnalisé",
      base: "Fond",
      accent: "Accent",
      apply: "Appliquer",
    },
  }[language];

  const previewIsDark = isDarkColor(baseColor);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        style={[
          styles.backdrop,
          { backgroundColor: isDark ? "rgba(0,0,0,0.62)" : "rgba(0,0,0,0.38)" },
        ]}
        onPress={onClose}
      >
        <Pressable onPress={() => undefined}>
          <GlassSheet
            isDark={isDark}
            surfaceColor={theme.surface}
            borderColor={withAlpha(theme.borderStrong, 0.9)}
            bottomOffset={Math.max(insets.bottom, 16)}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ gap: scSpace(14), paddingBottom: 4 }}
            >
              <View style={styles.header}>
                <Text style={[styles.title, { color: theme.text, fontSize: scFont(17) }]}>
                  {labels.title}
                </Text>
                <Pressable onPress={onClose} hitSlop={8}>
                  <Ionicons name="close" size={22} color={theme.textMuted} />
                </Pressable>
              </View>

              <View
                style={[
                  styles.previewCard,
                  {
                    backgroundColor: baseColor,
                    borderColor: withAlpha(secondaryColor, 0.65),
                  },
                ]}
              >
                <View style={styles.previewRow}>
                  <View style={[styles.previewDot, { backgroundColor: secondaryColor }]} />
                  <View
                    style={[
                      styles.previewBar,
                      {
                        backgroundColor: withAlpha(
                          previewIsDark ? "#FFFFFF" : "#111827",
                          0.22
                        ),
                      },
                    ]}
                  />
                </View>
                <View
                  style={[
                    styles.previewPill,
                    { backgroundColor: secondaryColor },
                  ]}
                />
              </View>

              <View style={{ gap: 8 }}>
                <Text style={[styles.label, { color: theme.textSoft, fontSize: scFont(12.5) }]}>
                  {labels.base}
                </Text>
                <View style={styles.grid}>
                  {BASE_SWATCHES.map((hex) => {
                    const active = baseColor.toLowerCase() === hex.toLowerCase();
                    return (
                      <ScalePressable
                        key={hex}
                        onPress={() => setBaseColor(hex)}
                        style={[
                          styles.swatch,
                          {
                            backgroundColor: hex,
                            borderColor: active
                              ? theme.text
                              : withAlpha(isDark ? "#FFFFFF" : "#18181B", 0.25),
                            borderWidth: active ? 3 : 1.5,
                          },
                        ]}
                      >
                        {active ? (
                          <Ionicons
                            name="checkmark"
                            size={18}
                            color={isDarkColor(hex) ? "#FFFFFF" : "#111827"}
                          />
                        ) : null}
                      </ScalePressable>
                    );
                  })}
                </View>
              </View>

              <View style={{ gap: 8 }}>
                <Text style={[styles.label, { color: theme.textSoft, fontSize: scFont(12.5) }]}>
                  {labels.accent}
                </Text>
                <View style={styles.grid}>
                  {ACCENT_SWATCHES.map((hex) => {
                    const active = secondaryColor.toLowerCase() === hex.toLowerCase();
                    return (
                      <ScalePressable
                        key={hex}
                        onPress={() => setSecondaryColor(hex)}
                        style={[
                          styles.swatch,
                          {
                            backgroundColor: hex,
                            borderColor: active
                              ? theme.text
                              : withAlpha(isDark ? "#FFFFFF" : "#18181B", 0.25),
                            borderWidth: active ? 3 : 1.5,
                          },
                        ]}
                      >
                        {active ? (
                          <Ionicons
                            name="checkmark"
                            size={18}
                            color={isDarkColor(hex) ? "#FFFFFF" : "#111827"}
                          />
                        ) : null}
                      </ScalePressable>
                    );
                  })}
                </View>
              </View>

              <ScalePressable
                onPress={() => {
                  onApply(baseColor, secondaryColor);
                  onClose();
                }}
                style={[styles.applyBtn, { backgroundColor: secondaryColor }]}
              >
                <Text
                  style={[
                    styles.applyText,
                    {
                      color: previewIsDark ? "#0B0E14" : "#FFFFFF",
                      fontSize: scFont(14),
                    },
                  ]}
                >
                  {labels.apply}
                </Text>
              </ScalePressable>
            </ScrollView>
          </GlassSheet>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontWeight: "800",
  },
  previewCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    gap: 10,
  },
  previewRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  previewDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  previewBar: {
    height: 10,
    flex: 1,
    borderRadius: 999,
  },
  previewPill: {
    height: 28,
    width: 104,
    borderRadius: 999,
  },
  label: {
    fontWeight: "700",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  swatch: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  applyBtn: {
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  applyText: {
    fontWeight: "800",
  },
});