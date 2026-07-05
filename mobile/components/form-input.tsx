import React, { useState, useEffect } from 'react';
import { StyleSheet, View, TextInput, Text, TextInputProps, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { useAppTheme } from '../theme/useTheme';

interface FormInputProps extends TextInputProps {
  label: string;
  error?: string;
  touched?: boolean;
  containerStyle?: ViewStyle;
  hideLabelOnValue?: boolean;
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
  ...props
}) => {
  const theme = useAppTheme();
  const [isFocused, setIsFocused] = useState(false);
  const focusAnim = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    focusAnim.value = withTiming(isFocused || value ? 1 : 0, { duration: 200 });
  }, [isFocused, value]);

  const labelStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: interpolate(
            focusAnim.value,
            [0, 1],
            [0, -30],
            Extrapolate.CLAMP
          ),
        },
        {
          translateX: interpolate(
            focusAnim.value,
            [0, 1],
            [0, -4],
            Extrapolate.CLAMP
          ),
        },
        {
          scale: interpolate(
            focusAnim.value,
            [0, 1],
            [1, 0.85],
            Extrapolate.CLAMP
          ),
        },
      ],
      color: focusAnim.value === 1 
        ? theme.primary 
        : theme.textMuted,
    };
  });

  const borderStyle = useAnimatedStyle(() => {
    return {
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
          ? theme.primaryGlow 
          : (theme.dark ? 'rgba(255, 255, 255, 0.01)' : 'rgba(139, 92, 246, 0.02)'),
        { duration: 200 }
      ),
    };
  });

  return (
    <View style={[styles.container, containerStyle]}>
      <Animated.View style={[styles.inputWrapper, borderStyle]}>
        {(!hideLabelOnValue || !value) && (
          <Animated.Text style={[styles.label, labelStyle]}>
            {label}
          </Animated.Text>
        )}
        <TextInput
          style={[
            styles.input,
            { color: theme.text },
            hideLabelOnValue ? { paddingTop: 0 } : { paddingTop: 10 },
            style
          ]}
          onFocus={(e) => {
            setIsFocused(true);
            onFocus && onFocus(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur && onBlur(e);
          }}
          value={value}
          placeholderTextColor="transparent" // Done via floating label
          keyboardAppearance={theme.dark ? 'dark' : 'light'}
          {...props}
        />
      </Animated.View>
      {touched && error && <Text style={[styles.errorText, { color: theme.danger }]}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: '100%',
  },
  inputWrapper: {
    height: 58,
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
    position: 'relative',
  },
  label: {
    position: 'absolute',
    left: 16,
    top: 20,
    fontSize: 15,
    fontWeight: '500',
    pointerEvents: 'none',
  },
  input: {
    fontSize: 16,
    fontWeight: '500',
    height: '100%',
  },
  errorText: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 6,
    marginLeft: 6,
  },
});
