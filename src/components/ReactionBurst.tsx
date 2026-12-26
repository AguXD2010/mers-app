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
              borderColor: activeColor,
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
                  backgroundColor: activeColor,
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
            color={active ? activeColor : inactiveColor}
          />
        </Animated.View>
      </View>

      {count !== undefined || label ? (
        <Text
          style={[
            styles.label,
            { color: labelColor ?? (active ? activeColor : inactiveColor) },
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