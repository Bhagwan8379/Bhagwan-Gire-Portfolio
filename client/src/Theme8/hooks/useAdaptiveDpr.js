import { useCallback, useEffect, useState } from 'react';

/**
 * Detects mobile / low-end devices and manages adaptive DPR + quality tiers
 * so Living Universe stays responsive and targets 60fps across hardware.
 */
export function useAdaptiveDpr() {
  const [isConstrainedDevice, setIsConstrainedDevice] = useState(false);
  const [dpr, setDpr] = useState(1.5);
  const [qualityTier, setQualityTier] = useState('high');

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const evaluateDevice = () => {
      const isNarrow = window.innerWidth < 768;
      const isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
      const lowCores =
        typeof navigator !== 'undefined' &&
        typeof navigator.hardwareConcurrency === 'number' &&
        navigator.hardwareConcurrency <= 4;
      const lowMem =
        typeof navigator !== 'undefined' &&
        typeof navigator.deviceMemory === 'number' &&
        navigator.deviceMemory <= 4;

      const constrained = isNarrow || isCoarse || lowCores || lowMem;
      setIsConstrainedDevice(constrained);

      if (constrained) {
        setDpr(1);
        setQualityTier('low');
      } else {
        setDpr(Math.min(window.devicePixelRatio || 1.5, 1.75));
        setQualityTier('high');
      }
    };

    evaluateDevice();
    window.addEventListener('resize', evaluateDevice, { passive: true });
    return () => window.removeEventListener('resize', evaluateDevice);
  }, []);

  const handleIncline = useCallback(() => {
    if (isConstrainedDevice) return;
    const target =
      typeof window !== 'undefined'
        ? Math.min(window.devicePixelRatio || 1.5, 2)
        : 1.5;
    setDpr(target);
    setQualityTier('high');
  }, [isConstrainedDevice]);

  const handleDecline = useCallback(() => {
    setDpr(1);
    setQualityTier(isConstrainedDevice ? 'low' : 'balanced');
  }, [isConstrainedDevice]);

  return {
    dpr,
    qualityTier,
    isConstrainedDevice,
    handleIncline,
    handleDecline,
  };
}
