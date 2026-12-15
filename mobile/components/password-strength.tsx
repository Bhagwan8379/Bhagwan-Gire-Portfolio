import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAppTheme } from '../theme/useTheme';

interface PasswordStrengthProps {
  password: string;
}

export function isStrongPasswordValue(password: string): boolean {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

/**
 * Live password requirements indicator matching backend validator.isStrongPassword.
 */
export function PasswordStrength({ password }: PasswordStrengthProps) {
  const theme = useAppTheme();

  const rules = [
    { label: '8+ chars', met: password.length >= 8 },
    { label: 'A-Z', met: /[A-Z]/.test(password) },
    { label: 'a-z', met: /[a-z]/.test(password) },
    { label: '0-9', met: /[0-9]/.test(password) },
    { label: 'Symbol', met: /[^A-Za-z0-9]/.test(password) },
  ];

  return (
    <View style={styles.row}>
      {rules.map((rule) => (
        <View
          key={rule.label}
          style={[
            styles.chip,
            {
              backgroundColor: rule.met
                ? theme.dark
                  ? 'rgba(16, 185, 129, 0.16)'
                  : 'rgba(5, 150, 105, 0.1)'
                : theme.dark
                ? 'rgba(255, 255, 255, 0.04)'
                : '#FFFFFF',
              borderColor: rule.met ? theme.success : theme.cardBorder,
            },
          ]}
        >
          <Feather
            name={rule.met ? 'check' : 'circle'}
            size={10}
            color={rule.met ? theme.success : theme.textMuted}
          />
          <Text
            style={[
              styles.chipText,
              { color: rule.met ? theme.success : theme.textMuted },
            ]}
          >
            {rule.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 14,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
});
