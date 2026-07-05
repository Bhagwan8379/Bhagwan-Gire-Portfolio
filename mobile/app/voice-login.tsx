import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Pressable, Dimensions, Platform, ActivityIndicator } from 'react-native';
import { showToast } from '../utils/toast';
import { useRouter } from 'expo-router';
import { Audio } from 'expo-av';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { useVoiceLoginAdminMutation, useGetVoiceSecretSentenceQuery } from '../redux/api/authApi';
import { GlassCard } from '../components/glass-card';
import { HapticButton } from '../components/haptic-button';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { useAppTheme } from '../theme/useTheme';

const { width } = Dimensions.get('window');

export default function VoiceLogin() {
  const router = useRouter();
  const theme = useAppTheme();
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [permissionResponse, requestPermission] = Audio.usePermissions();
  const [voiceLoginAdmin, { isLoading }] = useVoiceLoginAdminMutation();
  const { data: voiceSentenceData } = useGetVoiceSecretSentenceQuery();
  const secretSentence = voiceSentenceData?.voiceSecretSentence || 'hi Jarvis';
  const [statusMessage, setStatusMessage] = useState('Hold the button and speak your phrase');

  useEffect(() => {
    if (!isRecording && !isLoading) {
      setStatusMessage(`Hold the button and say: "${secretSentence}"`);
    }
  }, [secretSentence, isRecording, isLoading]);


  // Refs to handle async race conditions in recording lifecycle
  const recordingRef = useRef<Audio.Recording | null>(null);
  const isRecordingRef = useRef(false);
  const isPreparingRef = useRef(false);
  const startTimeRef = useRef(0);

  // Pulse animation for soundwave simulation
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.4);

  const startPulse = () => {
    pulseScale.value = withRepeat(
      withSequence(
        withTiming(1.4, { duration: 800 }),
        withTiming(1.0, { duration: 800 })
      ),
      -1,
      true
    );
    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0.8, { duration: 800 }),
        withTiming(0.2, { duration: 800 })
      ),
      -1,
      true
    );
  };

  const stopPulse = () => {
    cancelAnimation(pulseScale);
    cancelAnimation(pulseOpacity);
    pulseScale.value = 1;
    pulseOpacity.value = 0.4;
  };

  const animatedPulseStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: pulseScale.value }],
      opacity: pulseOpacity.value,
    };
  });

  const startRecording = async () => {
    if (isPreparingRef.current || isRecordingRef.current) return;
    isPreparingRef.current = true;
    isRecordingRef.current = true;

    try {
      if (permissionResponse?.status !== 'granted') {
        const response = await requestPermission();
        if (response.status !== 'granted') {
          showToast.warning('Permission Denied', 'Microphone permissions are required for Voice Login.');
          isRecordingRef.current = false;
          isPreparingRef.current = false;
          return;
        }
      }

      // Configure audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setStatusMessage(`Recording... Say: "${secretSentence}"`);
      setIsRecording(true);
      startPulse();
      startTimeRef.current = Date.now();

      // Start recording
      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      // Check if user released the button while recording was preparing
      if (!isRecordingRef.current) {
        await newRecording.stopAndUnloadAsync();
        stopPulse();
        setIsRecording(false);
        setStatusMessage(`Hold the button and say: "${secretSentence}"`);
        return;
      }

      recordingRef.current = newRecording;
      setRecording(newRecording);
    } catch (err) {
      setStatusMessage('Failed to start recording.');
      setIsRecording(false);
      isRecordingRef.current = false;
      stopPulse();
    } finally {
      isPreparingRef.current = false;
    }
  };

  const stopRecordingAndLogin = async () => {
    // Mark as no longer recording
    isRecordingRef.current = false;
    stopPulse();
    setIsRecording(false);

    // Calculate duration
    const duration = Date.now() - startTimeRef.current;

    const activeRecording = recordingRef.current;
    if (!activeRecording) {
      if (isPreparingRef.current) {
        setStatusMessage('Processing...');
      } else {
        setStatusMessage(`Hold the button and say: "${secretSentence}"`);
      }
      return;
    }

    if (duration < 800) {
      setStatusMessage('Too short. Hold and speak clearly.');
      recordingRef.current = null;
      setRecording(null);
      try {
        await activeRecording.stopAndUnloadAsync();
      } catch (e) {
        // Safe check
      }
      return;
    }

    recordingRef.current = null;
    setRecording(null);
    setStatusMessage('Processing...');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      await activeRecording.stopAndUnloadAsync();
      const uri = activeRecording.getURI();

      if (!uri) {
        throw new Error('Audio file path not generated.');
      }

      // Call Voice Login API
      const result = await voiceLoginAdmin({ uri }).unwrap();

      if (result.success) {
        setStatusMessage('Voice Match Confirmed! ✓');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        // Redirect to animated splash screen
        setTimeout(() => {
          router.replace('/splash');
        }, 1000);
      } else {
        setStatusMessage(`Hold the button and say: "${secretSentence}"`);
        showToast.error('Voice Mismatch', 'Biometric signature did not match. Please try again.');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch (err: any) {
      setStatusMessage(`Hold the button and say: "${secretSentence}"`);
      const status = err?.status || err?.data?.status;
      if (status === 401 || err?.data?.message?.toLowerCase().includes('sentence') || err?.data?.message?.toLowerCase().includes('mismatch') || err?.data?.message?.toLowerCase().includes('match')) {
        showToast.error('Wrong Sentence', 'The spoken phrase did not match. Please say the correct phrase.');
      } else {
        showToast.error('Authentication Failed', 'Voice recognition failed. Please try again.');
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <View style={[styles.ambientLight, { backgroundColor: theme.primaryGlow }]} />

      <View style={styles.header}>
        <Feather name="mic" size={32} color={theme.primary} style={styles.headerIcon} />
        <Text style={[styles.title, { color: theme.text }]}>Voice Signature</Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>Biometric voiceprint authentication</Text>
      </View>

      <GlassCard style={styles.bodyCard} intensity={25}>
        <View style={styles.visualizerContainer}>
          {isRecording && (
            <Animated.View style={[
              styles.pulseCircle,
              { borderColor: theme.primary, backgroundColor: theme.primaryGlow },
              animatedPulseStyle
            ]} />
          )}
          <Pressable
            onPressIn={startRecording}
            onPressOut={stopRecordingAndLogin}
            disabled={isLoading}
            style={({ pressed }) => [
              styles.micButton,
              {
                borderColor: theme.cardBorder,
                shadowColor: theme.shadow,
                backgroundColor: theme.dark ? '#111115' : '#FFFFFF'
              },
              pressed && styles.micButtonPressed,
              isRecording && [styles.micButtonRecording, { backgroundColor: theme.primary, borderColor: theme.primary, shadowColor: theme.primary }],
              isLoading && styles.micButtonDisabled,
            ]}
          >
            {isLoading ? (
              <ActivityIndicator size="large" color={theme.primary} />
            ) : (
              <Feather
                name={isRecording ? 'activity' : 'mic'}
                size={36}
                color={isRecording ? '#FFFFFF' : theme.primary}
              />
            )}
          </Pressable>
        </View>

        <Text style={[
          styles.statusText,
          { color: theme.textMuted },
          isRecording && [styles.statusRecording, { color: theme.primary }]
        ]}>
          {statusMessage}
        </Text>

        <HapticButton
          title="Back to Password"
          variant="outline"
          onPress={() => router.back()}
          disabled={isLoading || isRecording}
          style={styles.backBtn}
        />
      </GlassCard>

      <Text style={[styles.footerText, { color: theme.textMuted }]}>Biometric data is processed securely via AssemblyAI</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  ambientLight: {
    position: 'absolute',
    width: width * 1.2,
    height: width * 1.2,
    borderRadius: (width * 1.2) / 2,
    bottom: -150,
    left: -150,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  headerIcon: {
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '400',
    textAlign: 'center',
  },
  bodyCard: {
    padding: 24,
    alignItems: 'center',
  },
  visualizerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 200,
    height: 200,
    marginBottom: 32,
    position: 'relative',
    alignSelf: 'center',
  },
  pulseCircle: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 2,
  },
  micButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#111115',
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
    zIndex: 2,
  },
  micButtonPressed: {
    transform: [{ scale: 0.95 }],
  },
  micButtonRecording: {
    shadowOpacity: 0.4,
    shadowRadius: 20,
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
  statusRecording: {
    // Overridden dynamically
  },
  backBtn: {
    width: '100%',
    marginTop: 8,
  },
  footerText: {
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 40,
    lineHeight: 16,
    paddingHorizontal: 20,
  },
});
