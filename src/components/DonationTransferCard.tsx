import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Alert, Share, StyleSheet, Text, View } from "react-native";
import { GlassCard, ScalePressable, withAlpha } from "./MersMotion";
import { TRANSFER_DETAILS } from "../data/mersData";
import type { LanguageCode } from "../i18n/translations";

const COPY: Record<
  LanguageCode,
  {
    eyebrow: string;
    copy: string;
    copied: string;
    rows: { label: string; value: string }[];
  }
> = {
  es: {
    eyebrow: "Si quieres bendecir la obra de Dios tus ofrendas y donaciones acá",
    copy: "Copiar",
    copied: "Copiado",
    rows: [
      { label: "Banco", value: TRANSFER_DETAILS.bank },
      { label: "Tipo de cuenta", value: TRANSFER_DETAILS.accountType },
      { label: "N° de cuenta", value: TRANSFER_DETAILS.accountNumber },
      { label: "RUT", value: TRANSFER_DETAILS.rut },
      { label: "Titular", value: TRANSFER_DETAILS.holder },
      { label: "Correo", value: TRANSFER_DETAILS.email },
    ],
  },
  en: {
    eyebrow: "If you want to bless God's work, your offerings and donations here",
    copy: "Copy",
    copied: "Copied",
    rows: [
      { label: "Bank", value: TRANSFER_DETAILS.bank },
      { label: "Account type", value: TRANSFER_DETAILS.accountType },
      { label: "Account #", value: TRANSFER_DETAILS.accountNumber },
      { label: "RUT", value: TRANSFER_DETAILS.rut },
      { label: "Holder", value: TRANSFER_DETAILS.holder },
      { label: "Email", value: TRANSFER_DETAILS.email },
    ],
  },
  pt: {
    eyebrow: "Se quiser abençoar a obra de Deus, suas ofertas e doações aqui",
    copy: "Copiar",
    copied: "Copiado",
    rows: [
      { label: "Banco", value: TRANSFER_DETAILS.bank },
      { label: "Tipo de conta", value: TRANSFER_DETAILS.accountType },
      { label: "Nº da conta", value: TRANSFER_DETAILS.accountNumber },
      { label: "RUT", value: TRANSFER_DETAILS.rut },
      { label: "Titular", value: TRANSFER_DETAILS.holder },
      { label: "E-mail", value: TRANSFER_DETAILS.email },
    ],
  },
  fr: {
    eyebrow: "Si vous souhaitez bénir l'œuvre de Dieu, vos offrandes et dons ici",
    copy: "Copier",
    copied: "Copié",
    rows: [
      { label: "Banque", value: TRANSFER_DETAILS.bank },
      { label: "Type de compte", value: TRANSFER_DETAILS.accountType },
      { label: "N° de compte", value: TRANSFER_DETAILS.accountNumber },
      { label: "RUT", value: TRANSFER_DETAILS.rut },
      { label: "Titulaire", value: TRANSFER_DETAILS.holder },
      { label: "E-mail", value: TRANSFER_DETAILS.email },
    ],
  },
};

interface Props {
  language: LanguageCode;
  isDark: boolean;
  theme: {
    surface: string;
    surfaceAlt: string;
    border: string;
    borderStrong: string;
    text: string;
    textMuted: string;
    primary: string;
  };
  scFont: (n: number) => number;
  scSpace: (n: number) => number;
}

export function DonationTransferCard({
  language,
  isDark,
  theme,
  scFont,
  scSpace,
}: Props) {
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
  const copy = COPY[language] ?? COPY.es;
  const controlBg = withAlpha(theme.surfaceAlt, isDark ? 0.54 : 0.72);
  const controlBorder = withAlpha(isDark ? "#FFFFFF" : "#18181B", 0.14);

  const handleCopy = async (label: string, value: string) => {
    try {
      await Share.share({ message: `${label}: ${value}` });
      setCopiedLabel(label);
      setTimeout(() => setCopiedLabel((prev) => (prev === label ? null : prev)), 1800);
    } catch {
      Alert.alert("Error", "No se pudo copiar el dato.");
    }
  };

  return (
    <GlassCard
      radius={18}
      isDark={isDark}
      surfaceColor={theme.surface}
      borderColor={withAlpha(theme.borderStrong, 0.85)}
      intensity={32}
      contentStyle={{ padding: scSpace(14), gap: scSpace(10) }}
    >
      <View style={styles.header}>
        <Ionicons name="heart-outline" size={17} color={theme.primary} />
        <Text
          style={[
            styles.eyebrow,
            { color: theme.text, fontSize: scFont(13), lineHeight: Math.round(scFont(18)) },
          ]}
        >
          {copy.eyebrow}
        </Text>
      </View>

      {copy.rows.map((row, idx) => (
        <View
          key={row.label}
          style={[
            styles.row,
            idx > 0 && {
              borderTopWidth: StyleSheet.hairlineWidth,
              borderTopColor: withAlpha(theme.border, 0.7),
              paddingTop: 8,
            },
          ]}
        >
          <View style={styles.flexOne}>
            <Text style={[styles.label, { color: theme.textMuted, fontSize: scFont(11) }]}>
              {row.label}
            </Text>
            <Text style={[styles.value, { color: theme.text, fontSize: scFont(13.5) }]}>
              {row.value}
            </Text>
          </View>
          <ScalePressable
            onPress={() => handleCopy(row.label, row.value)}
            style={[styles.btn, { backgroundColor: controlBg, borderColor: controlBorder }]}
          >
            <Ionicons name="copy-outline" size={14} color={theme.primary} />
            <Text style={[styles.btnText, { color: theme.primary, fontSize: scFont(11.5) }]}>
              {copiedLabel === row.label ? copy.copied : copy.copy}
            </Text>
          </ScalePressable>
        </View>
      ))}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  header: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  eyebrow: { flex: 1, fontWeight: "700" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  label: { fontWeight: "600" },
  value: { fontWeight: "700", marginTop: 1 },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  btnText: { fontWeight: "700" },
});