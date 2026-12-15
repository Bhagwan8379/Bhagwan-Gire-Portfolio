import React, { useEffect } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store, RootState } from '../redux/store';
import { setAdmin, setInitialized, setDarkMode } from '../redux/slices/authSlice';
import * as SecureStore from '../utils/storage';
import { Stack, useRouter, useSegments } from 'expo-router';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Provider as PaperProvider, MD3DarkTheme, MD3LightTheme } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import Toast from 'react-native-toast-message';
import { toastConfig } from '../components/toast-config';
import { StudioCrest } from '../components/studio-crest';
import { StudioBackground } from '../components/studio-background';
import { useAppTheme } from '../theme/useTheme';

// Suppress the non-fatal "Unable to activate keep awake" dev-client notice
const suppressedErrors = ['Unable to activate keep awake'];
const originalConsoleError = console.error;
console.error = (...args: any[]) => {
  const message = args[0]?.toString?.() ?? '';
  if (suppressedErrors.some((e) => message.includes(e))) return;
  originalConsoleError(...args);
};

function Initializer() {
  const dispatch = useDispatch();
  const router = useRouter();
  const segments = useSegments();
  const theme = useAppTheme();
  const { admin, isInitialized } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const adminUserStr = await SecureStore.getItemAsync('AdminUser');
        const token = await SecureStore.getItemAsync('AdminToken');
        const darkModeStr = await SecureStore.getItemAsync('DarkMode');

        if (adminUserStr && token) {
          dispatch(setAdmin(JSON.parse(adminUserStr)));
        }
        if (darkModeStr !== null) {
          dispatch(setDarkMode(darkModeStr === 'true'));
        }
      } catch (e) {
        console.error('Failed to restore admin session:', e);
      } finally {
        dispatch(setInitialized(true));
      }
    };

    initializeAuth();
  }, [dispatch]);

  useEffect(() => {
    if (!isInitialized) return;

    const firstSegment = segments[0];
    const inAuthGroup =
      firstSegment === 'login' ||
      firstSegment === 'voice-login' ||
      firstSegment === 'forgot-password' ||
      firstSegment === 'splash';
    const hasActiveSession = !!admin;

    if (!hasActiveSession && !inAuthGroup) {
      router.replace('/login');
    } else if (
      hasActiveSession &&
      (!firstSegment ||
        firstSegment === 'login' ||
        firstSegment === 'voice-login' ||
        firstSegment === 'forgot-password')
    ) {
      router.replace('/(tabs)');
    }
  }, [admin, isInitialized, segments, router]);

  if (!isInitialized) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <StudioBackground />
        <StudioCrest size={76} />
        <ActivityIndicator size="small" color={theme.primary} style={{ marginTop: 22 }} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade_from_bottom' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="voice-login" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="splash" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
    </Stack>
  );
}

function RootLayoutContent() {
  const isDarkMode = useSelector((state: RootState) => state.auth.isDarkMode !== false);
  const paperTheme = isDarkMode ? MD3DarkTheme : MD3LightTheme;
  const navTheme = isDarkMode ? DarkTheme : DefaultTheme;

  return (
    <PaperProvider theme={paperTheme}>
      <ThemeProvider value={navTheme}>
        <Initializer />
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        <Toast config={toastConfig} />
      </ThemeProvider>
    </PaperProvider>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <RootLayoutContent />
    </Provider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
