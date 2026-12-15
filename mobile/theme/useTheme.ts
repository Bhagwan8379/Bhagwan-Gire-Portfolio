import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';

export interface ThemeTokens {
  dark: boolean;
  background: string;
  surface: string;
  card: string;
  cardBorder: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryDeep: string;
  primaryGlow: string;
  secondary: string;
  accent: string;
  success: string;
  danger: string;
  warning: string;
  divider: string;
  shadow: string;
  placeholderText: string;
  spotlightBg: string;
  spotlightText: string;
  spotlightMuted: string;
}

export const darkTheme: ThemeTokens = {
  dark: true,
  background: '#0E0F13',
  surface: '#16181F',
  card: 'rgba(24, 26, 34, 0.86)',
  cardBorder: 'rgba(255, 255, 255, 0.09)',
  text: '#FAFAFA',
  textSecondary: '#D4D4D8',
  textMuted: 'rgba(255, 255, 255, 0.56)',
  primary: '#FC4778',
  primaryDeep: '#E5484D',
  primaryGlow: 'rgba(252, 71, 120, 0.14)',
  secondary: '#A78BFA',
  accent: '#FF8F6B',
  success: '#10B981',
  danger: '#EF4444',
  warning: '#F59E0B',
  divider: 'rgba(255, 255, 255, 0.08)',
  shadow: 'rgba(0, 0, 0, 0.45)',
  placeholderText: 'rgba(255, 255, 255, 0.38)',
  spotlightBg: '#181A22',
  spotlightText: '#FAFAFA',
  spotlightMuted: 'rgba(255, 255, 255, 0.6)',
};

export const lightTheme: ThemeTokens = {
  dark: false,
  background: '#F1F1F1',
  surface: '#FFFFFF',
  card: '#FAFAFA',
  cardBorder: 'rgba(43, 43, 43, 0.11)',
  text: '#141414',
  textSecondary: '#2B2B2B',
  textMuted: 'rgba(43, 43, 43, 0.58)',
  primary: '#FC4778',
  primaryDeep: '#E5484D',
  primaryGlow: 'rgba(252, 71, 120, 0.1)',
  secondary: '#2B2B2B',
  accent: '#E5484D',
  success: '#059669',
  danger: '#DC2626',
  warning: '#D97706',
  divider: 'rgba(43, 43, 43, 0.1)',
  shadow: 'rgba(0, 0, 0, 0.07)',
  placeholderText: 'rgba(43, 43, 43, 0.42)',
  spotlightBg: '#141518',
  spotlightText: '#FFFFFF',
  spotlightMuted: 'rgba(255, 255, 255, 0.62)',
};

export function useAppTheme(): ThemeTokens {
  const isDarkMode = useSelector((state: RootState) => state.auth.isDarkMode !== false);
  return isDarkMode ? darkTheme : lightTheme;
}
