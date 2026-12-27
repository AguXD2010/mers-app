import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

export const FLOATING_TAB_BASE_HEIGHT = 62;

export function getFloatingTabClearance(
  bottomInset: number,
  scSpace: (n: number) => number
): number {
  return (
    Math.max(bottomInset, 10) +
    Math.round(scSpace(FLOATING_TAB_BASE_HEIGHT)) +
    Math.round(scSpace(24))
  );
}

function parseColorToRgb(color?: string): [number, number, number] | null {
  if (!color) return null;
  const trimmed = color.trim();

  if (trimmed.startsWith('#')) {
    const hex = trimmed.slice(1);
    if (hex.length === 3) {
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      return Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) ? null : [r, g, b];
    }
    if (hex.length === 6 || hex.length === 8) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      return Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) ? null : [r, g, b];
    }
  }

  const rgbMatch = trimmed.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (rgbMatch) {
    return [
      Math.min(255, Math.max(0, Math.round(Number(rgbMatch[1])))),
      Math.min(255, Math.max(0, Math.round(Number(rgbMatch[2])))),
      Math.min(255, Math.max(0, Math.round(Number(rgbMatch[3])))),
    ];
  }

  return null;
}

export function isDarkColor(color?: string): boolean {
  const rgb = parseColorToRgb(color);
  if (!rgb) return true;
  const [r, g, b] = rgb;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.55;
}

export function withAlpha(color: string, alpha: number): string {
  const clamped = Math.min(1, Math.max(0, alpha));
  const rgb = parseColorToRgb(color);
  if (!rgb) return color;
  const [r, g, b] = rgb;
  return `rgba(${r}, ${g}, ${b}, ${clamped})`;
}

const OUTER_STYLE_KEYS = new Set<string>([
  'flex',
  'flexGrow',
  'flexShrink',
  'flexBasis',
  'width',
  'minWidth',
  'maxWidth',
  'alignSelf',
  'margin',
  'marginTop',
  'marginBottom',
  'marginLeft',
  'marginRight',
  'marginHorizontal',
  'marginVertical',
  'position',
  'top',
  'bottom',
  'left',
  'right',
  'zIndex',
]);

export function FadeSlideIn({
  children,
  delay = 0,
  distance = 16,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  distance?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: 520,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [delay, progress]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [distance, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export function ScalePressable({
  children,
  onPress,
  style,
  scaleTo = 0.96,
  hitSlop,
  disabled,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
  hitSlop?: number;
  disabled?: boolean;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (value: number) => {
    Animated.spring(scale, {
      toValue: value,
      friction: 6,
      tension: 190,
      useNativeDriver: true,
    }).start();
  };

  const flat = (StyleSheet.flatten(style) ?? {}) as Record<string, unknown>;
  const outerStyle: Record<string, unknown> = {};
  const innerStyle: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(flat)) {
    if (OUTER_STYLE_KEYS.has(key)) {
      outerStyle[key] = value;
    } else {
      innerStyle[key] = value;
    }
  }

  const shouldFillOuter =
    outerStyle.width !== undefined ||
    outerStyle.flex !== undefined ||
    outerStyle.flexGrow !== undefined ||
    outerStyle.flexBasis !== undefined;

  if (shouldFillOuter) {
    innerStyle.width = '100%';
  }
  if (outerStyle.flex !== undefined || outerStyle.flexGrow !== undefined) {
    innerStyle.flexGrow = 1;
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={hitSlop}
      style={outerStyle as unknown as ViewStyle}
      onPressIn={() => animateTo(scaleTo)}
      onPressOut={() => animateTo(1)}
    >
      <Animated.View style={[innerStyle as unknown as ViewStyle, { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

export function PulseDot({
  color,
  size = 8,
  active = true,
}: {
  color: string;
  size?: number;
  active?: boolean;
}) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!active) {
      pulse.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1200,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [active, pulse]);

  return (
    <View style={{ width: size * 2, height: size * 2, alignItems: 'center', justifyContent: 'center' }}>
      {active ? (
        <Animated.View
          style={{
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size,
            backgroundColor: color,
            opacity: pulse.interpolate({
              inputRange: [0, 1],
              outputRange: [0.65, 0],
            }),
            transform: [
              {
                scale: pulse.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 2.3],
                }),
              },
            ],
          }}
        />
      ) : null}
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

export function FloatingOrb({
  color,
  size = 160,
  duration = 5600,
  style,
}: {
  color: string;
  size?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const drift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(drift, {
          toValue: 1,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(drift, {
          toValue: 0,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [drift, duration]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        style,
        {
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          transform: [
            {
              translateY: drift.interpolate({
                inputRange: [0, 1],
                outputRange: [-8, 12],
              }),
            },
            {
              scale: drift.interpolate({
                inputRange: [0, 1],
                outputRange: [0.94, 1.08],
              }),
            },
          ],
        },
      ]}
    />
  );
}

export function GlassAmbientOrbs({
  primary,
  secondary,
  glow,
}: {
  primary: string;
  secondary: string;
  glow?: string;
}) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <FloatingOrb
        color={withAlpha(primary, 0.045)}
        size={260}
        duration={7800}
        style={{ top: -70, left: -90 }}
      />
      <FloatingOrb
        color={withAlpha(secondary, 0.04)}
        size={240}
        duration={6800}
        style={{ top: 260, right: -100 }}
      />
      <FloatingOrb
        color={glow ? withAlpha(glow, 0.055) : withAlpha(primary, 0.035)}
        size={280}
        duration={8600}
        style={{ bottom: 60, left: -70 }}
      />
    </View>
  );
}

export function GlassCard({
  children,
  style,
  contentStyle,
  surfaceColor = '#161618',
  borderColor,
  gradientColors,
  intensity = 32,
  radius = 18,
  isDark = true,
  showSheen = true,
  blur = true,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  surfaceColor?: string;
  borderColor?: string;
  gradientColors?: readonly [string, string, ...string[]];
  intensity?: number;
  radius?: number;
  isDark?: boolean;
  showSheen?: boolean;
  blur?: boolean;
}) {
  const resolvedBorder =
    borderColor ?? withAlpha(isDark ? '#FFFFFF' : '#18181B', isDark ? 0.14 : 0.12);
  const tintBg = gradientColors
    ? 'transparent'
    : withAlpha(surfaceColor, isDark ? 0.62 : 0.84);

  return (
    <View
      style={[
        Platform.OS === 'ios' && {
          shadowColor: '#000000',
          shadowOpacity: isDark ? 0.3 : 0.09,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
        },
        { borderRadius: radius },
        style,
      ]}
    >
      <View
        style={[
          styles.glassClip,
          {
            borderRadius: radius,
            borderColor: resolvedBorder,
          },
        ]}
      >
        {blur ? (
          <BlurView
            intensity={intensity}
            tint={isDark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
        ) : null}

        {gradientColors ? (
          <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[StyleSheet.absoluteFill, { opacity: isDark ? 0.92 : 0.96 }]}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: tintBg }]} />
        )}

        {showSheen ? (
          <>
            <LinearGradient
              pointerEvents="none"
              colors={
                isDark
                  ? ['rgba(255,255,255,0.09)', 'rgba(255,255,255,0.02)', 'rgba(255,255,255,0)']
                  : ['rgba(255,255,255,0.55)', 'rgba(255,255,255,0.14)', 'rgba(255,255,255,0)']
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
                    ? 'rgba(255,255,255,0.18)'
                    : 'rgba(255,255,255,0.82)',
                  left: Math.min(radius, 18),
                  right: Math.min(radius, 18),
                },
              ]}
            />
          </>
        ) : null}

        <View style={contentStyle}>{children}</View>
      </View>
    </View>
  );
}

