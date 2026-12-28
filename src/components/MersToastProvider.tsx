import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { withAlpha } from './MersMotion';

export type ToastTone = 'info' | 'success' | 'warning' | 'error';

export type MersToastPalette = {
  isDark: boolean;
  surface: string;
  text: string;
  textMuted: string;
  primary: string;
  gold: string;
  border: string;
};

type ToastOptions = {
  title: string;
  message?: string;
  tone?: ToastTone;
  durationMs?: number;
};

type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void | Promise<void>;
};

type MersToastContextValue = {
  showToast: (options: ToastOptions) => void;
  showConfirm: (options: ConfirmOptions) => void;
};

const MersToastContext = createContext<MersToastContextValue | null>(null);

const TONE_ICON: Record<ToastTone, keyof typeof Ionicons.glyphMap> = {
  info: 'sparkles-outline',
  success: 'checkmark-circle-outline',
  warning: 'alert-circle-outline',
  error: 'close-circle-outline',
};

function getToneColor(tone: ToastTone, palette: MersToastPalette): string {
  switch (tone) {
    case 'success':
      return '#22C55E';
    case 'warning':
      return palette.gold;
    case 'error':
      return '#EF4444';
    default:
      return palette.gold;
  }
}

export function MersToastProvider({
  children,
  palette,
}: {
  children: React.ReactNode;
  palette: MersToastPalette;
}) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<ToastOptions | null>(null);
  const [confirm, setConfirm] = useState<ConfirmOptions | null>(null);
  const [busy, setBusy] = useState(false);

  const [translateY] = useState(() => new Animated.Value(-120));
  const [opacity] = useState(() => new Animated.Value(0));
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const hideToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -120,
        duration: 210,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) setToast(null);
    });
  }, [opacity, translateY]);

  const showToast = useCallback(
    (options: ToastOptions) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }

      if (Platform.OS !== 'web') {
        const type =
          options.tone === 'error'
            ? Haptics.NotificationFeedbackType.Error
            : options.tone === 'warning'
              ? Haptics.NotificationFeedbackType.Warning
              : Haptics.NotificationFeedbackType.Success;
        Haptics.notificationAsync(type).catch(() => undefined);
      }

      setToast(options);
      translateY.setValue(-120);
      opacity.setValue(0);

      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          damping: 18,
          stiffness: 220,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();

      timerRef.current = setTimeout(hideToast, options.durationMs ?? 2800);
    },
    [hideToast, opacity, translateY]
  );

  const showConfirm = useCallback((options: ConfirmOptions) => {
    setConfirm(options);
  }, []);

  const handleConfirm = async () => {
    if (!confirm || busy) return;
    setBusy(true);
    try {
      await confirm.onConfirm();
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  const value = useMemo(
    () => ({ showToast, showConfirm }),
    [showConfirm, showToast]
  );

  const activeTone: ToastTone = toast?.tone ?? 'info';
  const accent = getToneColor(activeTone, palette);

  return (
    <MersToastContext.Provider value={value}>
      {children}

      {toast ? (
        <Animated.View
          pointerEvents="box-none"
          style={[
            styles.toastAnchor,
            {
              top: Math.max(insets.top, 12) + 8,
              opacity,
              transform: [{ translateY }],
            },
          ]}
        >
          <Pressable
            onPress={hideToast}
            style={[
              styles.toastGlass,
              {
                borderColor: withAlpha(accent, palette.isDark ? 0.45 : 0.4),
                backgroundColor: withAlpha(
                  palette.surface,
                  palette.isDark ? 0.78 : 0.9
                ),
              },
            ]}
          >
            <BlurView
              intensity={48}
              tint={palette.isDark ? 'dark' : 'light'}
              style={StyleSheet.absoluteFill}
            />
            <LinearGradient
              pointerEvents="none"
              colors={
                palette.isDark
                  ? ['rgba(255,255,255,0.09)', 'rgba(255,255,255,0.02)', 'rgba(255,255,255,0)']
                  : ['rgba(255,255,255,0.55)', 'rgba(255,255,255,0.14)', 'rgba(255,255,255,0)']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 0.8, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View
              style={[
                styles.toastIconWrap,
                { backgroundColor: withAlpha(accent, 0.16) },
              ]}
            >
              <Ionicons name={TONE_ICON[activeTone]} size={18} color={accent} />
            </View>
            <View style={styles.toastTextCol}>
              <Text
                style={[styles.toastTitle, { color: palette.text }]}
                numberOfLines={2}
              >
                {toast.title}
              </Text>
              {toast.message ? (
                <Text
                  style={[styles.toastMessage, { color: palette.textMuted }]}
                  numberOfLines={3}
                >
                  {toast.message}
                </Text>
              ) : null}
            </View>
          </Pressable>
        </Animated.View>
      ) : null}

      <Modal
        visible={Boolean(confirm)}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!busy) setConfirm(null);
        }}
      >
        <Pressable
          style={styles.confirmBackdrop}
          onPress={() => {
            if (!busy) setConfirm(null);
          }}
        >
          <Pressable
            onPress={() => undefined}
            style={[
              styles.confirmCard,
              {
                borderColor: withAlpha(palette.gold, palette.isDark ? 0.34 : 0.28),
                backgroundColor: withAlpha(
                  palette.surface,
                  palette.isDark ? 0.88 : 0.96
                ),
              },
            ]}
          >
            <BlurView
              intensity={52}
              tint={palette.isDark ? 'dark' : 'light'}
              style={StyleSheet.absoluteFill}
            />
            <Text style={[styles.confirmTitle, { color: palette.gold }]}>
              {confirm?.title}
            </Text>
            <Text style={[styles.confirmMsg, { color: palette.textMuted }]}>
              {confirm?.message}
            </Text>
            <View style={styles.confirmBtns}>
              <Pressable
                disabled={busy}
                onPress={() => setConfirm(null)}
                style={[
                  styles.confirmBtn,
                  { borderColor: palette.border, borderWidth: 1 },
                ]}
              >
                <Text style={{ color: palette.textMuted, fontWeight: '700' }}>
                  {confirm?.cancelLabel ?? 'Cancelar'}
                </Text>
              </Pressable>
              <Pressable
                disabled={busy}
                onPress={() => {
                  void handleConfirm();
                }}
                style={[
                  styles.confirmBtn,
                  {
                    backgroundColor: confirm?.destructive
                      ? '#EF4444'
                      : palette.primary,
                  },
                ]}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>
                  {confirm?.confirmLabel ?? 'Aceptar'}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </MersToastContext.Provider>
  );
}

export function useMersToast(): MersToastContextValue {
  const ctx = useContext(MersToastContext);
  if (!ctx) {
    throw new Error('useMersToast must be used inside MersToastProvider');
  }
  return ctx;
}

const styles = StyleSheet.create({
  toastAnchor: {
    position: 'absolute',
    left: 14,
    right: 14,
    zIndex: 9999,
  },
  toastGlass: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    overflow: 'hidden',
  },
  toastIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toastTextCol: { flex: 1, gap: 2 },
  toastTitle: { fontSize: 13.5, fontWeight: '800' },
  toastMessage: { fontSize: 12.5, lineHeight: 17 },
  confirmBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.52)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  confirmCard: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 22,
    borderWidth: 1,
    padding: 20,
    gap: 12,
    overflow: 'hidden',
  },
  confirmTitle: { fontSize: 17, fontWeight: '800' },
  confirmMsg: { fontSize: 14, lineHeight: 20 },
  confirmBtns: { flexDirection: 'row', gap: 10, marginTop: 6 },
  confirmBtn: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
});