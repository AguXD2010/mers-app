import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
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
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMers } from '../context/MersContext';
import { isDarkColor, withAlpha } from './MersMotion';

export type ToastTone = 'info' | 'success' | 'warning' | 'error' | 'gold';
export type DialogTone = 'default' | 'gold' | 'danger';

export interface ToastOptions {
  title: string;
  message?: string;
  tone?: ToastTone;
  durationMs?: number;
}

export interface DialogButton {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void | Promise<void>;
}

export interface AlertOptions {
  title: string;
  message?: string;
  tone?: DialogTone;
  buttons?: DialogButton[];
}

interface MersDialogContextValue {
  showToast: (opts: ToastOptions) => void;
  showAlert: (opts: AlertOptions) => void;
  hideAlert: () => void;
}

const MersDialogContext = createContext<MersDialogContextValue | null>(null);

const FALLBACK_API: MersDialogContextValue = {
  showToast: () => undefined,
  showAlert: () => undefined,
  hideAlert: () => undefined,
};

function getToastAccent(tone: ToastTone, isDark: boolean, gold: string) {
  switch (tone) {
    case 'success':
      return {
        color: isDark ? '#34D399' : '#047857',
        icon: 'checkmark-circle' as const,
      };
    case 'warning':
      return {
        color: isDark ? '#FBBF24' : '#B45309',
        icon: 'warning' as const,
      };
    case 'error':
      return {
        color: isDark ? '#F87171' : '#DC2626',
        icon: 'alert-circle' as const,
      };
    case 'gold':
      return { color: gold, icon: 'sparkles' as const };
    default:
      return { color: gold, icon: 'notifications-outline' as const };
  }
}

