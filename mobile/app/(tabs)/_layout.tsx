import { Tabs } from 'expo-router';
import React, { useCallback, useMemo } from 'react';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import AnimatedTabBar, { TabItem } from '../../components/animated-tab-bar';

// Define the tabs we want (Explore is excluded)
const TABS: TabItem[] = [
  { name: 'index', title: 'Dashboard', icon: 'grid' },
  { name: 'projects', title: 'Projects', icon: 'briefcase' },
  { name: 'education', title: 'Education', icon: 'book-open' },
  { name: 'messages', title: 'Messages', icon: 'mail' },
  { name: 'settings', title: 'Settings', icon: 'settings' },
];

function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  // Map router state index to our TABS index (skip any hidden tabs)
  const activeIndex = useMemo(() => {
    const routeName = state.routes[state.index]?.name;
    const idx = TABS.findIndex((t) => t.name === routeName);
    return idx >= 0 ? idx : 0;
  }, [state]);

  const handleTabPress = useCallback(
    (index: number, name: string) => {
      const routeIndex = state.routes.findIndex((r) => r.name === name);
      if (routeIndex === -1) return;
      const event = navigation.emit({
        type: 'tabPress',
        target: state.routes[routeIndex].key,
        canPreventDefault: true,
      });
      if (!event.defaultPrevented) {
        navigation.navigate(name);
      }
    },
    [state, navigation]
  );

  return (
    <AnimatedTabBar
      tabs={TABS}
      activeIndex={activeIndex}
      onTabPress={handleTabPress}
    />
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="projects" />
      <Tabs.Screen name="education" />
      <Tabs.Screen name="messages" />
      <Tabs.Screen name="settings" />
      {/* Explore tab hidden from bar but kept as a valid route */}
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
