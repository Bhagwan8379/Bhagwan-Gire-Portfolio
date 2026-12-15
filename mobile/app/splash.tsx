import React, { useEffect } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  Easing,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  withTiming,
  withSequence,
  withRepeat,
} from 'react-native-reanimated';
import { Audio } from 'expo-av';
import { StatusBar } from 'expo-status-bar';
import { useDispatch } from 'react-redux';
import { setAdmin } from '../redux/slices/authSlice';
import * as SecureStore from '../utils/storage';
import { useAppTheme } from '../theme/useTheme';
import { StudioBackground } from '../components/studio-background';
import { StudioCrest } from '../components/studio-crest';

export default function Splash() {
  const router = useRouter();
  const dispatch = useDispatch();
  const theme = useAppTheme();

  const logoScale = useSharedValue(0.6);
  const logoOpacity = useSharedValue(0);
  const glowOpacity = useSharedValue(0);
  const textOpacity = useSharedValue(0);
  const textTranslateY = useSharedValue(22);
  const barProgress = useSharedValue(-1);
  const screenScale = useSharedValue(1);
  const screenOpacity = useSharedValue(1);

  useEffect(() => {
    let chimeSound: Audio.Sound | null = null;
    let transitionTimer: ReturnType<typeof setTimeout> | null = null;
    let redirectTimer: ReturnType<typeof setTimeout> | null = null;

    const hydrateReduxSession = async () => {
      try {
        const adminUserStr = await SecureStore.getItemAsync('AdminUser');
        if (adminUserStr) {
          dispatch(setAdmin(JSON.parse(adminUserStr)));
        }
      } catch (e) {
        console.error('Failed to hydrate credentials in splash screen', e);
      }
    };

    const startTransition = () => {
      transitionTimer = setTimeout(() => {
        screenScale.value = withTiming(1.04, { duration: 550 });
        screenOpacity.value = withTiming(0, { duration: 550 });

        redirectTimer = setTimeout(() => {
          router.replace('/(tabs)');
        }, 550);
      }, 2400);
    };

    const initSplash = async () => {
      logoScale.value = withSpring(1, { damping: 12, stiffness: 110 });
      logoOpacity.value = withTiming(1, { duration: 500 });

      glowOpacity.value = withDelay(
        250,
        withRepeat(
          withSequence(
            withTiming(0.65, { duration: 1400 }),
            withTiming(0.2, { duration: 1400 })
          ),
          -1,
          true
        )
      );

      textOpacity.value = withDelay(450, withTiming(1, { duration: 650 }));
      textTranslateY.value = withDelay(450, withSpring(0, { damping: 14 }));

      barProgress.value = withRepeat(
        withTiming(1.2, { duration: 1300, easing: Easing.inOut(Easing.cubic) }),
        -1,
        false
      );

      try {
        const { sound } = await Audio.Sound.createAsync(
          require('../assets/welcome.wav')
        );
        chimeSound = sound;
        await chimeSound.playAsync();
      } catch (err) {
        console.warn('Failed to load welcome chime sound', err);
      }

      await hydrateReduxSession();
      startTransition();
    };

    initSplash();

    return () => {
      if (transitionTimer) clearTimeout(transitionTimer);
      if (redirectTimer) clearTimeout(redirectTimer);
      if (chimeSound) {
        chimeSound.unloadAsync();
      }
    };
  }, [barProgress, dispatch, glowOpacity, logoOpacity, logoScale, router, screenOpacity, screenScale, textOpacity, textTranslateY]);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const glowAnimatedStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const textAnimatedStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateY: textTranslateY.value }],
  }));

  const barAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: barProgress.value * 140 }],
  }));

  const screenAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: screenScale.value }],
    opacity: screenOpacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.container,
        { backgroundColor: theme.background },
        screenAnimatedStyle,
      ]}
    >
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <StudioBackground />

      <View style={styles.logoContainer}>
        <Animated.View
          style={[
            styles.haloGlow,
            { backgroundColor: theme.primaryGlow },
            glowAnimatedStyle,
          ]}
        />
        <Animated.View style={logoAnimatedStyle}>
          <StudioCrest size={114} orbitSpeedMs={5000} />
        </Animated.View>
      </View>

      <Animated.View style={[styles.textWrapper, textAnimatedStyle]}>
        <View
          style={[
            styles.pillTag,
            {
              backgroundColor: theme.card,
              borderColor: theme.cardBorder,
            },
          ]}
        >
          <View style={[styles.pillDot, { backgroundColor: theme.primary }]} />
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            STUDIO ADMIN PANEL
          </Text>
        </View>

        <Text style={[styles.title, { color: theme.text }]}>Welcome, Bhagwan</Text>

        <View
          style={[
            styles.progressTrack,
            { backgroundColor: theme.divider },
          ]}
        >
          <Animated.View
            style={[
              styles.progressSweep,
              { backgroundColor: theme.primary },
              barAnimatedStyle,
            ]}
          />
        </View>

        <Text style={[styles.status, { color: theme.textMuted }]}>
          Initializing studio workspace...
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 34,
    position: 'relative',
  },
  haloGlow: {
    position: 'absolute',
    width: 176,
    height: 176,
    borderRadius: 88,
  },
  textWrapper: {
    alignItems: 'center',
  },
  pillTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 16,
  },
  pillDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  subtitle: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.8,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 22,
  },
  progressTrack: {
    width: 150,
    height: 3,
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 14,
  },
  progressSweep: {
    width: 68,
    height: 3,
    borderRadius: 999,
  },
  status: {
    fontSize: 13,
    fontWeight: '500',
  },
});
