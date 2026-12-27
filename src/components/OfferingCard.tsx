import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Share, StyleSheet, Text, View } from 'react-native';
import { useMers } from '../context/MersContext';
import { TRANSFER_DETAILS, type TransferDetails } from '../data/mersData';
import { GlassCard, ScalePressable, isDarkColor, withAlpha } from './MersMotion';

interface OfferingCardProps {
  title?: string;
  details?: TransferDetails;
}

export function OfferingCard({
  title = 'Si quieres bendecir la obra de Dios tus ofrendas y donaciones acá',
  details = TRANSFER_DETAILS,
}: OfferingCardProps) {
  const { theme, language, scFont, scSpace } = useMers();
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);
  const isDark = isDarkColor(theme.bg);
  const glassControlBg = withAlpha(theme.surfaceAlt, isDark ? 0.54 : 0.72);
  const glassControlBorder = withAlpha(isDark ? '#FFFFFF' : '#18181B', 0.14);

  const labels = {
    es: {
      copy: 'Copiar',
      copied: 'Copiado',
      bank: 'Banco',
      type: 'Tipo de cuenta',
      number: 'N° de cuenta',
      rut: 'RUT',
      holder: 'Titular',
      email: 'Correo',
    },
    en: {
      copy: 'Copy',
      copied: 'Copied',
      bank: 'Bank',
      type: 'Account type',
      number: 'Account #',
      rut: 'RUT',
      holder: 'Holder',
      email: 'Email',
    },
    pt: {
      copy: 'Copiar',
      copied: 'Copiado',
      bank: 'Banco',
      type: 'Tipo de conta',
      number: 'Nº da conta',
      rut: 'RUT',
      holder: 'Titular',
      email: 'E-mail',
    },
    fr: {
      copy: 'Copier',
      copied: 'Copié',
      bank: 'Banque',
      type: 'Type de compte',
      number: 'N° de compte',
      rut: 'RUT',
      holder: 'Titulaire',
      email: 'E-mail',
    },
  }[language] ?? {
    copy: 'Copiar',
    copied: 'Copiado',
    bank: 'Banco',
    type: 'Tipo de cuenta',
    number: 'N° de cuenta',
    rut: 'RUT',
    holder: 'Titular',
    email: 'Correo',
  };

  const rows = [
    { label: labels.bank, value: details.bank },
    { label: labels.type, value: details.accountType },
    { label: labels.number, value: details.accountNumber },
    { label: labels.rut, value: details.rut },
    { label: labels.holder, value: details.holder },
    { label: labels.email, value: details.email },
  ];

  const handleCopy = async (label: string, value: string) => {
    try {
      await Share.share({ message: `${label}: ${value}` });
      setCopiedLabel(label);
      setTimeout(() => setCopiedLabel((prev) => (prev === label ? null : prev)), 1800);
    } catch {
      Alert.alert('Error', 'No se pudo compartir el dato.');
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
            styles.title,
            { color: theme.text, fontSize: scFont(13), lineHeight: Math.round(scFont(18)) },
          ]}
        >
          {title}
        </Text>
      </View>

      {rows.map((row, index) => (
        <View
          key={row.label}
          style={[
            styles.row,
            index > 0 && {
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
            style={[
              styles.copyBtn,
              { backgroundColor: glassControlBg, borderColor: glassControlBorder },
            ]}
          >
            <Ionicons name="copy-outline" size={14} color={theme.primary} />
            <Text style={[styles.copyText, { color: theme.primary, fontSize: scFont(11.5) }]}>
              {copiedLabel === row.label ? labels.copied : labels.copy}
            </Text>
          </ScalePressable>
        </View>
      ))}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  title: { flex: 1, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  label: { fontWeight: '600' },
  value: { fontWeight: '700', marginTop: 1 },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  copyText: { fontWeight: '700' },
});