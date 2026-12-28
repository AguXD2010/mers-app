import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  LayoutChangeEvent,
  PanResponder,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { withAlpha } from './MersMotion';

export type FontScaleSliderStep = {
  value: number;
  label: string;
};

type Props = {
  value: number;
  onChange: (scale: number) => void;
  steps: FontScaleSliderStep[];
  accentColor: string;
  trackColor: string;
  textColor: string;
  mutedColor: string;
  previewText: string;
};

const THUMB_SIZE = 26;

function findClosestIndex(steps: FontScaleSliderStep[], value: number): number {
  let best = 0;
  let bestDiff = Number.POSITIVE_INFINITY;
  steps.forEach((step, idx) => {
    const diff = Math.abs(step.value - value);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = idx;
    }
  });
  return best;
}

export function AnimatedFontSizeSlider({
  value,
  onChange,
  steps,
  accentColor,
  trackColor,
  textColor,
  mutedColor,
  previewText,
}: Props) {
  const [trackWidth, setTrackWidth] = useState(0);
  const safeSteps = steps.length > 0 ? steps : [{ value: 1, label: 'Normal' }];
  const closestIndex = findClosestIndex(safeSteps, value);
  const maxIdx = Math.max(safeSteps.length - 1, 1);

  const [progress] = useState(() => new Animated.Value(closestIndex / maxIdx));
  const [thumbScale] = useState(() => new Animated.Value(1));
  const [haloScale] = useState(() => new Animated.Value(0.6));
  const [badgeOpacity] = useState(() => new Animated.Value(0));

  const stateRef = useRef({
    steps: safeSteps,
    value,
    onChange,
    trackWidth: 0,
    startX: 0,
    dragging: false,
    lastIdx: closestIndex,
  });

  useEffect(() => {
    stateRef.current.steps = safeSteps;
    stateRef.current.value = value;
    stateRef.current.onChange = onChange;
  }, [onChange, safeSteps, value]);

  useEffect(() => {
    if (stateRef.current.dragging) return;
    stateRef.current.lastIdx = closestIndex;
    Animated.spring(progress, {
      toValue: closestIndex / maxIdx,
      damping: 18,
      stiffness: 200,
      useNativeDriver: false,
    }).start();
  }, [closestIndex, maxIdx, progress]);

  const [panResponder] = useState(() => {
    const applyAtX = (x: number, snap: boolean) => {
      const s = stateRef.current;
      if (s.trackWidth <= 0) return;

      const stepCount = Math.max(s.steps.length - 1, 1);
      const usable = Math.max(s.trackWidth - THUMB_SIZE, 1);
      const clamped = Math.max(0, Math.min(usable, x - THUMB_SIZE / 2));
      const ratio = clamped / usable;
      const idx = Math.round(ratio * stepCount);

      if (idx !== s.lastIdx) {
        s.lastIdx = idx;
        if (Platform.OS !== 'web') {
          Haptics.selectionAsync().catch(() => undefined);
        }
      }

      if (snap) {
        Animated.spring(progress, {
          toValue: idx / stepCount,
          damping: 16,
          stiffness: 240,
          useNativeDriver: false,
        }).start();
      } else {
        progress.setValue(ratio);
      }

      const nextScale = s.steps[idx]?.value ?? s.value;
      if (nextScale !== s.value) {
        s.value = nextScale;
        s.onChange(nextScale);
      }
    };

    const finishDrag = (dx: number) => {
      applyAtX(stateRef.current.startX + dx, true);
      stateRef.current.dragging = false;
      Animated.parallel([
        Animated.spring(thumbScale, {
          toValue: 1,
          damping: 16,
          stiffness: 220,
          useNativeDriver: true,
        }),
        Animated.timing(haloScale, {
          toValue: 0.6,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(badgeOpacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    };

    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        const rawX = e.nativeEvent.locationX;
        stateRef.current.startX = Number.isFinite(rawX) ? rawX : 0;
        stateRef.current.dragging = true;
        Animated.parallel([
          Animated.spring(thumbScale, {
            toValue: 1.22,
            damping: 13,
            stiffness: 260,
            useNativeDriver: true,
          }),
          Animated.spring(haloScale, {
            toValue: 1.75,
            damping: 14,
            stiffness: 220,
            useNativeDriver: true,
          }),
          Animated.timing(badgeOpacity, {
            toValue: 1,
            duration: 140,
            useNativeDriver: true,
          }),
        ]).start();
        applyAtX(stateRef.current.startX, false);
      },
      onPanResponderMove: (_, gs) => {
        applyAtX(stateRef.current.startX + gs.dx, false);
      },
      onPanResponderRelease: (_, gs) => finishDrag(gs.dx),
      onPanResponderTerminate: (_, gs) => finishDrag(gs.dx),
    });
  });

  const onTrackLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    stateRef.current.trackWidth = w;
    setTrackWidth(w);
  };

  const activeStep = safeSteps[closestIndex] ?? safeSteps[0];
  const usableWidth = Math.max(trackWidth - THUMB_SIZE, 0);
  const fillWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });
  const thumbLeft = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, usableWidth],
  });

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <Text style={[styles.smallA, { color: mutedColor }]}>A</Text>
        <Text style={[styles.currentLabel, { color: accentColor }]}>
          {activeStep.label} · {Math.round(activeStep.value * 100)}%
        </Text>
        <Text style={[styles.bigA, { color: textColor }]}>A</Text>
      </View>

      <Animated.View style={[styles.badgeRow, { opacity: badgeOpacity }]}>
        <View
          style={[
            styles.badgePill,
            {
              backgroundColor: withAlpha(accentColor, 0.16),
              borderColor: withAlpha(accentColor, 0.35),
            },
          ]}
        >
          <Text style={[styles.badgeText, { color: accentColor }]}>
            {activeStep.label}
          </Text>
        </View>
      </Animated.View>

      <View
        onLayout={onTrackLayout}
        style={styles.touchArea}
        {...panResponder.panHandlers}
      >
        <View
          pointerEvents="none"
          style={[styles.track, { backgroundColor: trackColor }]}
        >
          <Animated.View
            style={[
              styles.fill,
              { backgroundColor: accentColor, width: fillWidth },
            ]}
          />
        </View>

        <View pointerEvents="none" style={styles.ticksRow}>
          {safeSteps.map((step) => (
            <View
              key={step.value}
              style={[
                styles.tick,
                {
                  backgroundColor:
                    step.value <= activeStep.value ? accentColor : trackColor,
                },
              ]}
            />
          ))}
        </View>

        <Animated.View
          pointerEvents="none"
          style={[styles.thumbPos, { left: thumbLeft }]}
        >
          <Animated.View
            style={[
              styles.thumbHalo,
              {
                backgroundColor: withAlpha(accentColor, 0.24),
                opacity: badgeOpacity,
                transform: [{ scale: haloScale }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.thumb,
              {
                backgroundColor: accentColor,
                transform: [{ scale: thumbScale }],
              },
            ]}
          />
        </Animated.View>
      </View>

      <Text
        style={[
          styles.preview,
          {
            color: textColor,
            fontSize: Math.round(14 * activeStep.value),
            lineHeight: Math.round(20 * activeStep.value),
          },
        ]}
      >
        {previewText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  smallA: { fontSize: 13, fontWeight: '700' },
  bigA: { fontSize: 27, fontWeight: '800' },
  currentLabel: { fontSize: 13, fontWeight: '800' },
  badgeRow: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 24,
  },
  badgePill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  touchArea: {
    height: 44,
    justifyContent: 'center',
    position: 'relative',
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginHorizontal: THUMB_SIZE / 2,
  },
  fill: { height: '100%', borderRadius: 3 },
  ticksRow: {
    position: 'absolute',
    left: THUMB_SIZE / 2,
    right: THUMB_SIZE / 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tick: { width: 6, height: 6, borderRadius: 3 },
  thumbPos: {
    position: 'absolute',
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbHalo: {
    position: 'absolute',
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  preview: {
    marginTop: 4,
    fontWeight: '500',
  },
});