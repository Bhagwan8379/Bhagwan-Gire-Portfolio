import React from 'react';
import { StyleSheet, View, ActivityIndicator, Text } from 'react-native';
import { useAppTheme } from '../theme/useTheme';
import { StudioBackground } from '../components/studio-background';
import { StudioCrest } from '../components/studio-crest';

export default function IndexGate() {
  const theme = useAppTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StudioBackground />
      <StudioCrest size={78} />
      <Text style={[styles.label, { color: theme.textMuted }]}>LOADING STUDIO</Text>
      <ActivityIndicator size="small" color={theme.primary} style={{ marginTop: 14 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    marginTop: 18,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2.2,
  },
});
