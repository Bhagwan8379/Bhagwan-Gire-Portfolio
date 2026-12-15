import React, { useEffect } from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useAppTheme } from '../theme/useTheme';

const { width, height } = Dimensions.get('window');

/**
 * Ambient animated Studio backdrop:
 * Soft drifting coral + secondary aura blobs inspired by Thinking Gods' hero glow.
 */
export function StudioBackground() {
  const theme = useAppTheme();
  const drift1X = useSharedValue(0);
  const drift1Y = useSharedValue(0);
  const drift2X = useSharedValue(0);
  const scale1 = useSharedValue(1);

  useEffect(() => {
    drift1X.value = withRepeat(
      withSequence(
        withTiming(24, { duration: 7000, easing: Easing.inOut(Easing.sin) }),
        withTiming(-16, { duration: 7000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    drift1Y.value = withRepeat(
      withSequence(
        withTiming(-18, { duration: 6000, easing: Easing.inOut(Easing.sin) }),
        withTiming(16, { duration: 6000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    drift2X.value = withRepeat(
      withSequence(
        withTiming(-22, { duration: 8200, easing: Easing.inOut(Easing.sin) }),
        withTiming(20, { duration: 8200, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    scale1.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 5500, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.96, { duration: 5500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, [drift1X, drift1Y, drift2X, scale1]);

  const orb1Style = useAnimatedStyle(() => ({
    transform: [
      { translateX: drift1X.value },
      { translateY: drift1Y.value },
      { scale: scale1.value },
    ],
  }));

  const orb2Style = useAnimatedStyle(() => ({
    transform: [{ translateX: drift2X.value }],
  }));

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      <Animated.View
        style={[
          styles.topOrb,
          {
            backgroundColor: theme.dark
              ? 'rgba(252, 71, 120, 0.11)'
              : 'rgba(252, 71, 120, 0.12)',
          },
          orb1Style,
        ]}
      />
      <Animated.View
        style={[
          styles.bottomOrb,
          {
            backgroundColor: theme.dark
              ? 'rgba(167, 139, 250, 0.08)'
              : 'rgba(43, 43, 43, 0.04)',
          },
          orb2Style,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  topOrb: {
    position: 'absolute',
    width: width * 0.95,
    height: width * 0.95,
    borderRadius: (width * 0.95) / 2,
    top: -width * 0.42,
    right: -width * 0.22,
  },
  bottomOrb: {
    position: 'absolute',
    width: width * 0.9,
    height: width * 0.9,
    borderRadius: (width * 0.9) / 2,
    top: height * 0.56,
    left: -width * 0.35,
  },
});
