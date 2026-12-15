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
  borderRadius = 10,
  style,
}) => {
  const theme = useAppTheme();
  const opacity = useSharedValue(0.35);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.78, { duration: 850 }),
        withTiming(0.35, { duration: 850 })
      ),
      -1,
      true
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          backgroundColor: theme.dark
            ? 'rgba(255, 255, 255, 0.08)'
            : 'rgba(43, 43, 43, 0.08)',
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
      <SkeletonLoader height={150} borderRadius={16} style={{ marginBottom: 14 }} />
      <SkeletonLoader width="60%" height={20} borderRadius={8} style={{ marginBottom: 10 }} />
      <SkeletonLoader width="40%" height={14} borderRadius={6} />
    </View>
  );
};

export const ListSkeleton: React.FC = () => {
  const theme = useAppTheme();
  return (
    <View style={styles.list}>
      {[1, 2, 3, 4].map((i) => (
        <View
          key={i}
          style={[
            styles.listCard,
            { borderColor: theme.cardBorder, backgroundColor: theme.card },
          ]}
        >
          <SkeletonLoader width={48} height={48} borderRadius={14} style={{ marginRight: 14 }} />
          <View style={{ flex: 1 }}>
            <SkeletonLoader width="68%" height={16} borderRadius={6} style={{ marginBottom: 8 }} />
            <SkeletonLoader width="42%" height={12} borderRadius={5} />
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    marginBottom: 16,
  },
  list: {
    width: '100%',
    gap: 12,
  },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
  },
});
