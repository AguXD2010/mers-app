import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  LayoutChangeEvent,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useMers } from '../context/MersContext';
import type { LanguageCode } from '../i18n/translations';
import { isDarkColor, withAlpha } from './MersMotion';

export const FONT_SCALE_MIN = 1.0;
export const FONT_SCALE_MAX = 1.85;

export interface FontScaleStop {
  value: number;
  labels: Record<LanguageCode, string>;
}

export const FONT_SCALE_STOPS: FontScaleStop[] = [
  {
    value: 1.0,
    labels: { es: 'Normal', en: 'Normal', pt: 'Normal', fr: 'Normal' },
  },
  {
    value: 1.18,
    labels: { es: 'Grande', en: 'Large', pt: 'Grande', fr: 'Grand' },
  },
  {
    value: 1.38,
    labels: {
      es: 'Muy grande',
      en: 'X-Large',
      pt: 'Muito gde',
      fr: 'Très grand',
    },
  },
  {
    value: 1.6,
    labels: { es: 'Enorme', en: 'Huge', pt: 'Enorme', fr: 'Énorme' },
  },
  {
    value: 1.85,
    labels: {
      es: 'Hipergrande',
      en: 'Hyper',
      pt: 'Hipergrande',
      fr: 'Hypergrand',
    },
  },
];

const PREVIEW_COPY: Record<LanguageCode, string> = {
  es: 'Ejemplo de tamaño de letra',
  en: 'Sample text size preview',
  pt: 'Exemplo de tamanho da letra',
  fr: 'Aperçu de la taille du texte',
};

function clampScale(val: number): number {
  return Math.max(FONT_SCALE_MIN, Math.min(FONT_SCALE_MAX, val));
}

function getStopLabel(val: number, lang: LanguageCode): string {
  let closest = FONT_SCALE_STOPS[0];
  let bestDist = Math.abs(val - closest.value);
  for (const stop of FONT_SCALE_STOPS) {
    const dist = Math.abs(val - stop.value);
    if (dist < bestDist) {
      closest = stop;
      bestDist = dist;
    }
  }
  return closest.labels[lang];
}

function snapIfClose(val: number): number {
  for (const stop of FONT_SCALE_STOPS) {
    if (Math.abs(val - stop.value) <= 0.045) return stop.value;
  }
  return Math.round(val * 100) / 100;
}

const THUMB_SIZE = 28;

