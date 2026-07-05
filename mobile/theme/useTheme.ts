import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';

export interface ThemeTokens {
  dark: boolean;
  background: string;
  card: string;
  cardBorder: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryGlow: string;
  secondary: string;
  accent: string;
  success: string;
  danger: string;
  divider: string;
  shadow: string;
  placeholderText: string;
}

export const darkTheme: ThemeTokens = {
  dark: true,
  background: '#090816', // Deep obsidian violet space
  card: 'rgba(18, 15, 38, 0.65)', // Semi-transparent glassmorphic card
  cardBorder: 'rgba(139, 92, 246, 0.16)', // Neon violet glow border
  text: '#FFFFFF',
  textMuted: 'rgba(255, 255, 255, 0.45)',
  primary: '#8B5CF6', // Vibrant violet
  primaryGlow: 'rgba(139, 92, 246, 0.12)',
  secondary: '#6366F1', // Indigo
  accent: '#A78BFA', // Light purple
  success: '#10B981', // Emerald green
  danger: '#EF4444', // Coral red
  divider: 'rgba(255, 255, 255, 0.08)',
  shadow: 'rgba(0, 0, 0, 0.4)',
  placeholderText: 'rgba(255, 255, 255, 0.35)',
};

export const lightTheme: ThemeTokens = {
  dark: false,
  background: '#F3F4F6', // Clean light gray background
  card: '#FFFFFF', // Solid pure white card
  cardBorder: 'rgba(139, 92, 246, 0.12)', // Subtle purple border edge
  text: '#0F0E17',
  textMuted: 'rgba(15, 14, 23, 0.5)',
  primary: '#7C3AED', // Deeper violet for legibility
  primaryGlow: 'rgba(124, 58, 237, 0.06)',
  secondary: '#4F46E5', // Rich indigo
  accent: '#6D28D9', // Deep purple
  success: '#059669', // Deep emerald
  danger: '#DC2626', // Rich red
  divider: 'rgba(0, 0, 0, 0.06)',
  shadow: 'rgba(139, 92, 246, 0.06)',
  placeholderText: 'rgba(15, 14, 23, 0.35)',
};

export function useAppTheme(): ThemeTokens {
  const isDarkMode = useSelector((state: RootState) => state.auth.isDarkMode !== false);
  return isDarkMode ? darkTheme : lightTheme;
}
