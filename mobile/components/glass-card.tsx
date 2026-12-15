import React from 'react';
import { StyleSheet, View, ViewProps, ViewStyle, Platform, Pressable, StyleProp } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../theme/useTheme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface GlassCardProps extends ViewProps {
  intensity?: number;
  tint?: 'light' | 'dark' | 'default';
  borderRadius?: number;
  onPress?: () => void;
  contentStyle?: StyleProp<ViewStyle>;
  enteringDelay?: number;
  haptic?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  contentStyle,
  intensity = 22,
  tint,
  borderRadius = 22,
  onPress,
  enteringDelay,
  haptic = true,
  ...props
}) => {
  const theme = useAppTheme();
  const scale = useSharedValue(1);
  const blurTint = tint || (theme.dark ? 'dark' : 'light');

  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (!onPress) return;
    scale.value = withSpring(0.975, { damping: 16, stiffness: 320 });
    if (haptic) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handlePressOut = () => {
    if (!onPress) return;
    scale.value = withSpring(1, { damping: 15, stiffness: 280 });
  };

  const dynamicStyles = {
    borderRadius,
    borderColor: theme.cardBorder,
    backgroundColor: theme.dark ? 'rgba(24, 26, 34, 0.88)' : 'rgba(250, 250, 250, 0.96)',
    shadowColor: theme.shadow,
  };

  const enteringAnim =
    typeof enteringDelay === 'number'
      ? FadeInDown.delay(enteringDelay).springify().damping(18).stiffness(160)
      : undefined;

  if (Platform.OS === 'web') {
    if (onPress) {
      return (
        <AnimatedPressable
          entering={enteringAnim}
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[styles.webContainer, dynamicStyles, pressStyle, style, contentStyle]}
          {...(props as any)}
        >
          {children}
        </AnimatedPressable>
      );
    }
    return (
      <Animated.View
        entering={enteringAnim}
        style={[styles.webContainer, dynamicStyles, style, contentStyle]}
        {...props}
      >
        {children}
      </Animated.View>
    );
  }

  if (onPress) {
    return (
      <AnimatedPressable
        entering={enteringAnim}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.container, dynamicStyles, pressStyle, style]}
        {...(props as any)}
      >
        <BlurView
          intensity={intensity}
          tint={blurTint}
          style={[StyleSheet.absoluteFillObject, { borderRadius }]}
        />
        <View style={[styles.content, { borderRadius }, contentStyle]}>{children}</View>
      </AnimatedPressable>
    );
  }

  return (
    <Animated.View
      entering={enteringAnim}
      style={[styles.container, dynamicStyles, style]}
      {...props}
    >
      <BlurView
        intensity={intensity}
        tint={blurTint}
        style={[StyleSheet.absoluteFillObject, { borderRadius }]}
      />
      <View style={[styles.content, { borderRadius }, contentStyle]}>{children}</View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderWidth: 1,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 22,
    elevation: 4,
  },
  content: {
    padding: 16,
  },
  webContainer: {
    borderWidth: 1,
    padding: 16,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 22,
  },
});
