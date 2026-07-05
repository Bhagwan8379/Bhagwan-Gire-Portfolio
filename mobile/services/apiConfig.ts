import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Detect the local machine IP for testing on physical devices/emulators
const getLocalIp = () => {
  const debuggerHost = Constants.expoConfig?.hostUri;
  if (debuggerHost) {
    const ip = debuggerHost.split(':')[0];
    return `http://${ip}:5000`;
  }
  // Fallbacks
  return Platform.OS === 'android' ? 'http://10.0.2.2:5000' : 'http://localhost:5000';
};

export const BASE_URL = __DEV__
  ? getLocalIp()
  : 'https://bhagwan-gire-portfolio-server.vercel.app';

console.log('⚡ Portfolio API Base URL:', BASE_URL);
