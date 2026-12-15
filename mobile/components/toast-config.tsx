import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { BaseToastProps, ToastConfig } from 'react-native-toast-message';
import { Feather } from '@expo/vector-icons';

interface ToastProps extends BaseToastProps {
  text1?: string;
  text2?: string;
}

function StudioToast({
  text1,
  text2,
  icon,
  accentColor,
}: ToastProps & {
  icon: keyof typeof Feather.glyphMap;
  accentColor: string;
}) {
  return (
    <View style={styles.toastWrapper}>
      <View style={styles.toastCard}>
        <View style={[styles.iconContainer, { backgroundColor: `${accentColor}1E` }]}>
          <Feather name={icon} size={18} color={accentColor} />
        </View>
        <View style={styles.textContainer}>
          {text1 ? (
            <Text style={styles.title} numberOfLines={1}>
              {text1}
            </Text>
          ) : null}
          {text2 ? (
            <Text style={styles.subtitle} numberOfLines={2}>
              {text2}
            </Text>
          ) : null}
        </View>
        <View style={[styles.dotIndicator, { backgroundColor: accentColor }]} />
      </View>
    </View>
  );
}

export const toastConfig: ToastConfig = {
  success: (props) => (
    <StudioToast {...props} icon="check-circle" accentColor="#10B981" />
  ),
  error: (props) => (
    <StudioToast {...props} icon="x-circle" accentColor="#FC4778" />
  ),
  info: (props) => (
    <StudioToast {...props} icon="info" accentColor="#FC4778" />
  ),
  warning: (props) => (
    <StudioToast {...props} icon="alert-triangle" accentColor="#F59E0B" />
  ),
};

const styles = StyleSheet.create({
  toastWrapper: {
    width: '92%',
    maxWidth: 440,
  },
  toastCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    backgroundColor: 'rgba(20, 21, 24, 0.96)',
    gap: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FAFAFA',
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '400',
    color: 'rgba(255, 255, 255, 0.65)',
    lineHeight: 16,
  },
  dotIndicator: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 4,
  },
});
