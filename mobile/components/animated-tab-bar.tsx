import React, { useCallback, useEffect } from 'react';
import { View, Pressable, StyleSheet, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../theme/useTheme';

export interface TabItem {
  name: string;
  title: string;
  icon: keyof typeof Feather.glyphMap;
}

interface AnimatedTabBarProps {
  tabs: TabItem[];
  activeIndex: number;
  onTabPress: (index: number, name: string) => void;
}

const SPRING_CONFIG = { damping: 16, stiffness: 300, mass: 0.75 };

function AnimatedTabItem({
  tab,
  isActive,
  onPress,
  theme,
}: {
  tab: TabItem;
  isActive: boolean;
  onPress: () => void;
  theme: ReturnType<typeof useAppTheme>;
}) {
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);
  const iconScale = useSharedValue(isActive ? 1.1 : 1);
  const labelOpacity = useSharedValue(isActive ? 1 : 0);
  const pillScale = useSharedValue(isActive ? 1 : 0);

  useEffect(() => {
    if (isActive) {
      translateY.value = withSequence(
        withSpring(-4, { damping: 12, stiffness: 360 }),
        withSpring(0, SPRING_CONFIG)
      );
      iconScale.value = withSpring(1.12, SPRING_CONFIG);
      labelOpacity.value = withTiming(1, { duration: 190 });
      pillScale.value = withSpring(1, SPRING_CONFIG);
    } else {
      iconScale.value = withSpring(1, SPRING_CONFIG);
      labelOpacity.value = withTiming(0, { duration: 140 });
      pillScale.value = withSpring(0, SPRING_CONFIG);
    }
  }, [isActive, iconScale, labelOpacity, pillScale, translateY]);

  const handlePress = useCallback(() => {
    scale.value = withSequence(
      withSpring(0.88, { damping: 12, stiffness: 400 }),
      withSpring(1, SPRING_CONFIG)
    );
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  }, [onPress, scale]);

  const containerAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  const iconAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
  }));

  const labelAnimStyle = useAnimatedStyle(() => ({
    opacity: labelOpacity.value,
    transform: [
      {
        translateY: interpolate(labelOpacity.value, [0, 1], [4, 0], Extrapolation.CLAMP),
      },
    ],
  }));

  const pillAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pillScale.value }],
    opacity: interpolate(pillScale.value, [0, 0.35, 1], [0, 0.7, 1], Extrapolation.CLAMP),
  }));

  return (
    <Pressable onPress={handlePress} style={styles.tabItem}>
      <Animated.View style={[styles.tabInner, containerAnimStyle]}>
        {/* Sliding Studio Active Capsule */}
        <Animated.View
          style={[
            styles.activeCapsule,
            {
              backgroundColor: theme.dark
                ? 'rgba(252, 71, 120, 0.16)'
                : 'rgba(20, 21, 24, 0.08)',
              borderColor: theme.dark
                ? 'rgba(252, 71, 120, 0.35)'
                : 'rgba(43, 43, 43, 0.1)',
            },
            pillAnimStyle,
          ]}
        />

        <Animated.View style={iconAnimStyle}>
          <Feather
            name={tab.icon}
            size={20}
            color={isActive ? theme.primary : theme.textMuted}
          />
        </Animated.View>

        <Animated.Text
          style={[
            styles.tabLabel,
            { color: isActive ? theme.text : theme.textMuted },
            labelAnimStyle,
          ]}
          numberOfLines={1}
        >
          {tab.title}
        </Animated.Text>
      </Animated.View>
    </Pressable>
  );
}

/**
 * Floating Glass Pill Tab Bar (inspired by Thinking Gods' floating capsule header).
 */
export default function AnimatedTabBar({
  tabs,
  activeIndex,
  onTabPress,
}: AnimatedTabBarProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(12, insets.bottom + 6);

  return (
    <View
      pointerEvents="box-none"
      style={[styles.outerWrapper, { bottom: bottomOffset }]}
    >
      <View
        style={[
          styles.capsuleContainer,
          {
            borderColor: theme.dark
              ? 'rgba(255, 255, 255, 0.12)'
              : 'rgba(43, 43, 43, 0.12)',
            shadowColor: '#000',
          },
        ]}
      >
        {Platform.OS !== 'web' ? (
          <BlurView
            intensity={55}
            tint={theme.dark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFillObject}
          />
        ) : null}

        <View
          style={[
            StyleSheet.absoluteFillObject,
            {
              backgroundColor: theme.dark
                ? 'rgba(20, 21, 24, 0.84)'
                : 'rgba(250, 250, 250, 0.92)',
            },
          ]}
        />

        <View style={styles.tabsRow}>
          {tabs.map((tab, index) => (
            <AnimatedTabItem
              key={tab.name}
              tab={tab}
              isActive={activeIndex === index}
              onPress={() => onTabPress(index, tab.name)}
              theme={theme}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  capsuleContainer: {
    width: '100%',
    maxWidth: 480,
    height: 66,
    borderRadius: 999,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 12,
  },
  tabsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  tabInner: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 999,
    minWidth: 56,
    position: 'relative',
    gap: 2,
  },
  activeCapsule: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    borderWidth: 1,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
