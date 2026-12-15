import React, { useEffect } from 'react';
import {
  StyleSheet,
  Pressable,
  Text,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  StyleProp,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '../theme/useTheme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface HapticButtonProps {
  onPress: () => void;
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  icon?: keyof typeof Feather.glyphMap;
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
  icon,
  children,
}) => {
  const theme = useAppTheme();
  const scale = useSharedValue(1);
  const ringRotate = useSharedValue(0);

  useEffect(() => {
    if (icon && variant === 'primary') {
      ringRotate.value = withRepeat(
        withTiming(360, { duration: 4000, easing: Easing.linear }),
        -1,
        false
      );
    }
  }, [icon, variant, ringRotate]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const ringAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${ringRotate.value}deg` }],
  }));

  const handlePressIn = () => {
    if (disabled || loading) return;
    scale.value = withSpring(0.96, { damping: 14, stiffness: 320 });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handlePressOut = () => {
    if (disabled || loading) return;
    scale.value = withSequence(
      withSpring(1.01, { damping: 12, stiffness: 260 }),
      withSpring(1, { damping: 15, stiffness: 260 })
    );
  };

  const getGradientColors = (): [string, string] | null => {
    if (variant === 'primary') {
      return theme.dark ? ['#FC4778', '#E5484D'] : ['#141518', '#2B2B2B'];
    }
    if (variant === 'danger') {
      return ['#EF4444', '#DC2626'];
    }
    return null;
  };

  const getVariantStyle = () => {
    switch (variant) {
      case 'secondary':
        return {
          backgroundColor: theme.dark ? 'rgba(255, 255, 255, 0.06)' : '#FFFFFF',
          borderWidth: 1,
          borderColor: theme.cardBorder,
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: theme.primary,
          shadowOpacity: 0,
          elevation: 0,
        };
      default:
        return null;
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case 'outline':
        return { color: theme.primary };
      case 'secondary':
        return { color: theme.text };
      default:
        return { color: '#FFFFFF' };
    }
  };

  const flatRadius = StyleSheet.flatten(style)?.borderRadius ?? 999;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      style={[
        styles.button,
        icon && variant === 'primary' && styles.glowButtonPadding,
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
          style={[StyleSheet.absoluteFillObject, { borderRadius: flatRadius }]}
        />
      )}

      {loading ? (
        <ActivityIndicator
          color={variant === 'outline' || variant === 'secondary' ? theme.primary : '#FFFFFF'}
          size="small"
        />
      ) : children ? (
        children
      ) : (
        <View style={styles.contentRow}>
          {icon ? (
            <View style={styles.iconDisc}>
              {variant === 'primary' && (
                <Animated.View style={[styles.ringOverlay, ringAnimatedStyle]}>
                  <LinearGradient
                    colors={['#FC4778', '#FF8F5C', '#38BDF8', '#A855F7', '#FC4778']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.ringGradient}
                  />
                </Animated.View>
              )}
              <View
                style={[
                  styles.discInner,
                  { backgroundColor: variant === 'primary' ? '#1E2027' : theme.primaryGlow },
                ]}
              >
                <Feather
                  name={icon}
                  size={15}
                  color={variant === 'primary' ? '#FFFFFF' : theme.primary}
                />
              </View>
            </View>
          ) : null}
          <Text style={[styles.text, getTextStyle(), textStyle]}>{title}</Text>
        </View>
      )}
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 54,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 4,
    flexDirection: 'row',
    position: 'relative',
    overflow: 'hidden',
  },
  glowButtonPadding: {
    paddingLeft: 8,
    paddingRight: 22,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconDisc: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  ringOverlay: {
    ...StyleSheet.absoluteFillObject,
    padding: 2,
  },
  ringGradient: {
    flex: 1,
    borderRadius: 19,
  },
  discInner: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  disabled: {
    opacity: 0.5,
  },
});
