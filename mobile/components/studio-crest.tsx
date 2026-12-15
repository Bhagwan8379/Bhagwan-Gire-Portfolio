import React, { useEffect } from 'react';
import { StyleSheet, View, Text, Platform } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useAppTheme } from '../theme/useTheme';

interface StudioCrestProps {
  size?: number;
  orbitSpeedMs?: number;
  label?: string;
}

/**
 * Circular "BG" Studio Emblem with orbiting #FC4778 coral satellite dot.
 */
export function StudioCrest({
  size = 44,
  orbitSpeedMs = 7000,
  label = 'BG',
}: StudioCrestProps) {
  const theme = useAppTheme();
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: orbitSpeedMs, easing: Easing.linear }),
      -1,
      false
    );
  }, [orbitSpeedMs, rotation]);

  const orbitStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const dotSize = Math.max(6, Math.round(size * 0.16));
  const fontSize = Math.max(12, Math.round(size * 0.34));

  return (
    <View
      style={[
        styles.wrapper,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: theme.dark ? 'rgba(255,255,255,0.22)' : 'rgba(20,20,20,0.22)',
          backgroundColor: theme.dark ? '#141518' : '#FFFFFF',
        },
      ]}
    >
      <Text
        style={[
          styles.monogram,
          {
            fontSize,
            color: theme.text,
          },
        ]}
      >
        {label}
      </Text>

      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFillObject, styles.orbitLayer, orbitStyle]}
      >
        <View
          style={[
            styles.satelliteDot,
            {
              width: dotSize,
              height: dotSize,
              borderRadius: dotSize / 2,
              backgroundColor: theme.primary,
              top: -dotSize / 2,
            },
          ]}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  monogram: {
    fontWeight: '800',
    letterSpacing: 0.6,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif-medium',
  },
  orbitLayer: {
    alignItems: 'center',
  },
  satelliteDot: {
    position: 'absolute',
    shadowColor: '#FC4778',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 4,
  },
});
