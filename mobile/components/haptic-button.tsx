import React from 'react';
import { StyleSheet, Pressable, Text, ActivityIndicator, ViewStyle, TextStyle, StyleProp } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../theme/useTheme';
import { LinearGradient } from 'expo-linear-gradient';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface HapticButtonProps {
  onPress: () => void;
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  children?: React.ReactNode;
}

export const HapticButton: React.FC<HapticButtonProps> = ({
  onPress,
  title,
  variant = 'primary',
  loading = false,
  style,
  textStyle,
  disabled = false,
  children,
}) => {
  const theme = useAppTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handlePressIn = () => {
    if (disabled || loading) return;
    scale.value = withSpring(0.96, { damping: 10, stiffness: 200 });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handlePressOut = () => {
    if (disabled || loading) return;
    scale.value = withSpring(1, { damping: 10, stiffness: 200 });
  };

  const getGradientColors = (): [string, string] | null => {
    if (variant === 'primary') {
      return theme.dark ? ['#8B5CF6', '#6366F1'] : ['#7C3AED', '#4F46E5'];
    }
    if (variant === 'danger') {
      return ['#EF4444', '#DC2626'];
    }
    return null;
  };

  const getVariantStyle = () => {
    switch (variant) {
      case 'primary':
        return null; // Handled by linear gradient
      case 'secondary':
        return {
          backgroundColor: theme.dark ? 'rgba(139, 92, 246, 0.12)' : '#EBE8FC',
          borderWidth: 1.5,
          borderColor: theme.dark ? theme.cardBorder : 'rgba(124, 58, 237, 0.18)',
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: theme.primary,
          shadowColor: 'transparent',
          shadowOpacity: 0,
          shadowOffset: { width: 0, height: 0 },
          shadowRadius: 0,
          elevation: 0,
        };
      case 'danger':
        return null; // Handled by linear gradient
      default:
        return null;
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case 'outline':
        return { color: theme.primary };
      case 'secondary':
        return { color: theme.dark ? '#FFFFFF' : theme.primary };
      default:
        return { color: '#FFFFFF' };
    }
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      style={[
        styles.button,
        getVariantStyle() as any,
        disabled && styles.disabled,
        animatedStyle,
        style,
      ]}
    >
      {getGradientColors() && (
        <LinearGradient
          colors={getGradientColors()!}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[StyleSheet.absoluteFillObject, { borderRadius: StyleSheet.flatten(style)?.borderRadius ?? 8 }]}
        />
      )}
      {loading ? (
        <ActivityIndicator color={variant === 'outline' ? theme.primary : '#FFFFFF'} size="small" />
      ) : children ? (
        children
      ) : (
        <Text style={[styles.text, getTextStyle(), textStyle]}>{title}</Text>
      )}
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 56,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
    flexDirection: 'row',
    position: 'relative',
    overflow: 'hidden',
  },
  text: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  disabled: {
    opacity: 0.5,
  },
});
