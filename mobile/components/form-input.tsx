import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  TextInputProps,
  ViewStyle,
  Pressable,
} from 'react-native';
import Animated, {
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { useAppTheme } from '../theme/useTheme';

interface FormInputProps extends TextInputProps {
  label: string;
  error?: string;
  touched?: boolean;
  containerStyle?: ViewStyle;
  hideLabelOnValue?: boolean;
  icon?: keyof typeof Feather.glyphMap;
}

export const FormInput: React.FC<FormInputProps> = ({
  label,
  error,
  touched,
  value,
  onFocus,
  onBlur,
  style,
  containerStyle,
  hideLabelOnValue,
  icon,
  secureTextEntry,
  ...props
}) => {
  const theme = useAppTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [isSecureVisible, setIsSecureVisible] = useState(false);
  const focusAnim = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    focusAnim.value = withTiming(isFocused || value ? 1 : 0, { duration: 200 });
  }, [isFocused, value, focusAnim]);

  const labelStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          focusAnim.value,
          [0, 1],
          [0, -24],
          Extrapolation.CLAMP
        ),
      },
      {
        scale: interpolate(
          focusAnim.value,
          [0, 1],
          [1, 0.82],
          Extrapolation.CLAMP
        ),
      },
    ],
    color: isFocused ? theme.primary : theme.textMuted,
  }));

  const borderStyle = useAnimatedStyle(() => ({
    borderColor: withTiming(
      error && touched
        ? theme.danger
        : isFocused
        ? theme.primary
        : theme.cardBorder,
      { duration: 200 }
    ),
    backgroundColor: withTiming(
      isFocused
        ? theme.dark
          ? 'rgba(252, 71, 120, 0.06)'
          : '#FFFFFF'
        : theme.dark
        ? 'rgba(255, 255, 255, 0.03)'
        : '#FFFFFF',
      { duration: 200 }
    ),
  }));

  const isMultiline = Boolean(props.multiline);

  return (
    <View style={[styles.container, containerStyle]}>
      <Animated.View
        style={[
          styles.inputWrapper,
          isMultiline && styles.multilineWrapper,
          borderStyle,
        ]}
      >
        {icon ? (
          <Feather
            name={icon}
            size={17}
            color={isFocused ? theme.primary : theme.textMuted}
            style={styles.leftIcon}
          />
        ) : null}

        <View style={styles.fieldArea}>
          {(!hideLabelOnValue || !value) && (
            <Animated.Text
              style={[
                styles.label,
                isMultiline && styles.multilineLabel,
                labelStyle,
              ]}
            >
              {label}
            </Animated.Text>
          )}
          <TextInput
            style={[
              styles.input,
              { color: theme.text },
              hideLabelOnValue || isMultiline ? { paddingTop: 6 } : { paddingTop: 14 },
              style,
            ]}
            onFocus={(e) => {
              setIsFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              onBlur?.(e);
            }}
            value={value}
            secureTextEntry={secureTextEntry && !isSecureVisible}
            placeholderTextColor="transparent"
            keyboardAppearance={theme.dark ? 'dark' : 'light'}
            {...props}
          />
        </View>

        {secureTextEntry ? (
          <Pressable
            onPress={() => setIsSecureVisible((prev) => !prev)}
            hitSlop={10}
            style={styles.eyeBtn}
          >
            <Feather
              name={isSecureVisible ? 'eye-off' : 'eye'}
              size={17}
              color={theme.textMuted}
            />
          </Pressable>
        ) : null}
      </Animated.View>

      {touched && error ? (
        <Animated.Text
          entering={FadeIn.duration(180)}
          style={[styles.errorText, { color: theme.danger }]}
        >
          {error}
        </Animated.Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: '100%',
  },
  inputWrapper: {
    minHeight: 58,
    borderWidth: 1.2,
    borderRadius: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  multilineWrapper: {
    alignItems: 'flex-start',
    paddingVertical: 10,
  },
  leftIcon: {
    marginRight: 12,
  },
  fieldArea: {
    flex: 1,
    justifyContent: 'center',
    position: 'relative',
  },
  label: {
    position: 'absolute',
    left: 0,
    top: 19,
    fontSize: 14,
    fontWeight: '500',
    pointerEvents: 'none',
  },
  multilineLabel: {
    top: 8,
  },
  input: {
    fontSize: 15,
    fontWeight: '500',
    minHeight: 44,
  },
  eyeBtn: {
    paddingLeft: 10,
    paddingVertical: 6,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
    marginLeft: 6,
  },
});
