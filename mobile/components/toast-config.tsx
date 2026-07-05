import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
} from 'react-native';
import { BaseToastProps, ToastConfig } from 'react-native-toast-message';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface ToastProps extends BaseToastProps {
  text1?: string;
  text2?: string;
}

const ICON_SIZE = 20;

function SuccessToast({ text1, text2 }: ToastProps) {
  return (
    <View style={styles.toastWrapper}>
      <View style={[styles.toastCard, styles.successCard]}>
        <LinearGradient
          colors={['rgba(16, 185, 129, 0.15)', 'rgba(5, 150, 105, 0.08)']}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <View style={[styles.iconContainer, styles.successIconBg]}>
          <Feather name="check-circle" size={ICON_SIZE} color="#10B981" />
        </View>
        <View style={styles.textContainer}>
          {text1 ? (
            <Text style={[styles.title, styles.successText]} numberOfLines={1}>
              {text1}
            </Text>
          ) : null}
          {text2 ? (
            <Text style={styles.subtitle} numberOfLines={2}>
              {text2}
            </Text>
          ) : null}
        </View>
        <View style={[styles.accent, styles.successAccent]} />
      </View>
    </View>
  );
}

function ErrorToast({ text1, text2 }: ToastProps) {
  return (
    <View style={styles.toastWrapper}>
      <View style={[styles.toastCard, styles.errorCard]}>
        <LinearGradient
          colors={['rgba(239, 68, 68, 0.15)', 'rgba(220, 38, 38, 0.08)']}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <View style={[styles.iconContainer, styles.errorIconBg]}>
          <Feather name="x-circle" size={ICON_SIZE} color="#EF4444" />
        </View>
        <View style={styles.textContainer}>
          {text1 ? (
            <Text style={[styles.title, styles.errorText]} numberOfLines={1}>
              {text1}
            </Text>
          ) : null}
          {text2 ? (
            <Text style={styles.subtitle} numberOfLines={2}>
              {text2}
            </Text>
          ) : null}
        </View>
        <View style={[styles.accent, styles.errorAccent]} />
      </View>
    </View>
  );
}

function InfoToast({ text1, text2 }: ToastProps) {
  return (
    <View style={styles.toastWrapper}>
      <View style={[styles.toastCard, styles.infoCard]}>
        <LinearGradient
          colors={['rgba(139, 92, 246, 0.15)', 'rgba(99, 102, 241, 0.08)']}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <View style={[styles.iconContainer, styles.infoIconBg]}>
          <Feather name="info" size={ICON_SIZE} color="#8B5CF6" />
        </View>
        <View style={styles.textContainer}>
          {text1 ? (
            <Text style={[styles.title, styles.infoText]} numberOfLines={1}>
              {text1}
            </Text>
          ) : null}
          {text2 ? (
            <Text style={styles.subtitle} numberOfLines={2}>
              {text2}
            </Text>
          ) : null}
        </View>
        <View style={[styles.accent, styles.infoAccent]} />
      </View>
    </View>
  );
}

function WarningToast({ text1, text2 }: ToastProps) {
  return (
    <View style={styles.toastWrapper}>
      <View style={[styles.toastCard, styles.warningCard]}>
        <LinearGradient
          colors={['rgba(245, 158, 11, 0.15)', 'rgba(217, 119, 6, 0.08)']}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <View style={[styles.iconContainer, styles.warningIconBg]}>
          <Feather name="alert-triangle" size={ICON_SIZE} color="#F59E0B" />
        </View>
        <View style={styles.textContainer}>
          {text1 ? (
            <Text style={[styles.title, styles.warningText]} numberOfLines={1}>
              {text1}
            </Text>
          ) : null}
          {text2 ? (
            <Text style={styles.subtitle} numberOfLines={2}>
              {text2}
            </Text>
          ) : null}
        </View>
        <View style={[styles.accent, styles.warningAccent]} />
      </View>
    </View>
  );
}

export const toastConfig: ToastConfig = {
  success: (props) => <SuccessToast {...props} />,
  error: (props) => <ErrorToast {...props} />,
  info: (props) => <InfoToast {...props} />,
  warning: (props) => <WarningToast {...props} />,
};

const styles = StyleSheet.create({
  toastWrapper: {
    width: '90%',
    paddingHorizontal: 0,
  },
  toastCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    overflow: 'hidden',
    gap: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 16,
      },
      android: {
        elevation: 10,
      },
    }),
    backgroundColor: 'rgba(14, 10, 28, 0.96)',
  },
  successCard: {
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  errorCard: {
    borderColor: 'rgba(239, 68, 68, 0.35)',
  },
  infoCard: {
    borderColor: 'rgba(139, 92, 246, 0.35)',
  },
  warningCard: {
    borderColor: 'rgba(245, 158, 11, 0.35)',
  },
  iconContainer: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  successIconBg: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
  },
  errorIconBg: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
  },
  infoIconBg: {
    backgroundColor: 'rgba(139, 92, 246, 0.12)',
  },
  warningIconBg: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: 12.5,
    fontWeight: '400',
    color: 'rgba(255, 255, 255, 0.55)',
    lineHeight: 17,
  },
  successText: { color: '#10B981' },
  errorText: { color: '#EF4444' },
  infoText: { color: '#8B5CF6' },
  warningText: { color: '#F59E0B' },
  // Left accent bar
  accent: {
    position: 'absolute',
    left: 0,
    top: 8,
    bottom: 8,
    width: 3.5,
    borderRadius: 2,
  },
  successAccent: { backgroundColor: '#10B981' },
  errorAccent: { backgroundColor: '#EF4444' },
  infoAccent: { backgroundColor: '#8B5CF6' },
  warningAccent: { backgroundColor: '#F59E0B' },
});
