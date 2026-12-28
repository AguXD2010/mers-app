import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Tabs, router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Keyboard,
  LayoutChangeEvent,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { MersDialogProvider } from '../components/MersDialogProvider';
import {
  FLOATING_TAB_BASE_HEIGHT,
  PulseDot,
  isDarkColor,
  withAlpha,
} from '../components/MersMotion';
import { MersVideoPlayerModal } from '../components/MersVideoPlayerModal';
import { TabSwipeWrapper } from '../components/TabSwipeWrapper';
import { MersProvider, useMers } from '../context/MersContext';
import type { LanguageCode } from '../i18n/translations';

type ExpoTabBarProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>
>[0];

type EmitableNavigation = {
  emit?: (event: {
    type: string;
    target?: string;
    canPreventDefault?: boolean;
  }) => { defaultPrevented?: boolean } | undefined;
  navigate?: (name: string, params?: unknown) => void;
};

const BAR_PAD = 5;

const BIBLE_TAB_LABELS: Record<LanguageCode, string> = {
  es: 'Biblia',
  en: 'Bible',
  pt: 'Bíblia',
  fr: 'Bible',
};

const TAB_ICON_MAP: Record<
  string,
  {
    active: keyof typeof Ionicons.glyphMap;
    inactive: keyof typeof Ionicons.glyphMap;
  }
> = {
  index: { active: 'home', inactive: 'home-outline' },
  videos: { active: 'play-circle', inactive: 'play-circle-outline' },
  biblia: { active: 'book', inactive: 'book-outline' },
  comunidad: { active: 'chatbubbles', inactive: 'chatbubbles-outline' },
  perfil: { active: 'person', inactive: 'person-outline' },
};

function getTabPath(routeName: string) {
  switch (routeName) {
    case 'index':
      return '/' as const;
    case 'videos':
      return '/videos' as const;
    case 'biblia':
      return '/biblia' as const;
    case 'comunidad':
      return '/comunidad' as const;
    case 'perfil':
      return '/perfil' as const;
    default:
      return `/${routeName}` as never;
  }
}

function DynamicStatusBar() {
  const { theme } = useMers();
  const isDark = isDarkColor(theme.bg);
  return <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />;
}