export function GlassSheet({
  children,
  surfaceColor = '#161618',
  borderColor,
  intensity = 52,
  radius = 28,
  isDark = true,
  bottomOffset = 16,
  style,
  contentStyle,
}: {
  children: React.ReactNode;
  surfaceColor?: string;
  borderColor?: string;
  intensity?: number;
  radius?: number;
  isDark?: boolean;
  bottomOffset?: number;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  return (
    <GlassCard
      surfaceColor={withAlpha(surfaceColor, isDark ? 0.84 : 0.92)}
      borderColor={
        borderColor ?? withAlpha(isDark ? '#FFFFFF' : '#18181B', isDark ? 0.18 : 0.14)
      }
      intensity={intensity}
      radius={radius}
      isDark={isDark}
      style={[
        styles.sheetOuter,
        { marginBottom: bottomOffset },
        style,
      ]}
      contentStyle={[styles.sheetContent, contentStyle]}
    >
      {children}
    </GlassCard>
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'M';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function BrandAvatar({
  name,
  uri,
  size = 56,
  accentColor = '#3F3F46',
  ringColor = '#A1A1AA',
}: {
  name: string;
  uri?: string | null;
  size?: number;
  accentColor?: string;
  ringColor?: string;
}) {
  const inner = Math.max(size - 6, 20);
  const initialsColor = isDarkColor(accentColor) ? '#F5F5F6' : '#111113';

  return (
    <LinearGradient
      colors={[ringColor, accentColor]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.avatarRing,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={{
            width: inner,
            height: inner,
            borderRadius: inner / 2,
            backgroundColor: '#18181A',
          }}
        />
      ) : (
        <View
          style={[
            styles.avatarFallback,
            {
              width: inner,
              height: inner,
              borderRadius: inner / 2,
              backgroundColor: accentColor,
            },
          ]}
        >
          <Text
            style={[
              styles.avatarInitials,
              { fontSize: Math.round(size * 0.32), color: initialsColor },
            ]}
          >
            {getInitials(name)}
          </Text>
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  glassClip: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  glassHairline: {
    position: 'absolute',
    top: 0,
    height: StyleSheet.hairlineWidth,
  },
  sheetOuter: {
    marginHorizontal: 14,
  },
  sheetContent: {
    padding: 20,
    gap: 12,
  },
  avatarRing: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 3,
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontWeight: '800',
  },
});