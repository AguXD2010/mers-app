import { router, usePathname } from 'expo-router';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import {
  Animated,
  Easing,
  Keyboard,
  PanResponder,
  Platform,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useMers } from '../context/MersContext';

export const MAIN_TAB_ROUTES = [
  '/',
  '/videos',
  '/biblia',
  '/comunidad',
  '/perfil',
] as const;

interface TabSwipeContextValue {
  lockSwipe: () => void;
  unlockSwipe: () => void;
  /** Propiedades listas para propagar en `ScrollView horizontal` (videos, chips, etc.). */
  carouselLockProps: {
    onTouchStart: () => void;
    onTouchEnd: () => void;
    onTouchCancel: () => void;
    onScrollBeginDrag: () => void;
    onScrollEndDrag: () => void;
    onMomentumScrollEnd: () => void;
  };
}

const NOOP = () => undefined;

const TabSwipeContext = createContext<TabSwipeContextValue>({
  lockSwipe: NOOP,
  unlockSwipe: NOOP,
  carouselLockProps: {
    onTouchStart: NOOP,
    onTouchEnd: NOOP,
    onTouchCancel: NOOP,
    onScrollBeginDrag: NOOP,
    onScrollEndDrag: NOOP,
    onMomentumScrollEnd: NOOP,
  },
});

function getRouteIndex(pathname: string): number {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/index') return 0;
  return MAIN_TAB_ROUTES.findIndex((route) => route === clean);
}

export function TabSwipeWrapper({ children }: { children: React.ReactNode }) {
  const { theme } = useMers();
  const { width: screenWidth } = useWindowDimensions();
  const pathname = usePathname();
  const activeIndexRef = useRef(getRouteIndex(pathname));
  const lockCountRef = useRef(0);
  const keyboardVisibleRef = useRef(false);
  const isNavigatingRef = useRef(false);
  const translateX = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    activeIndexRef.current = getRouteIndex(pathname);
    isNavigatingRef.current = false;
  }, [pathname]);

  useEffect(() => {
    const showEv = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEv = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const s1 = Keyboard.addListener(showEv, () => {
      keyboardVisibleRef.current = true;
    });
    const s2 = Keyboard.addListener(hideEv, () => {
      keyboardVisibleRef.current = false;
    });
    return () => {
      s1.remove();
      s2.remove();
    };
  }, []);

  const lockSwipe = useCallback(() => {
    lockCountRef.current += 1;
  }, []);

  const unlockSwipe = useCallback(() => {
    lockCountRef.current = Math.max(0, lockCountRef.current - 1);
  }, []);

  const resetOffset = useCallback(() => {
    Animated.parallel([
      Animated.spring(translateX, {
        toValue: 0,
        damping: 22,
        stiffness: 240,
        mass: 0.8,
        useNativeDriver: true,
      }),
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 160,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [contentOpacity, translateX]);

  const animateNavigate = useCallback(
    (nextIndex: number, direction: 'next' | 'prev') => {
      isNavigatingRef.current = true;
      const enterFrom = direction === 'next' ? Math.min(48, screenWidth * 0.14) : -Math.min(48, screenWidth * 0.14);

      router.navigate(MAIN_TAB_ROUTES[nextIndex]);
      translateX.setValue(enterFrom);
      contentOpacity.setValue(0.82);

      Animated.parallel([
        Animated.timing(translateX, {
          toValue: 0,
          duration: 210,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(contentOpacity, {
          toValue: 1,
          duration: 190,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start(() => {
        isNavigatingRef.current = false;
      });
    },
    [contentOpacity, screenWidth, translateX]
  );

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, g) => {
        if (lockCountRef.current > 0) return false;
        if (keyboardVisibleRef.current) return false;
        if (activeIndexRef.current < 0) return false;
        if (isNavigatingRef.current) return false;
        return Math.abs(g.dx) > 14 && Math.abs(g.dx) > Math.abs(g.dy) * 1.6;
      },
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => {
        const idx = activeIndexRef.current;
        const atLeftEdge = idx === 0 && g.dx > 0;
        const atRightEdge = idx === MAIN_TAB_ROUTES.length - 1 && g.dx < 0;
        const raw = atLeftEdge || atRightEdge ? g.dx * 0.14 : g.dx * 0.52;
        const clamped = Math.max(-92, Math.min(92, raw));
        translateX.setValue(clamped);
        if (!atLeftEdge && !atRightEdge) {
          const ratio = Math.min(1, Math.abs(clamped) / 140);
          contentOpacity.setValue(1 - ratio * 0.18);
        }
      },
      onPanResponderRelease: (_, g) => {
        const idx = activeIndexRef.current;
        const swipeNext = g.dx < -48 || (g.dx < -22 && g.vx < -0.35);
        const swipePrev = g.dx > 48 || (g.dx > 22 && g.vx > 0.35);

        if (swipeNext && idx >= 0 && idx < MAIN_TAB_ROUTES.length - 1) {
          animateNavigate(idx + 1, 'next');
          return;
        }
        if (swipePrev && idx > 0) {
          animateNavigate(idx - 1, 'prev');
          return;
        }
        resetOffset();
      },
      onPanResponderTerminate: () => {
        resetOffset();
      },
    })
  ).current;

  const ctxValue = useMemo<TabSwipeContextValue>(
    () => ({
      lockSwipe,
      unlockSwipe,
      carouselLockProps: {
        onTouchStart: lockSwipe,
        onTouchEnd: unlockSwipe,
        onTouchCancel: unlockSwipe,
        onScrollBeginDrag: lockSwipe,
        onScrollEndDrag: unlockSwipe,
        onMomentumScrollEnd: unlockSwipe,
      },
    }),
    [lockSwipe, unlockSwipe]
  );

  return (
    <TabSwipeContext.Provider value={ctxValue}>
      <Animated.View
        style={[styles.container, { backgroundColor: theme.bg }]}
        {...panResponder.panHandlers}
      >
        <Animated.View
          style={[
            styles.inner,
            {
              backgroundColor: theme.bg,
              opacity: contentOpacity,
              transform: [{ translateX }],
            },
          ]}
        >
          {children}
        </Animated.View>
      </Animated.View>
    </TabSwipeContext.Provider>
  );
}

export function useTabSwipeLock(): TabSwipeContextValue {
  return useContext(TabSwipeContext);
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1 },
});