function FloatingGlassTabBar(props: ExpoTabBarProps) {
  const { state, descriptors } = props;
  const navigation = (props as unknown as { navigation?: unknown }).navigation as unknown as
    | EmitableNavigation
    | undefined;
  const { theme, isLive, scFont, scSpace } = useMers();
  const insets = useSafeAreaInsets();
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [innerSize, setInnerSize] = useState({ width: 0, height: 0 });

  const translateX = useRef(new Animated.Value(0)).current;
  const scaleX = useRef(new Animated.Value(1)).current;
  const hasPlacedRef = useRef(false);
  const prevIndexRef = useRef(state.index);
  const activeAnimRef = useRef<Animated.CompositeAnimation | null>(null);

  const rawBarHeight = Math.min(
    Math.round(scSpace(FLOATING_TAB_BASE_HEIGHT)),
    72
  );
  const barHeight = rawBarHeight % 2 === 0 ? rawBarHeight : rawBarHeight + 1;
  const pillRadius = barHeight / 2;

  const tabCount = Math.max(state.routes.length, 1);
  const indicatorWidth = innerSize.width > 0 ? innerSize.width / tabCount : 0;
  const indicatorHeight = innerSize.height;
  const indicatorRadius =
    indicatorWidth > 0 && indicatorHeight > 0
      ? Math.floor(Math.min(indicatorWidth, indicatorHeight) / 2)
      : 0;

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () =>
      setKeyboardVisible(true)
    );
    const hideSub = Keyboard.addListener(hideEvent, () =>
      setKeyboardVisible(false)
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (keyboardVisible) {
      activeAnimRef.current?.stop();
      hasPlacedRef.current = false;
      return;
    }

    if (indicatorWidth <= 0) return;

    const targetX = state.index * indicatorWidth;

    if (!hasPlacedRef.current) {
      translateX.setValue(targetX);
      scaleX.setValue(1);
      hasPlacedRef.current = true;
      prevIndexRef.current = state.index;
      return;
    }

    const distance = Math.abs(state.index - prevIndexRef.current);
    prevIndexRef.current = state.index;

    activeAnimRef.current?.stop();

    const anim = Animated.parallel([
      Animated.spring(translateX, {
        toValue: targetX,
        damping: 19,
        stiffness: 190,
        mass: 0.85,
        useNativeDriver: true,
      }),
      distance > 0
        ? Animated.sequence([
            Animated.timing(scaleX, {
              toValue: Math.min(1.06, 1 + distance * 0.025),
              duration: 90,
              useNativeDriver: true,
            }),
            Animated.spring(scaleX, {
              toValue: 1,
              damping: 16,
              stiffness: 220,
              useNativeDriver: true,
            }),
          ])
        : Animated.timing(scaleX, {
            toValue: 1,
            duration: 80,
            useNativeDriver: true,
          }),
    ]);

    activeAnimRef.current = anim;
    anim.start();

    return () => {
      anim.stop();
    };
  }, [state.index, indicatorWidth, keyboardVisible, translateX, scaleX]);

  if (keyboardVisible) return null;

  const isDark = isDarkColor(theme.bg);
  const bottomOffset = Math.max(insets.bottom, 10);
  const tabLabelSize = Math.min(Math.max(Math.round(scFont(10)), 9), 12.5);
  const iconBaseSize = Math.min(Math.max(Math.round(scSpace(21)), 18), 24);

  const handleInnerLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width <= 0 || height <= 0) return;
    setInnerSize((prev) =>
      Math.abs(prev.width - width) < 0.5 && Math.abs(prev.height - height) < 0.5
        ? prev
        : { width, height }
    );
  };

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.floatingAnchor,
        {
          bottom: bottomOffset,
        },
      ]}
    >
      <View
        style={[
          styles.floatingShadowWrap,
          {
            height: barHeight,
            borderRadius: pillRadius,
            ...(Platform.OS === 'ios'
              ? {
                  shadowColor: '#000000',
                  shadowOpacity: isDark ? 0.48 : 0.18,
                  shadowRadius: 20,
                  shadowOffset: { width: 0, height: 10 },
                }
              : {}),
          },
        ]}
      >
        <View
          style={[
            styles.floatingGlassClip,
            {
              borderRadius: pillRadius,
              borderColor: withAlpha(
                isDark ? '#FFFFFF' : '#18181B',
                isDark ? 0.18 : 0.12
              ),
            },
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
                  theme.tabBarBg,
                  isDark ? 0.62 : 0.78
                ),
              },
            ]}
          />
          <LinearGradient
            pointerEvents="none"
            colors={
              isDark
                ? [
                    'rgba(255,255,255,0.16)',
                    'rgba(255,255,255,0.03)',
                    'rgba(255,255,255,0)',
                  ]
                : [
                    'rgba(255,255,255,0.6)',
                    'rgba(255,255,255,0.16)',
                    'rgba(255,255,255,0)',
                  ]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 0.4, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View
            pointerEvents="none"
            style={[
              styles.topHairline,
              {
                backgroundColor: isDark
                  ? 'rgba(255,255,255,0.32)'
                  : 'rgba(24,24,27,0.09)',
              },
            ]}
          />

          <View style={styles.tabRow}>
            <View style={styles.tabsInner} onLayout={handleInnerLayout}>
              {indicatorWidth > 0 && indicatorHeight > 0 ? (
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.slidingIndicator,
                    {
                      width: indicatorWidth,
                      height: indicatorHeight,
                      borderRadius: indicatorRadius,
                      backgroundColor: theme.goldSoft,
                      borderColor: theme.goldBorder,
                      transform: [{ translateX }, { scaleX }],
                    },
                  ]}
                >
                  <LinearGradient
                    pointerEvents="none"
                    colors={
                      isDark
                        ? [
                            'rgba(212,175,55,0.18)',
                            'rgba(255,255,255,0.03)',
                            'rgba(255,255,255,0)',
                          ]
                        : [
                            'rgba(154,116,24,0.14)',
                            'rgba(255,255,255,0.14)',
                            'rgba(255,255,255,0)',
                          ]
                    }
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0.4, y: 1 }}
                    style={[
                      StyleSheet.absoluteFill,
                      { borderRadius: indicatorRadius },
                    ]}
                  />
                </Animated.View>
              ) : null}

              {state.routes.map((route, index) => {
                const descriptor = descriptors[route.key] as unknown as
                  | {
                      options?: ExpoTabBarProps['descriptors'][string]['options'];
                      navigation?: EmitableNavigation;
                    }
                  | undefined;
                const options = descriptor?.options;
                const isFocused = state.index === index;
                const label =
                  typeof options?.tabBarLabel === 'string'
                    ? options.tabBarLabel
                    : (options?.title ?? route.name);

                const iconDef = TAB_ICON_MAP[route.name] ?? {
                  active: 'ellipse',
                  inactive: 'ellipse-outline',
                };
                const tintColor = isFocused ? theme.gold : theme.textMuted;
                const showLiveDot = route.name === 'videos' && isLive;
                const targetPath = getTabPath(route.name);

                const descNav = descriptor?.navigation;

                const onPress = () => {
                  if (typeof navigation?.emit === 'function') {
                    const event = navigation.emit({
                      type: 'tabPress',
                      target: route.key,
                      canPreventDefault: true,
                    });
                    if (!isFocused && !event?.defaultPrevented) {
                      if (typeof navigation.navigate === 'function') {
                        navigation.navigate(route.name, route.params);
                      } else {
                        router.navigate(targetPath);
                      }
                    }
                    return;
                  }

                  if (typeof descNav?.emit === 'function') {
                    const event = descNav.emit({
                      type: 'tabPress',
                      target: route.key,
                      canPreventDefault: true,
                    });
                    if (!isFocused && !event?.defaultPrevented) {
                      router.navigate(targetPath);
                    }
                    return;
                  }

                  if (!isFocused) {
                    router.navigate(targetPath);
                  }
                };

                const onLongPress = () => {
                  if (typeof navigation?.emit === 'function') {
                    navigation.emit({
                      type: 'tabLongPress',
                      target: route.key,
                    });
                    return;
                  }

                  if (typeof descNav?.emit === 'function') {
                    descNav.emit({
                      type: 'tabLongPress',
                      target: route.key,
                    });
                  }
                };

                return (
                  <Pressable
                    key={route.key}
                    accessibilityRole="button"
                    accessibilityState={isFocused ? { selected: true } : {}}
                    accessibilityLabel={
                      options?.tabBarAccessibilityLabel ?? label
                    }
                    onPress={onPress}
                    onLongPress={onLongPress}
                    style={styles.tabPressable}
                  >
                    <View style={styles.iconWrap}>
                      <Ionicons
                        name={isFocused ? iconDef.active : iconDef.inactive}
                        size={
                          route.name === 'videos'
                            ? iconBaseSize + 1
                            : iconBaseSize
                        }
                        color={tintColor}
                      />
                      {showLiveDot ? (
                        <View style={styles.liveDotPos}>
                          <PulseDot color={theme.live} size={5} active />
                        </View>
                      ) : null}
                    </View>
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.75}
                      style={[
                        styles.tabLabel,
                        {
                          color: tintColor,
                          fontSize: tabLabelSize,
                          fontWeight: isFocused ? '800' : '600',
                        },
                      ]}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

function TabsShell() {
  const { t, isLive, language } = useMers();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
      }}
      tabBar={(props) => <FloatingGlassTabBar {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: t.tabs.home }} />
      <Tabs.Screen
        name="videos"
        options={{
          title: t.tabs.videos,
          tabBarBadge: isLive ? '' : undefined,
        }}
      />
      <Tabs.Screen
        name="biblia"
        options={{ title: BIBLE_TAB_LABELS[language] }}
      />
      <Tabs.Screen name="comunidad" options={{ title: t.tabs.community }} />
      <Tabs.Screen name="perfil" options={{ title: t.tabs.profile }} />
    </Tabs>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <MersProvider>
        <MersDialogProvider>
          <DynamicStatusBar />
          <TabSwipeWrapper>
            <TabsShell />
          </TabSwipeWrapper>
          <MersVideoPlayerModal />
        </MersDialogProvider>
      </MersProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  floatingAnchor: {
    position: 'absolute',
    left: 10,
    right: 10,
  },
  floatingShadowWrap: {
    width: '100%',
  },
  floatingGlassClip: {
    flex: 1,
    overflow: 'hidden',
    borderWidth: 1,
  },
  topHairline: {
    position: 'absolute',
    top: 0,
    left: 26,
    right: 26,
    height: StyleSheet.hairlineWidth,
  },
  tabRow: {
    flex: 1,
    padding: BAR_PAD,
  },
  tabsInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  slidingIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 0,
    borderWidth: 1,
    overflow: 'hidden',
  },
  tabPressable: {
    flex: 1,
    height: '100%',
    zIndex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    paddingHorizontal: 2,
  },
  iconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveDotPos: {
    position: 'absolute',
    top: -3,
    right: -8,
  },
  tabLabel: {
    letterSpacing: 0.05,
  },
});