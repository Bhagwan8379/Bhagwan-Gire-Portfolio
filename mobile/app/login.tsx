import React, { useState } from 'react';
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
import { useAdminLoginMutation } from '../redux/api/authApi';
import { FormInput } from '../components/form-input';
import { HapticButton } from '../components/haptic-button';
import { GlassCard } from '../components/glass-card';
import { StudioBackground } from '../components/studio-background';
import { StudioCrest } from '../components/studio-crest';
import { StatusBar } from 'expo-status-bar';
import { useAppTheme } from '../theme/useTheme';

export default function Login() {
  const router = useRouter();
  const theme = useAppTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{
    username?: string;
    password?: string;
    form?: string;
  }>({});

  const [loginAdmin, { isLoading }] = useAdminLoginMutation();

  const validateForm = () => {
    const tempErrors: any = {};
    if (!username) tempErrors.username = 'Username (Email or Mobile) is required';
    if (!password) tempErrors.password = 'Password is required';
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;
    setErrors({});

    try {
      await loginAdmin({ username, password }).unwrap();
      router.replace('/splash');
    } catch (err: any) {
      console.error('Login error details:', err);
      const errMsg =
        err?.data?.message ||
        err?.data?.error ||
        'Authentication failed. Please check your credentials.';
      setErrors({ form: errMsg });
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
          entering={FadeInDown.duration(500).springify().damping(18)}
          style={styles.header}
        >
          <StudioCrest size={72} />

          <View
            style={[
              styles.editionPill,
              { backgroundColor: theme.card, borderColor: theme.cardBorder },
            ]}
          >
            <View style={[styles.dot, { backgroundColor: theme.primary }]} />
            <Text style={[styles.editionText, { color: theme.textSecondary }]}>
              PORTFOLIO STUDIO · ADMIN
            </Text>
          </View>

          <Text style={[styles.title, { color: theme.text }]}>Welcome back.</Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            Sign in with credentials or voiceprint to manage projects, timeline, and inbox.
          </Text>
        </Animated.View>

        <GlassCard enteringDelay={120} style={styles.formCard} intensity={26}>
          {errors.form ? (
            <Animated.View
              entering={FadeInDown.duration(220)}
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

          <FormInput
            label="Email or Mobile"
            icon="mail"
            value={username}
            onChangeText={setUsername}
            touched={!!errors.username}
            error={errors.username}
            autoCapitalize="none"
            keyboardType="email-address"
            autoCorrect={false}
          />

          <FormInput
            label="Password"
            icon="lock"
            value={password}
            onChangeText={setPassword}
            touched={!!errors.password}
            error={errors.password}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />

          <View style={styles.forgotRow}>
            <Pressable onPress={() => router.push('/forgot-password')}>
              <Text style={[styles.forgotText, { color: theme.primary }]}>
                Forgot / Change Password?
              </Text>
            </Pressable>
          </View>

          <HapticButton
            title="Authenticate"
            icon="arrow-right"
            onPress={handleLogin}
            loading={isLoading}
            style={styles.submitBtn}
          />

          <View style={styles.dividerContainer}>
            <View style={[styles.dividerLine, { backgroundColor: theme.divider }]} />
            <Text style={[styles.dividerText, { color: theme.textMuted }]}>OR</Text>
            <View style={[styles.dividerLine, { backgroundColor: theme.divider }]} />
          </View>

          <HapticButton
            title="Voice Recognition Login"
            icon="mic"
            variant="secondary"
            onPress={() => router.push('/voice-login')}
            style={styles.voiceBtn}
          />
        </GlassCard>

        <Animated.Text
          entering={FadeInUp.delay(240)}
          style={[styles.footerText, { color: theme.textMuted }]}
        >
          Secure Biometric &amp; Token Authentication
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
    paddingTop: 56,
    paddingBottom: 36,
  },
  header: {
    alignItems: 'center',
    marginBottom: 26,
  },
  editionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    marginTop: 18,
    marginBottom: 14,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  editionText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.8,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '400',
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
  submitBtn: {
    marginTop: 4,
    marginBottom: 14,
  },
  forgotRow: {
    alignItems: 'flex-end',
    marginTop: -6,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  forgotText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginHorizontal: 14,
  },
  voiceBtn: {
    marginTop: 10,
  },
  footerText: {
    fontSize: 11.5,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 26,
    letterSpacing: 0.4,
  },
});
