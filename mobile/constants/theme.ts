import { Platform } from 'react-native';

const tintColorLight = '#FC4778';
const tintColorDark = '#FC4778';

export const Colors = {
  light: {
    text: '#141414',
    background: '#F1F1F1',
    tint: tintColorLight,
    icon: '#525252',
    tabIconDefault: '#666666',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#FAFAFA',
    background: '#0E0F13',
    tint: tintColorDark,
    icon: '#9CA3AF',
    tabIconDefault: '#9CA3AF',
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "'Instrument Sans', Inter, system-ui, -apple-system, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'Outfit', 'SF Pro Rounded', sans-serif",
    mono: "'Space Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  },
});
