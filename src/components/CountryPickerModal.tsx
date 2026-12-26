import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMers } from '../context/MersContext';
import {
  searchCountries,
  type CountryItem,
} from '../services/countryGeoService';
import { isDarkColor, withAlpha } from './MersMotion';

interface Props {
  visible: boolean;
  selectedCode: string;
  detectingIp?: boolean;
  onDetectIp: () => void;
  onSelect: (country: CountryItem) => void;
  onClose: () => void;
}

export function CountryPickerModal({
  visible,
  selectedCode,
  detectingIp = false,
  onDetectIp,
  onSelect,
  onClose,
}: Props) {
  const { theme, language, scFont } = useMers();
  const isDark = isDarkColor(theme.bg);
  const [query, setQuery] = useState('');

  const items = useMemo(
    () => searchCountries(query, language),
    [query, language]
  );

  const surfaceBg = withAlpha(theme.surface, isDark ? 0.94 : 0.98);
  const borderCol = withAlpha(theme.border, 0.9);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, { backgroundColor: theme.bg }]}>
        <SafeAreaView style={styles.flexOne}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text, fontSize: scFont(18) }]}>
              País de origen
            </Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={24} color={theme.textSoft} />
            </Pressable>
          </View>

          <View style={styles.searchWrap}>
            <View
              style={[
                styles.searchBox,
                { backgroundColor: surfaceBg, borderColor: borderCol },
              ]}
            >
              <Ionicons name="search-outline" size={18} color={theme.textMuted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Buscar país o código (ej. Chile, CL, JP)..."
                placeholderTextColor={theme.textMuted}
                style={[styles.input, { color: theme.text, fontSize: scFont(14) }]}
                autoCorrect={false}
              />
              {query ? (
                <Pressable onPress={() => setQuery('')} hitSlop={8}>
                  <Ionicons name="close-circle" size={18} color={theme.textMuted} />
                </Pressable>
              ) : null}
            </View>

            <Pressable
              onPress={onDetectIp}
              disabled={detectingIp}
              style={[
                styles.ipBtn,
                {
                  backgroundColor: withAlpha(theme.primary, 0.16),
                  borderColor: withAlpha(theme.primary, 0.45),
                },
              ]}
            >
              {detectingIp ? (
                <ActivityIndicator size="small" color={theme.primary} />
              ) : (
                <Ionicons name="globe-outline" size={16} color={theme.primary} />
              )}
              <Text style={{ color: theme.primary, fontWeight: '800', fontSize: scFont(12.5) }}>
                Detectar por IP
              </Text>
            </Pressable>
          </View>

          <FlatList
            data={items}
            keyExtractor={(item) => item.code}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 28, gap: 8 }}
            renderItem={({ item }) => {
              const active = item.code === selectedCode;
              return (
                <Pressable
                  onPress={() => {
                    onSelect(item);
                    setQuery('');
                    onClose();
                  }}
                  style={[
                    styles.row,
                    {
                      backgroundColor: active
                        ? withAlpha(theme.primary, 0.18)
                        : surfaceBg,
                      borderColor: active ? theme.primary : borderCol,
                    },
                  ]}
                >
                  <Text style={styles.flag}>{item.flag}</Text>
                  <View style={styles.flexOne}>
                    <Text
                      style={{
                        color: theme.text,
                        fontSize: scFont(15),
                        fontWeight: active ? '800' : '600',
                      }}
                    >
                      {item.names[language]}
                    </Text>
                    <Text style={{ color: theme.textMuted, fontSize: scFont(11.5) }}>
                      {item.code}
                    </Text>
                  </View>
                  {active ? (
                    <Ionicons name="checkmark-circle" size={20} color={theme.primary} />
                  ) : null}
                </Pressable>
              );
            }}
          />
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1 },
  flexOne: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: { fontWeight: '800' },
  searchWrap: { paddingHorizontal: 16, gap: 10, paddingBottom: 12 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 46,
  },
  input: { flex: 1 },
  ipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  flag: { fontSize: 24 },
});