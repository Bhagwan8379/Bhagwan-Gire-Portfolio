import React, { useEffect } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store, RootState } from '../redux/store';
import { setAdmin, setInitialized, setDarkMode } from '../redux/slices/authSlice';
import * as SecureStore from '../utils/storage';
import { Stack, useRouter, useSegments } from 'expo-router';
import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Provider as PaperProvider, MD3DarkTheme, MD3LightTheme } from 'react-native-paper';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import Toast from 'react-native-toast-message';
import { toastConfig } from '../components/toast-config';

// Suppress the non-fatal "Unable to activate keep awake" error thrown by Expo's
// internal dev client (expo-keep-awake). This is a known Expo issue that surfaces
// on certain devices/emulators and does NOT affect app functionality.
if (typeof global !== 'undefined') {
  const originalHandler = (global as any).ErrorUtils?.getGlobalHandler?.();
  (global as any).__expoKeepAwakeErrorSuppressed = true;
}

// Handle unhandled promise rejections from expo-keep-awake in dev mode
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
  }, []);

  useEffect(() => {
    if (!isInitialized) return;

    const inAuthGroup = segments[0] === 'login' || segments[0] === 'voice-login' || segments[0] === 'splash';
    const hasActiveSession = !!admin;

    if (!hasActiveSession && !inAuthGroup) {
      // Redirect to login if not authenticated
      router.replace('/login');
    } else if (hasActiveSession && (segments[0] === 'login' || segments[0] === 'voice-login')) {
      // Redirect authenticated user away from login to dashboard
      router.replace('/(tabs)');
    }
  }, [admin, isInitialized, segments]);

  if (!isInitialized) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8B5CF6" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade_from_bottom' }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="voice-login" />
      <Stack.Screen name="splash" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

function RootLayoutContent() {
  const isDarkMode = useSelector((state: RootState) => state.auth.isDarkMode !== false);
  const paperTheme = isDarkMode ? MD3DarkTheme : MD3LightTheme;

  return (
    <PaperProvider theme={paperTheme}>
      <ThemeProvider value={DarkTheme}>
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
    backgroundColor: '#0A0A0C',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
