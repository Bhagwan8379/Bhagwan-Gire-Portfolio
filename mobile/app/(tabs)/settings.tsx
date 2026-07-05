import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, Text, ScrollView, Platform, Pressable, Modal, ActivityIndicator } from 'react-native';
import { showToast } from '../../utils/toast';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { setAdmin, toggleTheme } from '../../redux/slices/authSlice';
import { useAdminLogoutMutation, useGetBiometricsQuery, useUpdateBiometricsMutation } from '../../redux/api/authApi';
import { GlassCard } from '../../components/glass-card';
import { HapticButton } from '../../components/haptic-button';
import { FormInput } from '../../components/form-input';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';
import { Switch } from 'react-native-paper';
import { useAppTheme } from '../../theme/useTheme';

export default function SettingsTab() {
  const router = useRouter();
  const dispatch = useDispatch();
  const theme = useAppTheme();
  const { admin } = useSelector((state: RootState) => state.auth);
  const [logoutAdmin, { isLoading }] = useAdminLogoutMutation();

  const { data: biometrics, refetch: refetchBiometrics } = useGetBiometricsQuery();
  const [updateBiometrics, { isLoading: isUpdatingBiometrics }] = useUpdateBiometricsMutation();

  // Biometrics Modal State
  const [isBioModalOpen, setIsBioModalOpen] = useState(false);
  const [voiceSecretSentence, setVoiceSecretSentence] = useState('hi Jarvis');
  const [refAudioUri, setRefAudioUri] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [permissionResponse, requestPermission] = Audio.usePermissions();

  // Audio Recording Refs
  const recordingRef = useRef<Audio.Recording | null>(null);
  const isRecordingRef = useRef(false);
  const isPreparingRef = useRef(false);
  const startTimeRef = useRef(0);

  useEffect(() => {
    if (biometrics?.voiceSecretSentence) {
      setVoiceSecretSentence(biometrics.voiceSecretSentence);
    }
  }, [biometrics]);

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
          showToast.warning('Permission Denied', 'Microphone permissions are required to record a reference sample.');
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
      startTimeRef.current = Date.now();

      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      if (!isRecordingRef.current) {
        await newRecording.stopAndUnloadAsync();
        setIsRecording(false);
        return;
      }

      recordingRef.current = newRecording;
    } catch (err) {
      console.error('Failed to start recording reference', err);
      setIsRecording(false);
      isRecordingRef.current = false;
    } finally {
      isPreparingRef.current = false;
    }
  };

  const stopRecordingRef = async () => {
    isRecordingRef.current = false;
    setIsRecording(false);

    const duration = Date.now() - startTimeRef.current;
    const activeRecording = recordingRef.current;
    if (!activeRecording) return;

    recordingRef.current = null;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      await activeRecording.stopAndUnloadAsync();
      if (duration < 800) {
        showToast.warning('Too Short', 'Speak clearly. The recording must be at least 1 second.');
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
        uri: refAudioUri || undefined
      }).unwrap();

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToast.success('Biometrics Updated!', 'Your voice biometrics have been saved successfully.');
      setIsBioModalOpen(false);
      refetchBiometrics();
    } catch (err: any) {
      console.error('Failed to update biometrics', err);
      showToast.error('Update Failed', err?.data?.message || 'Failed to update voice biometrics.');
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

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Profile Card */}
        <GlassCard
          style={styles.profileCard}
          contentStyle={styles.profileCardContent}
        >
          {/* Left: Profile Symbol */}
          <View style={[styles.avatar, { backgroundColor: theme.primary, borderColor: theme.cardBorder }]}>
            <Text style={styles.avatarText}>
              {admin?.name ? admin.name.substring(0, 2).toUpperCase() : 'AD'}
            </Text>
          </View>
          {/* Right: Profile Info in sequence */}
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: theme.text }]}>{admin?.name || 'Super Admin'}</Text>
            <Text style={[styles.profileEmail, { color: theme.textMuted }]}>{admin?.email || 'admin@portfolio.com'}</Text>
            <View style={[styles.badge, { backgroundColor: theme.primaryGlow, borderColor: theme.cardBorder }]}>
              <Text style={[styles.badgeText, { color: theme.primary }]}>Super Admin Access</Text>
            </View>
          </View>
        </GlassCard>


        {/* Theme Settings Mode Toggle */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>App Preferences</Text>
        <Text style={[styles.sectionDesc, { color: theme.textMuted }]}>Toggle light/dark appearance for this application.</Text>
        <GlassCard style={styles.themeToggleCard}>
          <View style={styles.toggleRow}>
            <Feather name={theme.dark ? "moon" : "sun"} size={20} color={theme.primary} style={{ marginRight: 16 }} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.toggleTitle, { color: theme.text }]}>Dark Theme</Text>
              <Text style={[styles.toggleDesc, { color: theme.textMuted }]}>
                {theme.dark ? "Obsidian neon theme is active" : "Light clean theme is active"}
              </Text>
            </View>
            <Switch
              value={theme.dark}
              onValueChange={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                dispatch(toggleTheme());
              }}
              color={theme.primary}
            />
          </View>
        </GlassCard>

        {/* Security Biometrics */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Biometric Security</Text>
        <GlassCard style={styles.securityCard} onPress={handleOpenBioModal}>
          <View style={styles.securityRow}>
            <Feather name="mic" size={20} color={theme.primary} style={{ marginRight: 16 }} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.securityTitle, { color: theme.text }]}>Voiceprint Biometrics</Text>
              <Text style={[styles.securityDesc, { color: theme.textMuted }]}>
                Sentence: <Text style={{ fontStyle: 'italic', color: theme.primary }}>"{voiceSecretSentence}"</Text> • Sample: {biometrics?.hasVoiceReference ? "Custom Voice" : "Default Voice"}
              </Text>
            </View>
            <Text style={[styles.activeText, { color: theme.primary }]}>Manage</Text>
          </View>
        </GlassCard>


        {/* Sign Out Button */}
        <HapticButton
          title="Sign Out of Panel"
          variant="secondary"
          onPress={handleLogout}
          loading={isLoading}
          style={[
            styles.logoutBtn,
            {
              backgroundColor: theme.dark ? 'rgba(239, 68, 68, 0.08)' : '#FEE2E2',
              borderColor: theme.dark ? 'rgba(239, 68, 68, 0.2)' : 'rgba(220, 38, 38, 0.15)',
            }
          ]}
          textStyle={{ color: theme.danger }}
        />
      </ScrollView>

      {/* Slide-Up Biometrics Settings Modal */}
      <Modal
        visible={isBioModalOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsBioModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.dark ? '#0F0F12' : '#FFFFFF', borderColor: theme.cardBorder }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.divider }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Feather name="mic" size={20} color={theme.primary} />
                <Text style={[styles.modalTitle, { color: theme.text }]}>Voice Biometrics</Text>
              </View>
              <Pressable onPress={() => setIsBioModalOpen(false)} style={styles.closeBtn}>
                <Feather name="x" size={24} color={theme.text} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.modalForm} keyboardShouldPersistTaps="handled">
              {/* Secret Phrase Configuration Group */}
              <GlassCard intensity={10} style={styles.modalGroupCard}>
                <View style={styles.cardHeaderRow}>
                  <Feather name="lock" size={15} color={theme.primary} />
                  <Text style={[styles.cardHeaderTitle, { color: theme.text }]}>Secret Phrase Config</Text>
                </View>

                <Text style={[styles.modalDesc, { color: theme.textMuted }]}>
                  This is the text the admin must speak during voice verification login.
                </Text>

                <FormInput
                  label="Secret Sentence"
                  value={voiceSecretSentence}
                  onChangeText={setVoiceSecretSentence}
                  autoCapitalize="none"
                  hideLabelOnValue
                />

                <View style={[styles.phrasePreviewContainer, { backgroundColor: theme.dark ? 'rgba(124, 58, 237, 0.08)' : 'rgba(124, 58, 237, 0.04)', borderColor: theme.cardBorder }]}>
                  <Text style={[styles.phrasePreviewLabel, { color: theme.textMuted }]}>Spoken Phrase Signature:</Text>
                  <Text style={[styles.phrasePreviewText, { color: theme.primary }]}>
                    "{voiceSecretSentence || 'hi Jarvis'}"
                  </Text>
                </View>
              </GlassCard>

              {/* Reference Voice Sample Group */}
              <GlassCard intensity={10} style={[styles.modalGroupCard, { marginTop: 8 }]}>
                <View style={styles.cardHeaderRow}>
                  <Feather name="shield" size={15} color={theme.primary} />
                  <Text style={[styles.cardHeaderTitle, { color: theme.text }]}>Reference Voice Sample</Text>
                </View>

                <Text style={[styles.modalDesc, { color: theme.textMuted }]}>
                  Hold the button below and speak clearly saying your secret sentence to record a custom voiceprint.
                </Text>

                {/* Recorder UI */}
                <View style={styles.recordContainer}>
                  <View style={styles.recordButtonWrapper}>
                    {isRecording && (
                      <View style={[styles.recordRipple, { borderColor: theme.primary, backgroundColor: theme.primaryGlow }]} />
                    )}
                    <Pressable
                      onPressIn={startRecordingRef}
                      onPressOut={stopRecordingRef}
                      style={({ pressed }) => [
                        styles.recordButton,
                        {
                          backgroundColor: theme.dark ? '#18181C' : '#FFFFFF',
                          borderColor: isRecording ? theme.primary : theme.cardBorder,
                          shadowColor: theme.primary,
                        },
                        pressed && styles.recordButtonPressed,
                        isRecording && styles.recordButtonActive,
                      ]}
                    >
                      <Feather
                        name={isRecording ? 'activity' : 'mic'}
                        size={26}
                        color={isRecording ? theme.primary : theme.text}
                      />
                    </Pressable>
                  </View>

                  <View style={styles.statusTextContainer}>
                    {isRecording ? (
                      <View style={styles.statusRow}>
                        <Feather name="activity" size={14} color={theme.primary} />
                        <Text style={[styles.recordStatusText, { color: theme.primary, fontWeight: '700' }]}>
                          Recording... Release to save
                        </Text>
                      </View>
                    ) : refAudioUri ? (
                      <View style={styles.statusRow}>
                        <Feather name="check-circle" size={14} color={theme.success} />
                        <Text style={[styles.recordStatusText, { color: theme.success, fontWeight: '600' }]}>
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
                        <Text style={[styles.recordStatusText, { color: theme.textMuted }]}>
                          Using default reference voice
                        </Text>
                      </View>
                    )}
                    <Text style={[styles.recordSubStatusText, { color: theme.textMuted }]}>
                      {isRecording ? 'Keep holding...' : 'Tap & hold the mic to record'}
                    </Text>
                  </View>
                </View>
              </GlassCard>

              <HapticButton
                title="Save Biometrics"
                onPress={handleSaveBiometrics}
                loading={isUpdatingBiometrics}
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
    paddingHorizontal: 24,
    marginTop: 16,
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 120 : 80,
  },
  profileCard: {
    marginBottom: 32,
  },
  profileCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 8,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
    flexShrink: 0,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 1,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700',
  },
  profileEmail: {
    fontSize: 13,
    fontWeight: '400',
    marginTop: 2,
    marginBottom: 8,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 4,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 8,
  },
  sectionDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 16,
  },
  themeList: {
    gap: 14,
    marginBottom: 32,
  },
  themePressable: {
    width: '100%',
  },
  themeCard: {
    padding: 18,
    borderRadius: 20,
  },
  themeCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  themeInfo: {
    flex: 1,
    marginRight: 16,
  },
  themeName: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  themeDesc: {
    fontSize: 12.5,
    lineHeight: 16,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  themeToggleCard: {
    padding: 20,
    borderRadius: 8,
    marginBottom: 32,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toggleTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  toggleDesc: {
    fontSize: 12.5,
    marginTop: 2,
    lineHeight: 16,
  },
  securityCard: {
    padding: 20,
    borderRadius: 8,
    marginBottom: 32,
  },
  securityRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  securityTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  securityDesc: {
    fontSize: 12.5,
    marginTop: 2,
    lineHeight: 16,
  },
  activeText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  infoCard: {
    padding: 0,
    borderRadius: 20,
    marginBottom: 32,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1.5,
  },
  infoLabel: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  logoutBtn: {
    height: 52,
    borderRadius: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    height: 620,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1.5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginLeft: 8,
  },
  closeBtn: {
    padding: 4,
  },
  modalForm: {
    padding: 24,
    paddingBottom: 40,
  },
  modalGroupCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  cardHeaderTitle: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  modalDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },
  phrasePreviewContainer: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 12,
  },
  phrasePreviewLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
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
    marginTop: 8,
    gap: 16,
  },
  recordButtonWrapper: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    width: 68,
    height: 68,
  },
  recordRipple: {
    position: 'absolute',
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 2,
    opacity: 0.4,
  },
  recordButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 2,
  },
  recordButtonPressed: {
    transform: [{ scale: 0.95 }],
  },
  recordButtonActive: {
    shadowOpacity: 0.3,
    shadowRadius: 12,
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
    fontSize: 11,
    marginTop: 2,
  },
  saveBioBtn: {
    height: 54,
    borderRadius: 12,
    marginTop: 8,
  },
});
