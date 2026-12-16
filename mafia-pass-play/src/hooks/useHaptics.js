import { useCallback, useEffect, useState } from "react";
import {
  getHapticsEnabled,
  getVibrationEnabled,
  isHapticsSupported,
  setHapticsEnabled,
  setVibrationEnabled,
  subscribeHaptics,
  triggerHaptic
} from "../utils/haptics";

export function useHaptics() {
  const [enabled, setEnabled] = useState(() => getHapticsEnabled());
  const [vibrationEnabled, setVibrationState] = useState(() => getVibrationEnabled());

  useEffect(() => {
    return subscribeHaptics((nextHaptics) => {
      setEnabled(nextHaptics);
      setVibrationState(getVibrationEnabled());
    });
  }, []);

  const toggle = useCallback(() => {
    setHapticsEnabled(!getHapticsEnabled());
  }, []);

  const toggleVibration = useCallback(() => {
    const next = setVibrationEnabled(!getVibrationEnabled());
    setVibrationState(next);
  }, []);

  const haptic = useCallback((type = "tap") => {
    return triggerHaptic(type);
  }, []);

  return {
    enabled,
    vibrationEnabled,
    supported: isHapticsSupported(),
    toggle,
    toggleVibration,
    haptic
  };
}
