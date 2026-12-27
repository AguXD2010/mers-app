import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const PARTICLE_ANGLES = [0, 60, 120, 180, 240, 300];

function isGrayscaleColor(color: string): boolean {
  const trimmed = color.trim();
  let r: number | null = null;
  let g: number | null = null;
  let b: number | null = null;

  if (trimmed.startsWith('#')) {
    const hex = trimmed.slice(1);
    if (hex.length === 3) {
      r = parseInt(hex[0] + hex[0], 16);
      g = parseInt(hex[1] + hex[1], 16);
      b = parseInt(hex[2] + hex[2], 16);
    } else if (hex.length === 6 || hex.length === 8) {
      r = parseInt(hex.slice(0, 2), 16);
      g = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
    }
  } else {
    const rgbMatch = trimmed.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
    if (rgbMatch) {
      r = Number(rgbMatch[1]);
      g = Number(rgbMatch[2]);
      b = Number(rgbMatch[3]);
    }
  }

  if (
    r === null ||
    g === null ||
    b === null ||
    Number.isNaN(r) ||
    Number.isNaN(g) ||
    Number.isNaN(b)
  ) {
    return false;
  }

  return Math.max(r, g, b) - Math.min(r, g, b) <= 14;
}

function resolveReactionColor(
  activeIcon: keyof typeof Ionicons.glyphMap,
  activeColor: string
): string {
  if (!isGrayscaleColor(activeColor)) return activeColor;
  const name = String(activeIcon);
  if (name.includes('heart')) return '#EF4444';
  if (name.includes('star')) return '#F59E0B';
  if (name.includes('bookmark')) return '#3B82F6';
  if (name.includes('thumbs-up')) return '#3B82F6';
  if (name.includes('flame')) return '#F97316';
  if (name.includes('sparkles') || name.includes('happy')) return '#F59E0B';
  return activeColor;
}

interface ReactionBurstProps {
  active: boolean;
  onPress: () => void;
  activeIcon: keyof typeof Ionicons.glyphMap;
  inactiveIcon: keyof typeof Ionicons.glyphMap;
  activeColor: string;
  inactiveColor: string;
  size?: number;
  count?: number;
  label?: string;
  labelColor?: string;
  hitSlop?: number;
}

export function ReactionBurst({
  active,
  onPress,
  activeIcon,
  inactiveIcon,
  activeColor,
  inactiveColor,
  size = 22,
  count,
  label,
  labelColor,
  hitSlop = 8,
}: ReactionBurstProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const burst = useRef(new Animated.Value(0)).current;
  const prevActive = useRef(active);
  const resolvedActiveColor = resolveReactionColor(activeIcon, activeColor);

  const runBurst = () => {
    burst.setValue(0);
    scale.setValue(0.75);

    Animated.parallel([
      Animated.sequence([
        Animated.spring(scale, {
          toValue: 1.38,
          friction: 4,
          tension: 260,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          friction: 5,
          tension: 220,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(burst, {
        toValue: 1,
        duration: 460,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  };

  useEffect(() => {
    if (!prevActive.current && active) {
      runBurst();
    }
    prevActive.current = active;
  }, [active]);

  const handlePress = () => {
    if (!active) {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
      }
      runBurst();
    } else {
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 0.82,
          duration: 80,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          friction: 5,
          tension: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
    onPress();
  };

  const ringSize = size + 8;
  const particleRadius = size * 0.95;

  return (
    <Pressable onPress={handlePress} hitSlop={hitSlop} style={styles.row}>
      <View style={[styles.iconBox, { width: ringSize + 6, height: ringSize + 6 }]}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.ring,
            {
              width: ringSize,
              height: ringSize,
              borderRadius: ringSize / 2,
              borderColor: resolvedActiveColor,
              opacity: burst.interpolate({
                inputRange: [0, 0.15, 1],
                outputRange: [0, 0.9, 0],
              }),
              transform: [
                {
                  scale: burst.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.45, 1.85],
                  }),
                },
              ],
            },
          ]}
        />

        {PARTICLE_ANGLES.map((deg) => {
          const rad = (deg * Math.PI) / 180;
          const dx = Math.cos(rad) * particleRadius;
          const dy = Math.sin(rad) * particleRadius;

          return (
            <Animated.View
              key={deg}
              pointerEvents="none"
              style={[
                styles.particle,
                {
                  backgroundColor: resolvedActiveColor,
                  opacity: burst.interpolate({
                    inputRange: [0, 0.1, 0.75, 1],
                    outputRange: [0, 1, 0.85, 0],
                  }),
                  transform: [
                    {
                      translateX: burst.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, dx],
                      }),
                    },
                    {
                      translateY: burst.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, dy],
                      }),
                    },
                    {
                      scale: burst.interpolate({
                        inputRange: [0, 0.45, 1],
                        outputRange: [0.35, 1.15, 0.2],
                      }),
                    },
                  ],
                },
              ]}
            />
          );
        })}

        <Animated.View style={{ transform: [{ scale }] }}>
          <Ionicons
            name={active ? activeIcon : inactiveIcon}
            size={size}
            color={active ? resolvedActiveColor : inactiveColor}
          />
        </Animated.View>
      </View>

      {count !== undefined || label ? (
        <Text
          style={[
            styles.label,
            { color: labelColor ?? (active ? resolvedActiveColor : inactiveColor) },
          ]}
        >
          {label ?? count}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  iconBox: { alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', borderWidth: 2 },
  particle: { position: 'absolute', width: 5, height: 5, borderRadius: 2.5 },
  label: { fontSize: 12.5, fontWeight: '700' },
});