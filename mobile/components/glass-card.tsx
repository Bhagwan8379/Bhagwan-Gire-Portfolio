import React from 'react';
import { StyleSheet, View, ViewProps, ViewStyle, Platform, Pressable } from 'react-native';
import { BlurView } from 'expo-blur';
import { useAppTheme } from '../theme/useTheme';

interface GlassCardProps extends ViewProps {
  intensity?: number;
  tint?: 'light' | 'dark' | 'default';
  borderRadius?: number;
  onPress?: () => void;
  /** Styles applied to the inner content wrapper (affects child layout, e.g. flexDirection, alignItems) */
  contentStyle?: ViewStyle;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  contentStyle,
  intensity = 15,
  tint,
  borderRadius = 8,
  onPress,
  ...props
}) => {
  const theme = useAppTheme();
  const CardContainer = onPress ? Pressable : View;

  // Determine default blur tint based on the current theme
  const blurTint = tint || (theme.dark ? 'dark' : 'light');

  const dynamicStyles = {
    borderRadius,
    borderColor: theme.cardBorder,
    backgroundColor: theme.dark ? 'rgba(18, 15, 38, 0.4)' : 'rgba(255, 255, 255, 0.8)',
    shadowColor: theme.shadow,
  };

  if (Platform.OS === 'web') {
    return (
      <CardContainer
        onPress={onPress}
        style={[
          styles.webContainer,
          dynamicStyles,
          style,
          contentStyle,
        ]}
        {...props}
      >
        {children}
      </CardContainer>
    );
  }

  return (
    <CardContainer 
      onPress={onPress} 
      style={[
        styles.container, 
        dynamicStyles, 
        style
      ]} 
      {...props}
    >
      <BlurView
        intensity={intensity}
        tint={blurTint}
        style={[StyleSheet.absoluteFillObject, { borderRadius }]}
      />
      <View style={[styles.content, { borderRadius }, contentStyle]}>{children}</View>
    </CardContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 5,
  },
  content: {
    padding: 16,
  },
  webContainer: {
    borderWidth: 1.5,
    padding: 16,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
});
