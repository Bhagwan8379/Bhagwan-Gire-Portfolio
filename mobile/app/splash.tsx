import React, { useEffect } from 'react';
import { StyleSheet, View, Text, Dimensions, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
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

const { width } = Dimensions.get('window');

export default function Splash() {
  const router = useRouter();
  const dispatch = useDispatch();
  const theme = useAppTheme();

  // Animation values
  const logoScale = useSharedValue(0);
  const logoRotate = useSharedValue(0);
  const glowOpacity = useSharedValue(0);
  const textOpacity = useSharedValue(0);
  const textTranslateY = useSharedValue(20);
  const screenScale = useSharedValue(1);
  const screenOpacity = useSharedValue(1);

  useEffect(() => {
    let chimeSound: Audio.Sound | null = null;
    let transitionTimer: any = null;
    let redirectTimer: any = null;

    // Hydrate state from SecureStore to verify session and trigger root layout redirect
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
        screenScale.value = withTiming(1.05, { duration: 600 });
        screenOpacity.value = withTiming(0, { duration: 600 });

        redirectTimer = setTimeout(() => {
          router.replace('/(tabs)');
        }, 600);
      }, 2600); // Keep splash screen visible for 2.6 seconds after sound starts playing
    };

    const initSplash = async () => {
      // 1. Trigger sequential animations
      logoScale.value = withSpring(1, { damping: 10, stiffness: 80 });
      logoRotate.value = withSequence(
        withTiming(0.2, { duration: 400 }),
        withSpring(0, { damping: 8, stiffness: 100 })
      );

      glowOpacity.value = withDelay(
        300,
        withRepeat(
          withSequence(
            withTiming(0.6, { duration: 1500 }),
            withTiming(0.2, { duration: 1500 })
          ),
          -1,
          true
        )
      );

      textOpacity.value = withDelay(600, withTiming(1, { duration: 800 }));
      textTranslateY.value = withDelay(600, withSpring(0, { damping: 12 }));

      // 2. Play the welcome chime sound first
      try {
        const { sound } = await Audio.Sound.createAsync(
          require('../assets/welcome.wav')
        );
        chimeSound = sound;
        await chimeSound.playAsync();
      } catch (err) {
        console.warn('Failed to load welcome chime sound', err);
      }

      // 3. Hydrate session in parallel/sequence
      await hydrateReduxSession();

      // 4. Start transition timing only after sound is successfully loaded and started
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
  }, []);

  const logoAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: logoScale.value },
        { rotate: `${logoRotate.value * 360}deg` },
      ],
    };
  });

  const glowAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: glowOpacity.value,
    };
  });

  const textAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: textOpacity.value,
      transform: [{ translateY: textTranslateY.value }],
    };
  });

  const screenAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: screenScale.value }],
      opacity: screenOpacity.value,
    };
  });

  return (
    <Animated.View style={[styles.container, { backgroundColor: theme.background }, screenAnimatedStyle]}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      
      {/* Background radial elements */}
      <View style={[styles.radialGlow1, { backgroundColor: theme.primaryGlow }]} />
      <View style={[styles.radialGlow2, { backgroundColor: theme.dark ? 'rgba(99, 102, 241, 0.02)' : 'rgba(139, 92, 246, 0.04)' }]} />

      <View style={styles.logoContainer}>
        {/* Glowing Halo */}
        <Animated.View style={[styles.haloGlow, { backgroundColor: theme.primaryGlow }, glowAnimatedStyle]} />
        
        {/* Premium "BG" Monogram Shield */}
        <Animated.View style={[
          styles.logoShield,
          {
            borderColor: theme.primary,
            shadowColor: theme.primary,
            backgroundColor: theme.dark ? '#111115' : '#FFFFFF',
          },
          logoAnimatedStyle
        ]}>
          <Text style={[styles.monogram, { color: theme.text }]}>BG</Text>
        </Animated.View>
      </View>

      {/* Luxury Typography */}
      <Animated.View style={[styles.textWrapper, textAnimatedStyle]}>
        <Text style={[styles.subtitle, { color: theme.primary }]}>Super Admin Panel</Text>
        <Text style={[styles.title, { color: theme.text }]}>Welcome Admin</Text>
        <View style={[styles.divider, { backgroundColor: theme.primary }]} />
        <Text style={[styles.status, { color: theme.textMuted }]}>Initializing secure session...</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radialGlow1: {
    position: 'absolute',
    width: width * 1.5,
    height: width * 1.5,
    borderRadius: (width * 1.5) / 2,
    top: -width * 0.4,
  },
  radialGlow2: {
    position: 'absolute',
    width: width * 1.2,
    height: width * 1.2,
    borderRadius: (width * 1.2) / 2,
    bottom: -width * 0.3,
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    position: 'relative',
  },
  haloGlow: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    filter: Platform.OS === 'ios' ? 'blur(20px)' : undefined,
  },
  logoShield: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#111115',
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  monogram: {
    fontSize: 42,
    fontWeight: '800',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    letterSpacing: 2,
  },
  textWrapper: {
    alignItems: 'center',
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 3,
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 1,
  },
  divider: {
    width: 32,
    height: 2,
    marginVertical: 16,
    borderRadius: 1,
  },
  status: {
    fontSize: 13,
    fontWeight: '400',
    letterSpacing: 0.5,
  },
});