export function AnimatedFontSlider({
  value,
  onChange,
}: {
  value: number;
  onChange: (nextScale: number) => void;
}) {
  const { theme, language } = useMers();
  const isDark = isDarkColor(theme.bg);

  const [trackWidth, setTrackWidth] = useState(0);
  const [draftVal, setDraftVal] = useState(clampScale(value));
  const [dragging, setDragging] = useState(false);

  const trackWidthRef = useRef(0);
  const startRatioRef = useRef(0);
  const currentValRef = useRef(clampScale(value));
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const thumbScale = useRef(new Animated.Value(1)).current;
  const badgeOpacity = useRef(new Animated.Value(0)).current;
  const badgeShiftY = useRef(new Animated.Value(6)).current;
  const haloAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!dragging) {
      const safe = clampScale(value);
      setDraftVal(safe);
      currentValRef.current = safe;
    }
  }, [value, dragging]);

  useEffect(() => {
    const isHyper = draftVal >= 1.78;
    if (!isHyper && !dragging) {
      haloAnim.stopAnimation();
      haloAnim.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(haloAnim, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(haloAnim, {
          toValue: 0,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [draftVal, dragging, haloAnim]);

  const setDragVisual = (active: boolean) => {
    setDragging(active);
    Animated.parallel([
      Animated.spring(thumbScale, {
        toValue: active ? 1.24 : 1,
        damping: 14,
        stiffness: 260,
        useNativeDriver: true,
      }),
      Animated.timing(badgeOpacity, {
        toValue: active ? 1 : 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.spring(badgeShiftY, {
        toValue: active ? -4 : 6,
        damping: 16,
        stiffness: 220,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (evt) => {
        const w = trackWidthRef.current;
        if (w <= 0) return;
        const ratio = Math.max(0, Math.min(1, evt.nativeEvent.locationX / w));
        startRatioRef.current = ratio;
        const nextVal = clampScale(
          FONT_SCALE_MIN + ratio * (FONT_SCALE_MAX - FONT_SCALE_MIN)
        );
        currentValRef.current = nextVal;
        setDraftVal(nextVal);
        setDragVisual(true);
      },
      onPanResponderMove: (_, g) => {
        const w = trackWidthRef.current;
        if (w <= 0) return;
        const ratio = Math.max(0, Math.min(1, startRatioRef.current + g.dx / w));
        const nextVal = clampScale(
          FONT_SCALE_MIN + ratio * (FONT_SCALE_MAX - FONT_SCALE_MIN)
        );
        currentValRef.current = nextVal;
        setDraftVal(nextVal);
      },
      onPanResponderRelease: () => {
        const snapped = snapIfClose(currentValRef.current);
        currentValRef.current = snapped;
        setDraftVal(snapped);
        setDragVisual(false);
        onChangeRef.current(snapped);
      },
      onPanResponderTerminate: () => {
        const snapped = snapIfClose(currentValRef.current);
        setDraftVal(snapped);
        setDragVisual(false);
        onChangeRef.current(snapped);
      },
    })
  ).current;

  const ratio =
    (draftVal - FONT_SCALE_MIN) / (FONT_SCALE_MAX - FONT_SCALE_MIN);
  const fillWidth = trackWidth * ratio;
  const thumbLeft = Math.max(
    0,
    Math.min(trackWidth - THUMB_SIZE, fillWidth - THUMB_SIZE / 2)
  );
  const currentLabel = useMemo(
    () => getStopLabel(draftVal, language),
    [draftVal, language]
  );

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0) {
      trackWidthRef.current = w;
      setTrackWidth(w);
    }
  };

  return (
    <View style={styles.wrap}>
      {/* Vista previa viva del tamaño */}
      <View
        style={[
          styles.previewBox,
          {
            backgroundColor: withAlpha(theme.surfaceAlt, isDark ? 0.45 : 0.65),
            borderColor: theme.goldBorder,
          },
        ]}
      >
        <View style={styles.previewHeader}>
          <Text style={[styles.previewBadge, { color: theme.gold }]}>
            {currentLabel}
          </Text>
          <Text style={[styles.previewPercent, { color: theme.textMuted }]}>
            {Math.round(draftVal * 100)}%
          </Text>
        </View>
        <Text
          numberOfLines={2}
          style={[
            styles.previewSample,
            {
              color: theme.text,
              fontSize: Math.round(14 * draftVal),
              lineHeight: Math.round(19 * draftVal),
            },
          ]}
        >
          {PREVIEW_COPY[language]}
        </Text>
      </View>

      {/* Pista interactiva + tooltip flotante animado */}
      <View style={styles.sliderContainer}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.floatingTooltip,
            {
              left: Math.max(
                0,
                Math.min(Math.max(0, trackWidth - 90), fillWidth - 45)
              ),
              opacity: badgeOpacity,
              backgroundColor: theme.gold,
              transform: [{ translateY: badgeShiftY }],
            },
          ]}
        >
          <Text
            style={[
              styles.tooltipText,
              { color: isDark ? '#0C0C0D' : '#FFFFFF' },
            ]}
          >
            {Math.round(draftVal * 100)}%
          </Text>
        </Animated.View>

        <View
          onLayout={handleLayout}
          {...panResponder.panHandlers}
          style={styles.trackTouchArea}
        >
          <View
            style={[
              styles.trackBase,
              {
                backgroundColor: withAlpha(
                  isDark ? '#FFFFFF' : '#18181B',
                  isDark ? 0.14 : 0.12
                ),
              },
            ]}
          >
            <LinearGradient
              colors={[theme.primary, theme.gold]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={[styles.trackFill, { width: fillWidth }]}
            />
          </View>

          {/* Marcas de parada */}
          {trackWidth > 0
            ? FONT_SCALE_STOPS.map((stop) => {
                const sr =
                  (stop.value - FONT_SCALE_MIN) /
                  (FONT_SCALE_MAX - FONT_SCALE_MIN);
                const passed = draftVal >= stop.value - 0.01;
                return (
                  <View
                    key={String(stop.value)}
                    pointerEvents="none"
                    style={[
                      styles.tickDot,
                      {
                        left: sr * trackWidth - 4,
                        backgroundColor: passed
                          ? theme.gold
                          : theme.borderStrong,
                      },
                    ]}
                  />
                );
              })
            : null}

          {/* Pulso halo + perilla animada */}
          {trackWidth > 0 ? (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.thumbWrap,
                {
                  left: thumbLeft,
                  transform: [{ scale: thumbScale }],
                },
              ]}
            >
              <Animated.View
                style={[
                  styles.thumbHalo,
                  {
                    backgroundColor: theme.gold,
                    opacity: haloAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.18, 0.45],
                    }),
                    transform: [
                      {
                        scale: haloAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [1, 1.55],
                        }),
                      },
                    ],
                  },
                ]}
              />
              <View
                style={[
                  styles.thumbCircle,
                  {
                    backgroundColor: theme.gold,
                    borderColor: isDark ? '#0C0C0D' : '#FFFFFF',
                  },
                ]}
              />
            </Animated.View>
          ) : null}
        </View>
      </View>

      {/* Etiquetas tocables */}
      <View style={styles.stopsRow}>
        {FONT_SCALE_STOPS.map((stop) => {
          const active = Math.abs(draftVal - stop.value) < 0.09;
          return (
            <Pressable
              key={`lbl-${stop.value}`}
              hitSlop={6}
              onPress={() => {
                setDraftVal(stop.value);
                currentValRef.current = stop.value;
                onChange(stop.value);
              }}
              style={styles.stopLabelBtn}
            >
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
                style={[
                  styles.stopLabelText,
                  {
                    color: active ? theme.gold : theme.textMuted,
                    fontWeight: active ? '800' : '600',
                  },
                ]}
              >
                {stop.labels[language]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  previewBox: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 11,
    gap: 4,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewBadge: { fontSize: 12, fontWeight: '800', letterSpacing: 0.4 },
  previewPercent: { fontSize: 11.5, fontWeight: '700' },
  previewSample: { fontWeight: '600' },
  sliderContainer: { paddingTop: 24, paddingBottom: 2, position: 'relative' },
  floatingTooltip: {
    position: 'absolute',
    top: 0,
    width: 90,
    alignItems: 'center',
    borderRadius: 999,
    paddingVertical: 3,
  },
  tooltipText: { fontSize: 11.5, fontWeight: '800' },
  trackTouchArea: {
    height: 36,
    justifyContent: 'center',
    position: 'relative',
  },
  trackBase: {
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
  },
  trackFill: {
    height: '100%',
    borderRadius: 999,
  },
  tickDot: {
    position: 'absolute',
    top: 14,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  thumbWrap: {
    position: 'absolute',
    top: 4,
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbHalo: {
    position: 'absolute',
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
  },
  thumbCircle: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    borderWidth: 3,
  },
  stopsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  stopLabelBtn: { flex: 1, alignItems: 'center' },
  stopLabelText: { fontSize: 10.5 },
});