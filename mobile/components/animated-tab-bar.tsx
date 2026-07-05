import React, { useRef, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
  Dimensions,
} from 'react-native';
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
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '../theme/useTheme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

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

const SPRING_CONFIG = { damping: 15, stiffness: 280, mass: 0.8 };
const TAB_HEIGHT = Platform.OS === 'ios' ? 88 : 68;
const BOTTOM_INSET = Platform.OS === 'ios' ? 30 : 10;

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
  const labelTranslateY = useSharedValue(isActive ? 0 : 6);
  const glowOpacity = useSharedValue(isActive ? 1 : 0);
  const pillWidth = useSharedValue(isActive ? 1 : 0);
  const indicatorScale = useSharedValue(isActive ? 1 : 0);

  // Animate when active changes
  React.useEffect(() => {
    if (isActive) {
      // Bounce up
      translateY.value = withSequence(
        withSpring(-6, { damping: 10, stiffness: 350 }),
        withSpring(0, SPRING_CONFIG)
      );
      iconScale.value = withSpring(1.15, SPRING_CONFIG);
      labelOpacity.value = withTiming(1, { duration: 200 });
      labelTranslateY.value = withSpring(0, SPRING_CONFIG);
      glowOpacity.value = withTiming(1, { duration: 250 });
      pillWidth.value = withSpring(1, SPRING_CONFIG);
      indicatorScale.value = withSpring(1, { damping: 12, stiffness: 300 });
    } else {
      iconScale.value = withSpring(1, SPRING_CONFIG);
      labelOpacity.value = withTiming(0, { duration: 150 });
      labelTranslateY.value = withSpring(4, SPRING_CONFIG);
      glowOpacity.value = withTiming(0, { duration: 200 });
      pillWidth.value = withSpring(0, SPRING_CONFIG);
      indicatorScale.value = withSpring(0, { damping: 12, stiffness: 300 });
    }
  }, [isActive]);

  const handlePress = useCallback(() => {
    scale.value = withSequence(
      withSpring(0.85, { damping: 10, stiffness: 400 }),
      withSpring(1, SPRING_CONFIG)
    );
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  }, [onPress]);

  const containerAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  const iconAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
  }));

  const labelAnimStyle = useAnimatedStyle(() => ({
    opacity: labelOpacity.value,
    transform: [{ translateY: labelTranslateY.value }],
  }));

  const glowAnimStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const pillAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: pillWidth.value }],
    opacity: interpolate(pillWidth.value, [0, 0.3, 1], [0, 0.6, 1], Extrapolation.CLAMP),
  }));

  const dotAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: indicatorScale.value }],
    opacity: indicatorScale.value,
  }));

  return (
    <Pressable onPress={handlePress} style={styles.tabItem}>
      <Animated.View style={[styles.tabInner, containerAnimStyle]}>
        {/* Active pill background */}
        <Animated.View style={[styles.pillBg, pillAnimStyle]}>
          <LinearGradient
            colors={[`${theme.primary}28`, `${theme.secondary}14`]}
            style={StyleSheet.absoluteFillObject}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
        </Animated.View>

        {/* Glow behind icon */}
        <Animated.View
          style={[
            styles.iconGlow,
            { backgroundColor: `${theme.primary}18` },
            glowAnimStyle,
          ]}
        />

        {/* Icon */}
        <Animated.View style={iconAnimStyle}>
          <Feather
            name={tab.icon}
            size={22}
            color={isActive ? theme.primary : theme.textMuted}
          />
        </Animated.View>

        {/* Label */}
        <Animated.Text
          style={[
            styles.tabLabel,
            { color: isActive ? theme.primary : theme.textMuted },
            labelAnimStyle,
          ]}
          numberOfLines={1}
        >
          {tab.title}
        </Animated.Text>

        {/* Bottom dot indicator */}
        <Animated.View
          style={[
            styles.dotIndicator,
            { backgroundColor: theme.primary },
            dotAnimStyle,
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}

export default function AnimatedTabBar({
  tabs,
  activeIndex,
  onTabPress,
}: AnimatedTabBarProps) {
  const theme = useAppTheme();

  return (
    <View style={[styles.container, { height: TAB_HEIGHT }]}>
      {/* Blur background */}
      {Platform.OS !== 'web' ? (
        <BlurView
          intensity={40}
          tint={theme.dark ? 'dark' : 'light'}
          style={StyleSheet.absoluteFillObject}
        />
      ) : null}

      {/* Top border gradient */}
      <LinearGradient
        colors={[`${theme.primary}30`, `${theme.secondary}10`]}
        style={styles.topBorder}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      />

      {/* Solid bg overlay for Android / extra opacity */}
      <View
        style={[
          StyleSheet.absoluteFillObject,
          {
            backgroundColor: theme.dark
              ? 'rgba(9, 8, 22, 0.82)'
              : 'rgba(243, 244, 246, 0.88)',
          },
        ]}
      />

      {/* Tab items */}
      <View style={[styles.tabsRow, { paddingBottom: BOTTOM_INSET }]}>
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
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  topBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1.5,
    zIndex: 2,
  },
  tabsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabInner: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    minHeight: 50,
    paddingHorizontal: 8,
    paddingVertical: 6,
    position: 'relative',
  },
  pillBg: {
    position: 'absolute',
    top: 0,
    left: -10,
    right: -10,
    bottom: 0,
    borderRadius: 14,
    overflow: 'hidden',
  },
  iconGlow: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    top: 4,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  dotIndicator: {
    position: 'absolute',
    bottom: 0,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
