import React, { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, Dimensions, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch } from 'react-redux';
import { useAdminLoginMutation } from '../redux/api/authApi';
import { setAdmin } from '../redux/slices/authSlice';
import { FormInput } from '../components/form-input';
import { HapticButton } from '../components/haptic-button';
import { GlassCard } from '../components/glass-card';
import { StatusBar } from 'expo-status-bar';
import { useAppTheme } from '../theme/useTheme';

const { width } = Dimensions.get('window');

export default function Login() {
  const router = useRouter();
  const dispatch = useDispatch();
  const theme = useAppTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ username?: string; password?: string; form?: string }>({});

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
      // The endpoint accepts { username, password }
      const response = await loginAdmin({ username, password }).unwrap();
      
      // Save to Redux and Secure Store (the baseQuery automatic Cookie parser handles saving the token!)
      router.replace('/splash');
    } catch (err: any) {
      console.error('Login error details:', err);
      const errMsg = err?.data?.message || err?.data?.error || 'Authentication failed. Please check your credentials.';
      setErrors({ form: errMsg });
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Background ambient lighting */}
        <View style={[styles.ambientLight, { backgroundColor: theme.primaryGlow }]} />

        <View style={styles.header}>
          <View style={[styles.logoBadge, { borderColor: theme.primary, backgroundColor: theme.dark ? '#111115' : '#FFFFFF' }]}>
            <Text style={[styles.logoText, { color: theme.text }]}>BG</Text>
          </View>
          <Text style={[styles.title, { color: theme.text }]}>Welcome back</Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>Enter credentials to access the portfolio admin</Text>
        </View>

        <GlassCard style={styles.formCard} intensity={25}>
          {errors.form && (
            <View style={[styles.errorBanner, { borderColor: theme.danger, backgroundColor: theme.dark ? 'rgba(239, 68, 68, 0.08)' : 'rgba(239, 68, 68, 0.05)' }]}>
              <Text style={[styles.errorBannerText, { color: theme.danger }]}>{errors.form}</Text>
            </View>
          )}

          <FormInput
            label="Email or Mobile"
            value={username}
            onChangeText={setUsername}
            touched={!!errors.username}
            error={errors.username}
            autoCapitalize="none"
            keyboardType="email-address"
            autoCorrect={false}
            hideLabelOnValue={true}
          />

          <FormInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            touched={!!errors.password}
            error={errors.password}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            hideLabelOnValue={true}
          />

          <HapticButton
            title="Authenticate"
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
            variant="secondary"
            onPress={() => router.push('/voice-login')}
            style={styles.voiceBtn}
          />
        </GlassCard>

        <Text style={[styles.footerText, { color: theme.textMuted }]}>Secure 256-bit Biometric Authentication</Text>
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
    padding: 24,
    paddingTop: 60,
  },
  ambientLight: {
    position: 'absolute',
    width: width * 1.2,
    height: width * 1.2,
    borderRadius: (width * 1.2) / 2,
    backgroundColor: 'rgba(196, 155, 11, 0.025)',
    top: -100,
    right: -100,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#111115',
    borderWidth: 1,
    borderColor: '#C49B0B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#C49B0B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 14,
    fontWeight: '400',
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 20,
  },
  formCard: {
    width: '100%',
    padding: 20,
  },
  errorBanner: {
    backgroundColor: 'rgba(229, 57, 53, 0.1)',
    borderWidth: 1,
    borderColor: '#E53935',
    borderRadius: 6,
    padding: 12,
    marginBottom: 20,
  },
  errorBannerText: {
    color: '#FF8A80',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 18,
  },
  submitBtn: {
    marginTop: 8,
    marginBottom: 16,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  dividerText: {
    color: 'rgba(255, 255, 255, 0.25)',
    fontSize: 12,
    fontWeight: '700',
    marginHorizontal: 16,
  },
  voiceBtn: {
    marginTop: 16,
  },
  footerText: {
    color: 'rgba(255, 255, 255, 0.25)',
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 32,
    letterSpacing: 0.5,
  },
});
