import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { showToast } from '../utils/toast';
import { useRouter } from 'expo-router';
import { Audio } from 'expo-av';
import Animated, {
  Easing,
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  cancelAnimation,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import {
  useVoiceLoginAdminMutation,
  useGetVoiceSecretSentenceQuery,
} from '../redux/api/authApi';
import { GlassCard } from '../components/glass-card';
import { HapticButton } from '../components/haptic-button';
import { StudioBackground } from '../components/studio-background';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../theme/useTheme';

export default function VoiceLogin() {
  const router = useRouter();
  const theme = useAppTheme();
  const [isRecording, setIsRecording] = useState(false);
  const [permissionResponse, requestPermission] = Audio.usePermissions();
  const [voiceLoginAdmin, { isLoading }] = useVoiceLoginAdminMutation();
  const { data: voiceSentenceData } = useGetVoiceSecretSentenceQuery();
  const secretSentence = voiceSentenceData?.voiceSecretSentence || 'hi Jarvis';
  const [statusMessage, setStatusMessage] = useState(
    'Hold the button and speak your phrase'
  );

  useEffect(() => {
    if (!isRecording && !isLoading) {
      setStatusMessage(`Hold & say: "${secretSentence}"`);
    }
  }, [secretSentence, isRecording, isLoading]);

  const recordingRef = useRef<Audio.Recording | null>(null);
  const isRecordingRef = useRef(false);
  const isPreparingRef = useRef(false);
  const startTimeRef = useRef(0);

  // Multi-ring voice waveform animations
  const ring1Scale = useSharedValue(1);
  const ring1Opacity = useSharedValue(0);
  const ring2Scale = useSharedValue(1);
  const ring2Opacity = useSharedValue(0);
  const micScale = useSharedValue(1);

  const startPulse = () => {
    micScale.value = withSpring(1.06, { damping: 12, stiffness: 200 });

    ring1Scale.value = 1;
    ring1Opacity.value = 0.65;
    ring1Scale.value = withRepeat(
      withTiming(1.85, { duration: 1300, easing: Easing.out(Easing.cubic) }),
      -1,
      false
    );
    ring1Opacity.value = withRepeat(
      withTiming(0, { duration: 1300, easing: Easing.out(Easing.cubic) }),
      -1,
      false
    );

    ring2Scale.value = 1;
    ring2Opacity.value = 0;
    ring2Scale.value = withDelay(
      450,
      withRepeat(
        withTiming(1.85, { duration: 1300, easing: Easing.out(Easing.cubic) }),
        -1,
        false
      )
    );
    ring2Opacity.value = withDelay(
      450,
      withRepeat(
        withSequence(
          withTiming(0.55, { duration: 100 }),
          withTiming(0, { duration: 1200, easing: Easing.out(Easing.cubic) })
        ),
        -1,
        false
      )
    );
  };

  const stopPulse = () => {
    cancelAnimation(ring1Scale);
    cancelAnimation(ring1Opacity);
    cancelAnimation(ring2Scale);
    cancelAnimation(ring2Opacity);
    micScale.value = withSpring(1, { damping: 14, stiffness: 220 });
    ring1Scale.value = 1;
    ring1Opacity.value = 0;
    ring2Scale.value = 1;
    ring2Opacity.value = 0;
  };

  const ring1Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring1Scale.value }],
    opacity: ring1Opacity.value,
  }));

  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring2Scale.value }],
    opacity: ring2Opacity.value,
  }));

  const micAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: micScale.value }],
  }));

  const startRecording = async () => {
    if (isPreparingRef.current || isRecordingRef.current) return;
    isPreparingRef.current = true;
    isRecordingRef.current = true;

    try {
      if (permissionResponse?.status !== 'granted') {
        const response = await requestPermission();
        if (response.status !== 'granted') {
          showToast.warning(
            'Permission Denied',
            'Microphone permissions are required for Voice Login.'
          );
          isRecordingRef.current = false;
          isPreparingRef.current = false;
          return;
        }
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setStatusMessage(`Listening... Say "${secretSentence}"`);
      setIsRecording(true);
      startPulse();
      startTimeRef.current = Date.now();

      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      if (!isRecordingRef.current) {
        await newRecording.stopAndUnloadAsync();
        stopPulse();
        setIsRecording(false);
        setStatusMessage(`Hold & say: "${secretSentence}"`);
        return;
      }

      recordingRef.current = newRecording;
    } catch {
      setStatusMessage('Failed to start recording.');
      setIsRecording(false);
      isRecordingRef.current = false;
      stopPulse();
    } finally {
      isPreparingRef.current = false;
    }
  };

  const stopRecordingAndLogin = async () => {
    isRecordingRef.current = false;
    stopPulse();
    setIsRecording(false);

    const duration = Date.now() - startTimeRef.current;
    const activeRecording = recordingRef.current;
    if (!activeRecording) {
      if (isPreparingRef.current) {
        setStatusMessage('Processing...');
      } else {
        setStatusMessage(`Hold & say: "${secretSentence}"`);
      }
      return;
    }

    if (duration < 800) {
      setStatusMessage('Too short. Hold and speak clearly.');
      recordingRef.current = null;
      try {
        await activeRecording.stopAndUnloadAsync();
      } catch {
        // Safe cleanup
      }
      return;
    }

    recordingRef.current = null;
    setStatusMessage('Verifying voice signature...');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      await activeRecording.stopAndUnloadAsync();
      const uri = activeRecording.getURI();

      if (!uri) {
        throw new Error('Audio file path not generated.');
      }

      const result = await voiceLoginAdmin({ uri }).unwrap();

      if (result.success) {
        setStatusMessage('Voice Match Confirmed! ✓');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setTimeout(() => {
          router.replace('/splash');
        }, 900);
      } else {
        setStatusMessage(`Hold & say: "${secretSentence}"`);
        showToast.error(
          'Voice Mismatch',
          'Biometric signature did not match. Please try again.'
        );
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch (err: any) {
      setStatusMessage(`Hold & say: "${secretSentence}"`);
      const status = err?.status || err?.data?.status;
      if (
        status === 401 ||
        err?.data?.message?.toLowerCase().includes('sentence') ||
        err?.data?.message?.toLowerCase().includes('mismatch') ||
        err?.data?.message?.toLowerCase().includes('match')
      ) {
        showToast.error(
          'Wrong Sentence',
          'The spoken phrase did not match. Please say the correct phrase.'
        );
      } else {
        showToast.error(
          'Authentication Failed',
          'Voice recognition failed. Please try again.'
        );
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <StudioBackground />

      <Animated.View
        entering={FadeInDown.duration(500).springify()}
        style={styles.header}
      >
        <View
          style={[
            styles.badgePill,
            { backgroundColor: theme.card, borderColor: theme.cardBorder },
          ]}
        >
          <View
            style={[
              styles.badgeDot,
              { backgroundColor: isRecording ? theme.primary : theme.success },
            ]}
          />
          <Text style={[styles.badgeText, { color: theme.textSecondary }]}>
            {isRecording ? 'LIVE VOICE CAPTURE' : 'BIOMETRIC ACCESS'}
          </Text>
        </View>
        <Text style={[styles.title, { color: theme.text }]}>Voice Signature</Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          Speak your secret pass-phrase to authenticate hands-free.
        </Text>
      </Animated.View>

      <GlassCard enteringDelay={120} style={styles.bodyCard} intensity={24}>
        <View style={styles.visualizerContainer}>
          <Animated.View
            style={[
              styles.pulseCircle,
              { borderColor: theme.primary, backgroundColor: theme.primaryGlow },
              ring1Style,
            ]}
          />
          <Animated.View
            style={[
              styles.pulseCircle,
              { borderColor: theme.primary, backgroundColor: theme.primaryGlow },
              ring2Style,
            ]}
          />
          <Animated.View style={micAnimatedStyle}>
            <Pressable
              onPressIn={startRecording}
              onPressOut={stopRecordingAndLogin}
              disabled={isLoading}
              style={({ pressed }) => [
                styles.micButton,
                {
                  borderColor: isRecording ? theme.primary : theme.cardBorder,
                  shadowColor: isRecording ? theme.primary : theme.shadow,
                  backgroundColor: isRecording
                    ? theme.primary
                    : theme.dark
                    ? '#141518'
                    : '#FFFFFF',
                },
                pressed && styles.micButtonPressed,
                isLoading && styles.micButtonDisabled,
              ]}
            >
              {isLoading ? (
                <ActivityIndicator size="large" color={theme.primary} />
              ) : (
                <Feather
                  name={isRecording ? 'activity' : 'mic'}
                  size={34}
                  color={isRecording ? '#FFFFFF' : theme.primary}
                />
              )}
            </Pressable>
          </Animated.View>
        </View>

        <Text
          style={[
            styles.statusText,
            { color: isRecording ? theme.primary : theme.text },
          ]}
        >
          {statusMessage}
        </Text>

        <HapticButton
          title="Back to Password"
          icon="arrow-left"
          variant="secondary"
          onPress={() => router.back()}
          disabled={isLoading || isRecording}
          style={styles.backBtn}
        />
      </GlassCard>

      <Text style={[styles.footerText, { color: theme.textMuted }]}>
        Biometric audio verified securely via AssemblyAI
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 22,
  },
  header: {
    alignItems: 'center',
    marginBottom: 28,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 14,
  },
  badgeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 16,
    lineHeight: 20,
  },
  bodyCard: {
    alignItems: 'center',
  },
  visualizerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 196,
    height: 196,
    marginBottom: 24,
    position: 'relative',
    alignSelf: 'center',
  },
  pulseCircle: {
    position: 'absolute',
    width: 106,
    height: 106,
    borderRadius: 53,
    borderWidth: 2,
  },
  micButton: {
    width: 102,
    height: 102,
    borderRadius: 51,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 8,
    zIndex: 2,
  },
  micButtonPressed: {
    transform: [{ scale: 0.95 }],
  },
  micButtonDisabled: {
    opacity: 0.6,
  },
  statusText: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 24,
    minHeight: 22,
  },
  backBtn: {
    width: '100%',
  },
  footerText: {
    fontSize: 11.5,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 28,
    lineHeight: 16,
    paddingHorizontal: 20,
  },
});