export function MersDialogProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme, scFont } = useMers();
  const insets = useSafeAreaInsets();
  const isDark = isDarkColor(theme.bg);

  const [toast, setToast] = useState<ToastOptions | null>(null);
  const toastY = useRef(new Animated.Value(-140)).current;
  const toastOpacity = useRef(new Animated.Value(0)).current;
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [alertOpts, setAlertOpts] = useState<AlertOptions | null>(null);
  const alertScale = useRef(new Animated.Value(0.92)).current;
  const alertOpacity = useRef(new Animated.Value(0)).current;

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    Animated.parallel([
      Animated.timing(toastY, {
        toValue: -140,
        duration: 210,
        useNativeDriver: true,
      }),
      Animated.timing(toastOpacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) setToast(null);
    });
  }, [toastOpacity, toastY]);

  const showToast = useCallback(
    (opts: ToastOptions) => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }

      setToast(opts);
      toastY.setValue(-120);
      toastOpacity.setValue(0);

      Animated.parallel([
        Animated.spring(toastY, {
          toValue: 0,
          damping: 18,
          stiffness: 200,
          mass: 0.85,
          useNativeDriver: true,
        }),
        Animated.timing(toastOpacity, {
          toValue: 1,
          duration: 190,
          useNativeDriver: true,
        }),
      ]).start();

      toastTimerRef.current = setTimeout(() => {
        dismissToast();
      }, opts.durationMs ?? 3400);
    },
    [dismissToast, toastOpacity, toastY]
  );

  const toastPan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy < -6,
      onPanResponderMove: (_, g) => {
        if (g.dy < 0) toastY.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy < -24 || g.vy < -0.35) {
          dismissToast();
        } else {
          Animated.spring(toastY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const hideAlert = useCallback(() => {
    Animated.parallel([
      Animated.timing(alertOpacity, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(alertScale, {
        toValue: 0.94,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setAlertOpts(null);
    });
  }, [alertOpacity, alertScale]);

  const showAlert = useCallback(
    (opts: AlertOptions) => {
      setAlertOpts(opts);
      alertScale.setValue(0.92);
      alertOpacity.setValue(0);
      Animated.parallel([
        Animated.spring(alertScale, {
          toValue: 1,
          damping: 18,
          stiffness: 230,
          mass: 0.8,
          useNativeDriver: true,
        }),
        Animated.timing(alertOpacity, {
          toValue: 1,
          duration: 170,
          useNativeDriver: true,
        }),
      ]).start();
    },
    [alertOpacity, alertScale]
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const value = useMemo(
    () => ({ showToast, showAlert, hideAlert }),
    [showToast, showAlert, hideAlert]
  );

  const toastMeta = toast
    ? getToastAccent(toast.tone ?? 'info', isDark, theme.gold)
    : null;

  const alertToneColor =
    alertOpts?.tone === 'danger'
      ? isDark
        ? '#F87171'
        : '#DC2626'
      : theme.gold;

  const buttons =
    alertOpts?.buttons && alertOpts.buttons.length > 0
      ? alertOpts.buttons
      : [{ text: 'Entendido', style: 'default' as const }];

  const stackButtons = buttons.length >= 3;

  return (
    <MersDialogContext.Provider value={value}>
      {children}

      {/* Toast flotante de vidrio */}
      {toast && toastMeta ? (
        <View
          pointerEvents="box-none"
          style={[
            styles.toastAnchor,
            { top: Math.max(insets.top, 10) + 6 },
          ]}
        >
          <Animated.View
            {...toastPan.panHandlers}
            style={[
              styles.toastShadow,
              {
                opacity: toastOpacity,
                transform: [{ translateY: toastY }],
                ...(Platform.OS === 'ios'
                  ? {
                      shadowColor: '#000',
                      shadowOpacity: isDark ? 0.45 : 0.16,
                      shadowRadius: 16,
                      shadowOffset: { width: 0, height: 8 },
                    }
                  : { elevation: 8 }),
              },
            ]}
          >
            <Pressable
              onPress={dismissToast}
              style={[
                styles.toastClip,
                { borderColor: withAlpha(toastMeta.color, isDark ? 0.56 : 0.46) },
              ]}
            >
              <BlurView
                intensity={55}
                tint={isDark ? 'dark' : 'light'}
                style={StyleSheet.absoluteFill}
              />
              <View
                style={[
                  StyleSheet.absoluteFill,
                  {
                    backgroundColor: withAlpha(
                      theme.surface,
                      isDark ? 0.90 : 0.95
                    ),
                  },
                ]}
              />
              <LinearGradient
                pointerEvents="none"
                colors={[
                  withAlpha(toastMeta.color, isDark ? 0.18 : 0.10),
                  'rgba(255,255,255,0)',
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.toastContent}>
                <View
                  style={[
                    styles.toastIconCircle,
                    { backgroundColor: withAlpha(toastMeta.color, 0.18) },
                  ]}
                >
                  <Ionicons
                    name={toastMeta.icon}
                    size={18}
                    color={toastMeta.color}
                  />
                </View>
                <View style={styles.flexOne}>
                  <Text
                    style={[
                      styles.toastTitle,
                      {
                        color: theme.gold,
                        fontSize: Math.min(scFont(14), 20),
                      },
                    ]}
                  >
                    {toast.title}
                  </Text>
                  {toast.message ? (
                    <Text
                      style={[
                        styles.toastMsg,
                        {
                          color: theme.textSoft,
                          fontSize: Math.min(scFont(12.5), 18),
                        },
                      ]}
                    >
                      {toast.message}
                    </Text>
                  ) : null}
                </View>
              </View>
            </Pressable>
          </Animated.View>
        </View>
      ) : null}

      {/* Dialogo Modal con diseño Glassmorphism MERS */}
      <Modal
        visible={alertOpts !== null}
        transparent
        statusBarTranslucent
        animationType="none"
        onRequestClose={hideAlert}
      >
        <Animated.View
          style={[
            styles.alertBackdrop,
            {
              opacity: alertOpacity,
              backgroundColor: isDark
                ? 'rgba(0,0,0,0.68)'
                : 'rgba(0,0,0,0.38)',
            },
          ]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => {
              const cancelBtn = buttons.find((b) => b.style === 'cancel');
              if (cancelBtn) {
                hideAlert();
                void cancelBtn.onPress?.();
              } else if (buttons.length === 1) {
                hideAlert();
                void buttons[0].onPress?.();
              }
            }}
          />

          <Animated.View
            style={[
              styles.alertCardWrap,
              {
                transform: [{ scale: alertScale }],
                ...(Platform.OS === 'ios'
                  ? {
                      shadowColor: '#000',
                      shadowOpacity: isDark ? 0.5 : 0.18,
                      shadowRadius: 24,
                      shadowOffset: { width: 0, height: 12 },
                    }
                  : { elevation: 12 }),
              },
            ]}
          >
            <View
              style={[
                styles.alertCardClip,
                { borderColor: withAlpha(alertToneColor, 0.52) },
              ]}
            >
              <BlurView
                intensity={60}
                tint={isDark ? 'dark' : 'light'}
                style={StyleSheet.absoluteFill}
              />
              <View
                style={[
                  StyleSheet.absoluteFill,
                  {
                    backgroundColor: withAlpha(
                      theme.surface,
                      isDark ? 0.95 : 0.98
                    ),
                  },
                ]}
              />
              <LinearGradient
                pointerEvents="none"
                colors={[
                  withAlpha(alertToneColor, isDark ? 0.16 : 0.09),
                  'rgba(255,255,255,0)',
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0.7, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <View
                pointerEvents="none"
                style={[
                  styles.topAccentLine,
                  { backgroundColor: withAlpha(alertToneColor, 0.72) },
                ]}
              />

              <View style={styles.alertInner}>
                <View
                  style={[
                    styles.alertIconBadge,
                    { backgroundColor: withAlpha(alertToneColor, 0.18) },
                  ]}
                >
                  <Ionicons
                    name={
                      alertOpts?.tone === 'danger'
                        ? 'alert-circle-outline'
                        : 'sparkles-outline'
                    }
                    size={22}
                    color={alertToneColor}
                  />
                </View>

                <Text
                  style={[
                    styles.alertTitle,
                    {
                      color:
                        alertOpts?.tone === 'danger'
                          ? theme.text
                          : theme.gold,
                      fontSize: Math.min(scFont(17), 24),
                    },
                  ]}
                >
                  {alertOpts?.title}
                </Text>

                {alertOpts?.message ? (
                  <Text
                    style={[
                      styles.alertMessage,
                      {
                        color: theme.textSoft,
                        fontSize: Math.min(scFont(13.5), 20),
                        lineHeight: Math.min(scFont(20), 28),
                      },
                    ]}
                  >
                    {alertOpts.message}
                  </Text>
                ) : null}

                <View
                  style={[
                    styles.alertBtnRow,
                    stackButtons && styles.alertBtnColumn,
                  ]}
                >
                  {buttons.map((btn, idx) => {
                    const isDestructive = btn.style === 'destructive';
                    const isCancel = btn.style === 'cancel';
                    const dangerHex = isDark ? '#F87171' : '#DC2626';

                    const bg = isDestructive
                      ? withAlpha(dangerHex, isDark ? 0.18 : 0.12)
                      : isCancel
                        ? withAlpha(theme.surfaceAlt, isDark ? 0.55 : 0.8)
                        : theme.gold;
                    const borderColor = isDestructive
                      ? dangerHex
                      : isCancel
                        ? withAlpha(isDark ? '#FFFFFF' : '#18181B', 0.14)
                        : theme.gold;
                    const textColor = isDestructive
                      ? dangerHex
                      : isCancel
                        ? theme.text
                        : isDark
                          ? '#0C0C0D'
                          : '#FFFFFF';

                    return (
                      <Pressable
                        key={`${btn.text}-${idx}`}
                        onPress={() => {
                          hideAlert();
                          void btn.onPress?.();
                        }}
                        style={({ pressed }) => [
                          styles.alertBtn,
                          !stackButtons && styles.flexOne,
                          {
                            backgroundColor: bg,
                            borderColor,
                            opacity: pressed ? 0.78 : 1,
                          },
                        ]}
                      >
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.alertBtnText,
                            {
                              color: textColor,
                              fontSize: Math.min(scFont(13.5), 19),
                            },
                          ]}
                        >
                          {btn.text}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>
          </Animated.View>
        </Animated.View>
      </Modal>
    </MersDialogContext.Provider>
  );
}

export function useMersDialog(): MersDialogContextValue {
  return useContext(MersDialogContext) ?? FALLBACK_API;
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  toastAnchor: {
    position: 'absolute',
    left: 14,
    right: 14,
    zIndex: 9999,
  },
  toastShadow: { borderRadius: 18 },
  toastClip: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  toastContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  toastIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toastTitle: { fontWeight: '800' },
  toastMsg: { marginTop: 1, lineHeight: 18 },
  alertBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 22,
  },
  alertCardWrap: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 24,
  },
  alertCardClip: {
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  topAccentLine: {
    position: 'absolute',
    top: 0,
    left: 36,
    right: 36,
    height: 2,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  alertInner: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 18,
    alignItems: 'center',
    gap: 10,
  },
  alertIconBadge: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  alertTitle: {
    fontWeight: '800',
    textAlign: 'center',
  },
  alertMessage: {
    textAlign: 'center',
  },
  alertBtnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 8,
  },
  alertBtnColumn: {
    flexDirection: 'column',
  },
  alertBtn: {
    borderRadius: 13,
    borderWidth: 1,
    paddingVertical: 11,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertBtnText: {
    fontWeight: '800',
  },
});