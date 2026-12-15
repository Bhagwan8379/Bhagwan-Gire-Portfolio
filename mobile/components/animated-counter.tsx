import React, { useEffect, useState } from 'react';
import { Text, TextStyle, StyleProp } from 'react-native';

interface AnimatedCounterProps {
  value: number;
  padZero?: boolean;
  style?: StyleProp<TextStyle>;
  durationMs?: number;
}

/**
 * Smoothly counts from 0 up to the target integer when analytics load.
 */
export function AnimatedCounter({
  value,
  padZero = true,
  style,
  durationMs = 650,
}: AnimatedCounterProps) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const target = Math.max(0, Math.round(value));
    if (target === 0) {
      setDisplay(0);
      return;
    }

    const start = Date.now();
    let rafId: number;

    const tick = () => {
      const elapsed = Date.now() - start;
      const t = Math.min(1, elapsed / durationMs);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(eased * target));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, durationMs]);

  const formatted = padZero ? String(display).padStart(2, '0') : String(display);
  return <Text style={style}>{formatted}</Text>;
}
