import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Modal,
  Dimensions,
} from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { showToast } from '../../utils/toast';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { setAdmin, toggleTheme } from '../../redux/slices/authSlice';
import {
  useAdminLogoutMutation,
  useChangePasswordMutation,
  useGetBiometricsQuery,
  useUpdateBiometricsMutation,
} from '../../redux/api/authApi';
import { GlassCard } from '../../components/glass-card';
import { HapticButton } from '../../components/haptic-button';
import { FormInput } from '../../components/form-input';
import { StudioBackground } from '../../components/studio-background';
import { StudioCrest } from '../../components/studio-crest';
import {
  PasswordStrength,
  isStrongPasswordValue,
} from '../../components/password-strength';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';
import { Switch } from 'react-native-paper';
import { useAppTheme } from '../../theme/useTheme';

const { height: screenHeight } = Dimensions.get('window');

export default function SettingsTab() {
  const router = useRouter();
  const dispatch = useDispatch();
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { admin } = useSelector((state: RootState) => state.auth);
  const [logoutAdmin, { isLoading }] = useAdminLogoutMutation();

  const { data: biometrics, refetch: refetchBiometrics } = useGetBiometricsQuery();
  const [updateBiometrics, { isLoading: isUpdatingBiometrics }] =
    useUpdateBiometricsMutation();
  const [changePassword, { isLoading: isChangingPassword }] =
    useChangePasswordMutation();

  const [isBioModalOpen, setIsBioModalOpen] = useState(false);
  const [isPwdModalOpen, setIsPwdModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwdErrors, setPwdErrors] = useState<{
    current?: string;
    next?: string;
    confirm?: string;
    form?: string;
  }>({});
  const [voiceSecretSentence, setVoiceSecretSentence] = useState('hi Jarvis');
  const [refAudioUri, setRefAudioUri] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [permissionResponse, requestPermission] = Audio.usePermissions();

  const recordingRef = useRef<Audio.Recording | null>(null);
  const isRecordingRef = useRef(false);
  const isPreparingRef = useRef(false);
  const startTimeRef = useRef(0);

  // Recorder ring animation
  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0);
  const iconSpin = useSharedValue(0);

  useEffect(() => {
    if (biometrics?.voiceSecretSentence) {
      setVoiceSecretSentence(biometrics.voiceSecretSentence);
    }
  }, [biometrics]);

  const startRingPulse = () => {
    ringScale.value = 1;
    ringOpacity.value = 0.6;
    ringScale.value = withRepeat(
      withTiming(1.65, { duration: 1100, easing: Easing.out(Easing.cubic) }),
      -1,
      false
    );
    ringOpacity.value = withRepeat(
      withTiming(0, { duration: 1100, easing: Easing.out(Easing.cubic) }),
      -1,
      false
    );
  };

  const stopRingPulse = () => {
    cancelAnimation(ringScale);
    cancelAnimation(ringOpacity);
    ringScale.value = 1;
    ringOpacity.value = 0;
  };

  const ringAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  const themeIconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${iconSpin.value}deg` }],
  }));

  const handleToggleTheme = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    iconSpin.value = withSequence(
      withSpring(iconSpin.value + 180, { damping: 14, stiffness: 200 }),
      withDelay(50, withTiming(iconSpin.value + 180, { duration: 1 }))
    );
    dispatch(toggleTheme());
  };

  const handleOpenBioModal = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setRefAudioUri(null);
    if (biometrics?.voiceSecretSentence) {
      setVoiceSecretSentence(biometrics.voiceSecretSentence);
    }
    setIsBioModalOpen(true);
  };

  const startRecordingRef = async () => {
    if (isPreparingRef.current || isRecordingRef.current) return;
    isPreparingRef.current = true;
    isRecordingRef.current = true;

    try {
      if (permissionResponse?.status !== 'granted') {
        const response = await requestPermission();
        if (response.status !== 'granted') {
          showToast.warning(
            'Permission Denied',
            'Microphone permissions are required to record a reference sample.'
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
      setIsRecording(true);
      startRingPulse();
      startTimeRef.current = Date.now();

      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      if (!isRecordingRef.current) {
        await newRecording.stopAndUnloadAsync();
        stopRingPulse();
        setIsRecording(false);
        return;
      }

      recordingRef.current = newRecording;
    } catch (err) {
      console.error('Failed to start recording reference', err);
      setIsRecording(false);
      isRecordingRef.current = false;
      stopRingPulse();
    } finally {
      isPreparingRef.current = false;
    }
  };

  const stopRecordingRef = async () => {
    isRecordingRef.current = false;
    setIsRecording(false);
    stopRingPulse();

    const duration = Date.now() - startTimeRef.current;
    const activeRecording = recordingRef.current;
    if (!activeRecording) return;

    recordingRef.current = null;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      await activeRecording.stopAndUnloadAsync();
      if (duration < 800) {
        showToast.warning(
          'Too Short',
          'Speak clearly. The recording must be at least 1 second.'
        );
        return;
      }

      const uri = activeRecording.getURI();
      if (uri) {
        setRefAudioUri(uri);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (err) {
      console.error('Failed to stop recording reference', err);
    }
  };

  const handleSaveBiometrics = async () => {
    if (!voiceSecretSentence.trim()) {
      showToast.warning('Required Field', 'Please enter a valid secret phrase sentence.');
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await updateBiometrics({
        voiceSecretSentence: voiceSecretSentence.trim(),
        uri: refAudioUri || undefined,
      }).unwrap();

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToast.success('Biometrics Updated!', 'Your voice biometrics have been saved.');
      setIsBioModalOpen(false);
      refetchBiometrics();
    } catch (err: any) {
      console.error('Failed to update biometrics', err);
      showToast.error(
        'Update Failed',
        err?.data?.message || 'Failed to update voice biometrics.'
      );
    }
  };

  const handleOpenPwdModal = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setPwdErrors({});
    setIsPwdModalOpen(true);
  };

  const handleSavePassword = async () => {
    const nextErrs: typeof pwdErrors = {};
    if (!currentPassword) nextErrs.current = 'Current password is required';
    if (!isStrongPasswordValue(newPassword)) {
      nextErrs.next = 'Must be 8+ chars with A-Z, a-z, 0-9, and symbol';
    }
    if (confirmNewPassword !== newPassword) {
      nextErrs.confirm = 'Passwords do not match';
    }
    if (currentPassword && newPassword === currentPassword) {
      nextErrs.next = 'New password must differ from current password';
    }

    if (Object.keys(nextErrs).length > 0) {
      setPwdErrors(nextErrs);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setPwdErrors({});
    try {
      const res = await changePassword({ currentPassword, newPassword }).unwrap();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToast.success('Password Changed!', res.message || 'Use your new password on next sign-in.');
      setIsPwdModalOpen(false);
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setPwdErrors({
        form: err?.data?.message || 'Unable to update password right now.',
      });
    }
  };

  const handleLogout = async () => {
    try {
      await logoutAdmin().unwrap();
      dispatch(setAdmin(null));
      router.replace('/login');
    } catch (e) {
      console.error('Logout error:', e);
      dispatch(setAdmin(null));
      router.replace('/login');
    }
  };

  const bottomPadding = Math.max(115, insets.bottom + 104);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={['top']}
    >
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <StudioBackground />

      <Animated.View entering={FadeInDown.duration(400).springify()} style={styles.header}>
        <Text style={[styles.eyebrow, { color: theme.primary }]}>PREFERENCES</Text>
        <Text style={[styles.title, { color: theme.text }]}>Settings</Text>
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding }]}
      >
        {/* High-Contrast Admin Spotlight Card */}
        <Animated.View
          entering={FadeInDown.delay(80).springify().damping(18)}
          style={[
            styles.profileSpotlight,
            {
              backgroundColor: theme.spotlightBg,
              borderColor: theme.dark
                ? 'rgba(255,255,255,0.1)'
                : 'rgba(20,21,24,0.12)',
            },
          ]}
        >
          <View style={styles.spotlightOrb} />
          <StudioCrest
            size={62}
            label={admin?.name ? admin.name.substring(0, 2).toUpperCase() : 'BG'}
          />
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: theme.spotlightText }]}>
              {admin?.name || 'Bhagwan Gire'}
            </Text>
            <Text style={[styles.profileEmail, { color: theme.spotlightMuted }]}>
              {admin?.email || 'bhagwangire05@gmail.com'}
            </Text>
            <View style={styles.badge}>
              <View style={[styles.badgeDot, { backgroundColor: theme.primary }]} />
              <Text style={styles.badgeText}>SUPER ADMIN ACCESS</Text>
            </View>
          </View>
        </Animated.View>

        {/* Appearance Card */}
        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>APPEARANCE</Text>
        <GlassCard enteringDelay={140} style={styles.prefCard}>
          <View style={styles.toggleRow}>
            <Animated.View
              style={[
                styles.prefIconBox,
                { backgroundColor: theme.primaryGlow },
                themeIconStyle,
              ]}
            >
              <Feather
                name={theme.dark ? 'moon' : 'sun'}
                size={18}
                color={theme.primary}
              />
            </Animated.View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.toggleTitle, { color: theme.text }]}>
                {theme.dark ? 'Dark Studio Mode' : 'Editorial Light Mode'}
              </Text>
              <Text style={[styles.toggleDesc, { color: theme.textMuted }]}>
                {theme.dark
                  ? 'Obsidian #0E0F13 contrast with coral accents'
                  : 'Warm #F1F1F1 studio canvas with crisp ink'}
              </Text>
            </View>
            <Switch
              value={theme.dark}
              onValueChange={handleToggleTheme}
              color={theme.primary}
            />
          </View>
        </GlassCard>

        {/* Security Cards */}
        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>SECURITY</Text>
        <GlassCard
          enteringDelay={180}
          style={[styles.prefCard, { marginBottom: 12 }]}
          onPress={handleOpenPwdModal}
        >
          <View style={styles.securityRow}>
            <View
              style={[styles.prefIconBox, { backgroundColor: theme.primaryGlow }]}
            >
              <Feather name="lock" size={18} color={theme.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.securityTitle, { color: theme.text }]}>
                Change Login Password
              </Text>
              <Text style={[styles.securityDesc, { color: theme.textMuted }]}>
                Update your admin password securely
              </Text>
            </View>
            <View
              style={[
                styles.managePill,
                { backgroundColor: theme.primaryGlow, borderColor: theme.cardBorder },
              ]}
            >
              <Text style={[styles.activeText, { color: theme.primary }]}>Update</Text>
            </View>
          </View>
        </GlassCard>

        <GlassCard
          enteringDelay={215}
          style={styles.prefCard}
          onPress={handleOpenBioModal}
        >
          <View style={styles.securityRow}>
            <View
              style={[styles.prefIconBox, { backgroundColor: theme.primaryGlow }]}
            >
              <Feather name="mic" size={18} color={theme.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.securityTitle, { color: theme.text }]}>
                Voiceprint Biometrics
              </Text>
              <Text style={[styles.securityDesc, { color: theme.textMuted }]}>
                Phrase: &ldquo;{voiceSecretSentence}&rdquo; &middot;{' '}
                {biometrics?.hasVoiceReference ? 'Custom Voice' : 'Default Voice'}
              </Text>
            </View>
            <View
              style={[
                styles.managePill,
                { backgroundColor: theme.primaryGlow, borderColor: theme.cardBorder },
              ]}
            >
              <Text style={[styles.activeText, { color: theme.primary }]}>Manage</Text>
            </View>
          </View>
        </GlassCard>

        {/* System Status Card */}
        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>STUDIO INFO</Text>
        <GlassCard enteringDelay={250} style={styles.infoCard} contentStyle={{ padding: 0 }}>
          <View style={[styles.infoRow, { borderBottomColor: theme.divider }]}>
            <Text style={[styles.infoLabel, { color: theme.textMuted }]}>
              Design Language
            </Text>
            <Text style={[styles.infoValue, { color: theme.text }]}>
              Editorial Studio
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: theme.textMuted }]}>
              Session Status
            </Text>
            <Text style={[styles.infoValue, { color: theme.success }]}>
              Authenticated
            </Text>
          </View>
        </GlassCard>

        {/* Sign Out */}
        <HapticButton
          title="Sign Out of Panel"
          icon="log-out"
          variant="danger"
          onPress={handleLogout}
          loading={isLoading}
          style={styles.logoutBtn}
        />
      </ScrollView>

      {/* Slide-Up Biometrics Modal */}
      <Modal
        visible={isBioModalOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsBioModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              {
                backgroundColor: theme.dark ? '#141518' : '#FAFAFA',
                borderColor: theme.cardBorder,
              },
            ]}
          >
            <View style={styles.dragHandleWrap}>
              <View style={[styles.dragHandle, { backgroundColor: theme.divider }]} />
            </View>

            <View style={[styles.modalHeader, { borderBottomColor: theme.divider }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Feather name="mic" size={19} color={theme.primary} />
                <Text style={[styles.modalTitle, { color: theme.text }]}>
                  Voice Biometrics
                </Text>
              </View>
              <Pressable
                onPress={() => setIsBioModalOpen(false)}
                style={styles.closeBtn}
              >
                <Feather name="x" size={22} color={theme.text} />
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={styles.modalForm}
              keyboardShouldPersistTaps="handled"
            >
              <GlassCard intensity={12} style={styles.modalGroupCard}>
                <View style={styles.cardHeaderRow}>
                  <Feather name="lock" size={14} color={theme.primary} />
                  <Text style={[styles.cardHeaderTitle, { color: theme.text }]}>
                    Secret Phrase
                  </Text>
                </View>

                <Text style={[styles.modalDesc, { color: theme.textMuted }]}>
                  Spoken phrase required when signing in with voice recognition.
                </Text>

                <FormInput
                  label="Secret Sentence"
                  value={voiceSecretSentence}
                  onChangeText={setVoiceSecretSentence}
                  autoCapitalize="none"
                  hideLabelOnValue
                />

                <View
                  style={[
                    styles.phrasePreviewContainer,
                    {
                      backgroundColor: theme.primaryGlow,
                      borderColor: theme.cardBorder,
                    },
                  ]}
                >
                  <Text
                    style={[styles.phrasePreviewLabel, { color: theme.textMuted }]}
                  >
                    Spoken Phrase Signature
                  </Text>
                  <Text style={[styles.phrasePreviewText, { color: theme.primary }]}>
                    &ldquo;{voiceSecretSentence || 'hi Jarvis'}&rdquo;
                  </Text>
                </View>
              </GlassCard>

              <GlassCard intensity={12} style={styles.modalGroupCard}>
                <View style={styles.cardHeaderRow}>
                  <Feather name="shield" size={14} color={theme.primary} />
                  <Text style={[styles.cardHeaderTitle, { color: theme.text }]}>
                    Reference Voice Sample
                  </Text>
                </View>

                <Text style={[styles.modalDesc, { color: theme.textMuted }]}>
                  Tap &amp; hold the mic button and speak your secret phrase clearly.
                </Text>

                <View style={styles.recordContainer}>
                  <View style={styles.recordButtonWrapper}>
                    <Animated.View
                      style={[
                        styles.recordRipple,
                        {
                          borderColor: theme.primary,
                          backgroundColor: theme.primaryGlow,
                        },
                        ringAnimStyle,
                      ]}
                    />
                    <Pressable
                      onPressIn={startRecordingRef}
                      onPressOut={stopRecordingRef}
                      style={({ pressed }) => [
                        styles.recordButton,
                        {
                          backgroundColor: isRecording
                            ? theme.primary
                            : theme.dark
                            ? '#1E2027'
                            : '#FFFFFF',
                          borderColor: isRecording ? theme.primary : theme.cardBorder,
                          shadowColor: theme.primary,
                        },
                        pressed && { transform: [{ scale: 0.94 }] },
                      ]}
                    >
                      <Feather
                        name={isRecording ? 'activity' : 'mic'}
                        size={24}
                        color={isRecording ? '#FFFFFF' : theme.text}
                      />
                    </Pressable>
                  </View>

                  <View style={styles.statusTextContainer}>
                    {isRecording ? (
                      <View style={styles.statusRow}>
                        <Feather name="activity" size={14} color={theme.primary} />
                        <Text
                          style={[
                            styles.recordStatusText,
                            { color: theme.primary, fontWeight: '700' },
                          ]}
                        >
                          Recording... Release to save
                        </Text>
                      </View>
                    ) : refAudioUri ? (
                      <View style={styles.statusRow}>
                        <Feather name="check-circle" size={14} color={theme.success} />
                        <Text
                          style={[styles.recordStatusText, { color: theme.success }]}
                        >
                          Custom sample recorded!
                        </Text>
                      </View>
                    ) : biometrics?.hasVoiceReference ? (
                      <View style={styles.statusRow}>
                        <Feather name="shield" size={14} color={theme.success} />
                        <Text style={[styles.recordStatusText, { color: theme.text }]}>
                          Custom voice active
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.statusRow}>
                        <Feather name="info" size={14} color={theme.textMuted} />
                        <Text
                          style={[styles.recordStatusText, { color: theme.textMuted }]}
                        >
                          Using default reference voice
                        </Text>
                      </View>
                    )}
                    <Text
                      style={[
                        styles.recordSubStatusText,
                        { color: theme.textMuted },
                      ]}
                    >
                      {isRecording
                        ? 'Keep holding while speaking...'
                        : 'Tap & hold mic to re-record'}
                    </Text>
                  </View>
                </View>
              </GlassCard>

              <HapticButton
                title="Save Biometrics"
                icon="check"
                onPress={handleSaveBiometrics}
                loading={isUpdatingBiometrics}
                style={styles.saveBioBtn}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Slide-Up Change Password Modal */}
      <Modal
        visible={isPwdModalOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsPwdModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              {
                backgroundColor: theme.dark ? '#141518' : '#FAFAFA',
                borderColor: theme.cardBorder,
              },
            ]}
          >
            <View style={styles.dragHandleWrap}>
              <View style={[styles.dragHandle, { backgroundColor: theme.divider }]} />
            </View>

            <View style={[styles.modalHeader, { borderBottomColor: theme.divider }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Feather name="lock" size={19} color={theme.primary} />
                <Text style={[styles.modalTitle, { color: theme.text }]}>
                  Change Password
                </Text>
              </View>
              <Pressable
                onPress={() => setIsPwdModalOpen(false)}
                style={styles.closeBtn}
              >
                <Feather name="x" size={22} color={theme.text} />
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={styles.modalForm}
              keyboardShouldPersistTaps="handled"
            >
              {pwdErrors.form ? (
                <View
                  style={[
                    styles.errorBanner,
                    {
                      borderColor: theme.danger,
                      backgroundColor: theme.dark
                        ? 'rgba(239, 68, 68, 0.12)'
                        : 'rgba(220, 38, 38, 0.06)',
                    },
                  ]}
                >
                  <Text style={[styles.errorBannerText, { color: theme.danger }]}>
                    {pwdErrors.form}
                  </Text>
                </View>
              ) : null}

              <FormInput
                label="Current Password"
                icon="key"
                value={currentPassword}
                onChangeText={setCurrentPassword}
                touched={!!pwdErrors.current}
                error={pwdErrors.current}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />

              <FormInput
                label="New Password"
                icon="lock"
                value={newPassword}
                onChangeText={setNewPassword}
                touched={!!pwdErrors.next}
                error={pwdErrors.next}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />

              <PasswordStrength password={newPassword} />

              <FormInput
                label="Confirm New Password"
                icon="shield"
                value={confirmNewPassword}
                onChangeText={setConfirmNewPassword}
                touched={!!pwdErrors.confirm}
                error={pwdErrors.confirm}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />

              <HapticButton
                title="Update Password"
                icon="check"
                onPress={handleSavePassword}
                loading={isChangingPassword}
                style={styles.saveBioBtn}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    marginTop: 12,
    marginBottom: 18,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.6,
    marginBottom: 2,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  profileSpotlight: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 26,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 6,
  },
  spotlightOrb: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(252, 71, 120, 0.2)',
    top: -40,
    right: -40,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  profileEmail: {
    fontSize: 13,
    marginTop: 2,
    marginBottom: 10,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  sectionTitle: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 10,
    marginLeft: 4,
  },
  prefCard: {
    marginBottom: 22,
  },
  prefIconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toggleTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  toggleDesc: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  securityRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  securityTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  securityDesc: {
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  managePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    marginLeft: 8,
  },
  activeText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  infoCard: {
    marginBottom: 26,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
  },
  infoLabel: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  logoutBtn: {
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    height: Math.min(650, screenHeight * 0.85),
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
  },
  dragHandleWrap: {
    alignItems: 'center',
    paddingTop: 10,
  },
  dragHandle: {
    width: 42,
    height: 4,
    borderRadius: 2,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  closeBtn: {
    padding: 4,
  },
  modalForm: {
    padding: 22,
    paddingBottom: 40,
    gap: 16,
  },
  modalGroupCard: {},
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  cardHeaderTitle: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  modalDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },
  phrasePreviewContainer: {
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 4,
  },
  phrasePreviewLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  phrasePreviewText: {
    fontSize: 16,
    fontWeight: '700',
    fontStyle: 'italic',
  },
  recordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 16,
  },
  recordButtonWrapper: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    width: 70,
    height: 70,
  },
  recordRipple: {
    position: 'absolute',
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 2,
  },
  recordButton: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
    zIndex: 2,
  },
  statusTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  recordStatusText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  recordSubStatusText: {
    fontSize: 11.5,
    marginTop: 3,
  },
  saveBioBtn: {
    marginTop: 4,
  },
  errorBanner: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
  },
  errorBannerText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 18,
  },
});
