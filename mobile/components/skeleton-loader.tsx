import React, { useEffect } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useAppTheme } from '../theme/useTheme';

interface SkeletonLoaderProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 8,
  style,
}) => {
  const theme = useAppTheme();
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: 850 }),
        withTiming(0.3, { duration: 850 })
      ),
      -1, // Infinite repeat
      true // Reverse direction
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          backgroundColor: theme.dark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(139, 92, 246, 0.06)',
          width: width as any,
          height,
          borderRadius,
        },
        animatedStyle,
        style,
      ]}
    />
  );
};

export const CardSkeleton: React.FC = () => {
  const theme = useAppTheme();
  return (
    <View style={[styles.card, { borderColor: theme.cardBorder, backgroundColor: theme.card }]}>
      <SkeletonLoader height={140} borderRadius={16} style={{ marginBottom: 12 }} />
      <SkeletonLoader width="60%" height={20} borderRadius={6} style={{ marginBottom: 8 }} />
      <SkeletonLoader width="40%" height={16} borderRadius={6} />
    </View>
  );
};

export const ListSkeleton: React.FC = () => {
  const theme = useAppTheme();
  return (
    <View style={styles.list}>
      {[1, 2, 3, 4].map((i) => (
        <View key={i} style={[styles.listItem, { borderBottomColor: theme.divider }]}>
          <SkeletonLoader width={50} height={50} borderRadius={12} style={{ marginRight: 16 }} />
          <View style={{ flex: 1 }}>
            <SkeletonLoader width="70%" height={18} borderRadius={6} style={{ marginBottom: 8 }} />
            <SkeletonLoader width="40%" height={14} borderRadius={4} />
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    // Overridden dynamically
  },
  card: {
    padding: 16,
    borderRadius: 24,
    borderWidth: 1.5,
    marginBottom: 16,
  },
  list: {
    width: '100%',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1.5,
  },
});
