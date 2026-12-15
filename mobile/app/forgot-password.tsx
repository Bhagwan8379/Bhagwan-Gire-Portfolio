import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import {
  useForgotPasswordMutation,
  useResetPasswordMutation,
} from '../redux/api/authApi';
import { FormInput } from '../components/form-input';
import { HapticButton } from '../components/haptic-button';
import { GlassCard } from '../components/glass-card';
import { StudioBackground } from '../components/studio-background';
import { StudioCrest } from '../components/studio-crest';
import {
  PasswordStrength,
  isStrongPasswordValue,
} from '../components/password-strength';
import { showToast } from '../utils/toast';
import { useAppTheme } from '../theme/useTheme';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const theme = useAppTheme();

  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const [errors, setErrors] = useState<{
    email?: string;
    otp?: string;
    newPassword?: string;
    confirmPassword?: string;
    form?: string;
  }>({});

  const [forgotPassword, { isLoading: isSendingOtp }] = useForgotPasswordMutation();
  const [resetPassword, { isLoading: isResetting }] = useResetPasswordMutation();

  useEffect(() => {
    if (resendTimer <= 0) return undefined;
    const id = setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
    return () => clearTimeout(id);
  }, [resendTimer]);

  const handleSendOtp = async () => {
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrors({ email: 'Enter a valid admin email address' });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setErrors({});
    try {
      const res = await forgotPassword({ email: trimmed }).unwrap();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToast.success('Code Sent', res.message || 'Check your email for the 6-digit OTP.');
      setStep('reset');
      setResendTimer(30);
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setErrors({
        form: err?.data?.message || 'Unable to send OTP email right now.',
      });
    }
  };

  const handleResetPassword = async () => {
    const nextErrors: typeof errors = {};
    const cleanOtp = otp.trim();

    if (!/^\d{6}$/.test(cleanOtp)) {
      nextErrors.otp = 'Enter the 6-digit code sent to your email';
    }
    if (!isStrongPasswordValue(newPassword)) {
      nextErrors.newPassword =
        'Must be 8+ chars with uppercase, lowercase, number, and symbol';
    }
    if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setErrors({});
    try {
      const res = await resetPassword({
        email: email.trim(),
        otp: cleanOtp,
        newPassword,
      }).unwrap();

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      showToast.success(
        'Password Updated!',
        res.message || 'Sign in with your new password.'
      );
      router.replace('/login');
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setErrors({
        form: err?.data?.message || 'Failed to reset password. Please check your OTP.',
      });
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <StudioBackground />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          entering={FadeInDown.duration(450).springify().damping(18)}
          style={styles.header}
        >
          <StudioCrest size={66} />

          <View
            style={[
              styles.badgePill,
              { backgroundColor: theme.card, borderColor: theme.cardBorder },
            ]}
          >
            <View style={[styles.dot, { backgroundColor: theme.primary }]} />
            <Text style={[styles.badgeText, { color: theme.textSecondary }]}>
              {step === 'email' ? 'STEP 01 · EMAIL VERIFY' : 'STEP 02 · NEW PASSWORD'}
            </Text>
          </View>

          <Text style={[styles.title, { color: theme.text }]}>
            {step === 'email' ? 'Reset Password.' : 'Create New Password.'}
          </Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            {step === 'email'
              ? 'Enter your registered admin email to receive a 6-digit OTP.'
              : `Enter the 6-digit OTP sent to ${email.trim()} and choose a strong password.`}
          </Text>
        </Animated.View>

        <GlassCard enteringDelay={110} style={styles.formCard} intensity={26}>
          {errors.form ? (
            <Animated.View
              entering={FadeInDown.duration(200)}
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
                {errors.form}
              </Text>
            </Animated.View>
          ) : null}

          {step === 'email' ? (
            <Animated.View entering={FadeInDown.duration(280)}>
              <FormInput
                label="Admin Email"
                icon="mail"
                value={email}
                onChangeText={setEmail}
                touched={!!errors.email}
                error={errors.email}
                autoCapitalize="none"
                keyboardType="email-address"
                autoCorrect={false}
              />

              <HapticButton
                title="Send 6-Digit OTP"
                icon="send"
                onPress={handleSendOtp}
                loading={isSendingOtp}
                style={styles.primaryBtn}
              />
            </Animated.View>
          ) : (
            <Animated.View entering={FadeInDown.duration(280)}>
              <FormInput
                label="6-Digit OTP Code"
                icon="key"
                value={otp}
                onChangeText={(text) => setOtp(text.replace(/[^0-9]/g, '').slice(0, 6))}
                touched={!!errors.otp}
                error={errors.otp}
                keyboardType="number-pad"
                maxLength={6}
              />

              <View style={styles.resendRow}>
                <Pressable
                  onPress={() => {
                    if (resendTimer === 0 && !isSendingOtp) {
                      handleSendOtp();
                    }
                  }}
                  disabled={resendTimer > 0 || isSendingOtp}
                >
                  <Text
                    style={[
                      styles.resendText,
                      {
                        color: resendTimer > 0 ? theme.textMuted : theme.primary,
                      },
                    ]}
                  >
                    {resendTimer > 0
                      ? `Resend OTP in ${resendTimer}s`
                      : 'Resend OTP Code'}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    setStep('email');
                    setErrors({});
                  }}
                >
                  <Text style={[styles.changeEmailText, { color: theme.textMuted }]}>
                    Change Email
                  </Text>
                </Pressable>
              </View>

              <FormInput
                label="New Password"
                icon="lock"
                value={newPassword}
                onChangeText={setNewPassword}
                touched={!!errors.newPassword}
                error={errors.newPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />

              <PasswordStrength password={newPassword} />

              <FormInput
                label="Confirm New Password"
                icon="shield"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                touched={!!errors.confirmPassword}
                error={errors.confirmPassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
              />

              <HapticButton
                title="Reset & Update Password"
                icon="check"
                onPress={handleResetPassword}
                loading={isResetting}
                style={styles.primaryBtn}
              />
            </Animated.View>
          )}

          <Pressable
            onPress={() => router.back()}
            style={styles.backLinkRow}
          >
            <Feather name="arrow-left" size={14} color={theme.textSecondary} />
            <Text style={[styles.backLinkText, { color: theme.textSecondary }]}>
              Back to Sign In
            </Text>
          </Pressable>
        </GlassCard>

        <Animated.Text
          entering={FadeInUp.delay(220)}
          style={[styles.footerText, { color: theme.textMuted }]}
        >
          OTP expires automatically after 10 minutes
        </Animated.Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 22,
    paddingTop: 54,
    paddingBottom: 36,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    marginTop: 16,
    marginBottom: 14,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13.5,
    textAlign: 'center',
    paddingHorizontal: 14,
    lineHeight: 20,
  },
  formCard: {
    width: '100%',
  },
  errorBanner: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 18,
  },
  errorBannerText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 18,
  },
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: -6,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  resendText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  changeEmailText: {
    fontSize: 12,
    fontWeight: '600',
  },
  primaryBtn: {
    marginTop: 6,
    marginBottom: 14,
  },
  backLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  backLinkText: {
    fontSize: 13,
    fontWeight: '600',
  },
  footerText: {
    fontSize: 11.5,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 22,
  },
});
