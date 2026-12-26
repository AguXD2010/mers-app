import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface SlideButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  /** Color del reflejo que se desliza al presionar. */
  sheenColor?: string;
  /** Desplazamiento vertical en px al presionar. */
  slideY?: number;
  /** Escala al presionar. */
  pressScale?: number;
}

export function SlideButton({
  style,
  children,
  sheenColor = 'rgba(255,255,255,0.28)',
  slideY = 1.8,
  pressScale = 0.965,
  disabled,
  onLayout,
  onPressIn,
  onPressOut,
  ...rest
}: SlideButtonProps) {
  const [btnWidth, setBtnWidth] = useState(220);

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const sheenProgress = useRef(new Animated.Value(0)).current;

  const sheenWidth = Math.max(46, Math.round(btnWidth * 0.42));

  const sheenX = sheenProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-sheenWidth - 28, btnWidth + 28],
  });

  const sheenOpacity = sheenProgress.interpolate({
    inputRange: [0, 0.14, 0.84, 1],
    outputRange: [0, 0.92, 0.92, 0],
  });

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && Math.abs(w - btnWidth) > 2) {
      setBtnWidth(w);
    }
    onLayout?.(e);
  };

  const handlePressIn: NonNullable<PressableProps['onPressIn']> = (e) => {
    if (!disabled) {
      sheenProgress.stopAnimation();
      sheenProgress.setValue(0);

      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: pressScale,
          speed: 38,
          bounciness: 6,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: slideY,
          speed: 38,
          bounciness: 6,
          useNativeDriver: true,
        }),
        Animated.timing(sheenProgress, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    }
    onPressIn?.(e);
  };

  const handlePressOut: NonNullable<PressableProps['onPressOut']> = (e) => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        stiffness: 320,
        damping: 20,
        mass: 0.72,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        stiffness: 320,
        damping: 20,
        mass: 0.72,
        useNativeDriver: true,
      }),
    ]).start();
    onPressOut?.(e);
  };

  return (
    <AnimatedPressable
      disabled={disabled}
      onLayout={handleLayout}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.buttonClip,
        style,
        disabled ? styles.disabled : null,
        {
          transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
        },
      ]}
      {...rest}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.sheen,
          {
            width: sheenWidth,
            backgroundColor: sheenColor,
            opacity: sheenOpacity,
            transform: [{ translateX: sheenX }, { skewX: '-18deg' }],
          },
        ]}
      />
      {children}
    </AnimatedPressable>
  );
}

export interface SlidingSwitchProps {
  value: boolean;
  onValueChange: (next: boolean) => void;
  activeColor?: string;
  inactiveColor?: string;
  borderColor?: string;
  activeBorderColor?: string;
  thumbColor?: string;
  disabled?: boolean;
  /** Factor de escala opcional (ej. uiScale). */
  scale?: number;
}

export function SlidingSwitch({
  value,
  onValueChange,
  activeColor = '#F59E0B',
  inactiveColor = 'rgba(255,255,255,0.16)',
  borderColor = 'rgba(255,255,255,0.22)',
  activeBorderColor,
  thumbColor = '#FFFFFF',
  disabled = false,
  scale = 1,
}: SlidingSwitchProps) {
  const trackW = Math.round(54 * scale);
  const trackH = Math.round(31 * scale);
  const pad = Math.round(3 * scale);
  const thumbSize = trackH - pad * 2;
  const travel = trackW - thumbSize - pad * 2;

  const slideAnim = useRef(new Animated.Value(value ? 1 : 0)).current;
  const colorAnim = useRef(new Animated.Value(value ? 1 : 0)).current;
  const stretchAnim = useRef(new Animated.Value(0)).current;
  const pressShiftAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: value ? 1 : 0,
        stiffness: 360,
        damping: 26,
        mass: 0.85,
        useNativeDriver: true,
      }),
      Animated.timing(colorAnim, {
        toValue: value ? 1 : 0,
        duration: 210,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
    ]).start();
  }, [value, slideAnim, colorAnim]);

  const handlePressIn = () => {
    if (disabled) return;
    Animated.parallel([
      Animated.spring(stretchAnim, {
        toValue: 1,
        speed: 36,
        bounciness: 5,
        useNativeDriver: true,
      }),
      Animated.spring(pressShiftAnim, {
        toValue: value ? -2.1 * scale : 2.1 * scale,
        speed: 36,
        bounciness: 5,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    Animated.parallel([
      Animated.spring(stretchAnim, {
        toValue: 0,
        stiffness: 320,
        damping: 22,
        mass: 0.75,
        useNativeDriver: true,
      }),
      Animated.spring(pressShiftAnim, {
        toValue: 0,
        stiffness: 320,
        damping: 22,
        mass: 0.75,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const baseTranslateX = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, travel],
  });

  const thumbScaleX = stretchAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.18],
  });

  const thumbScaleY = stretchAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.94],
  });

  const trackBg = colorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [inactiveColor, activeColor],
  });

  const trackBorder = colorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [borderColor, activeBorderColor ?? activeColor],
  });

  return (
    <Pressable
      hitSlop={8}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={() => {
        if (!disabled) onValueChange(!value);
      }}
      style={disabled ? styles.disabled : undefined}
    >
      <Animated.View
        style={[
          styles.track,
          {
            width: trackW,
            height: trackH,
            borderRadius: trackH / 2,
            padding: pad,
            backgroundColor: trackBg,
            borderColor: trackBorder,
          },
        ]}
      >
        <View
          pointerEvents="none"
          style={[
            styles.trackGlassLine,
            { left: Math.round(trackH * 0.35), right: Math.round(trackH * 0.35) },
          ]}
        />
        <Animated.View
          style={[
            styles.thumb,
            {
              width: thumbSize,
              height: thumbSize,
              borderRadius: thumbSize / 2,
              backgroundColor: thumbColor,
              transform: [
                { translateX: Animated.add(baseTranslateX, pressShiftAnim) },
                { scaleX: thumbScaleX },
                { scaleY: thumbScaleY },
              ],
            },
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  buttonClip: {
    overflow: 'hidden',
  },
  sheen: {
    position: 'absolute',
    top: -12,
    bottom: -12,
    left: 0,
  },
  disabled: {
    opacity: 0.5,
  },
  track: {
    justifyContent: 'center',
    borderWidth: 1,
    overflow: 'hidden',
  },
  trackGlassLine: {
    position: 'absolute',
    top: 1,
    height: 1,
    borderRadius: 1,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  thumb: {
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.75)',
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
});