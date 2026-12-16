import { useCallback, useEffect, useState } from "react";
import {
  getHapticsEnabled,
  isHapticsSupported,
  setHapticsEnabled,
  subscribeHaptics,
  triggerHaptic
} from "../utils/haptics";

export function useHaptics() {
  const [enabled, setEnabled] = useState(() => getHapticsEnabled());

  useEffect(() => {
    return subscribeHaptics(setEnabled);
  }, []);

  const toggle = useCallback(() => {
    setHapticsEnabled(!getHapticsEnabled());
  }, []);

  const haptic = useCallback((type = "tap") => {
    return triggerHaptic(type);
  }, []);

  return {
    enabled,
    supported: isHapticsSupported(),
    toggle,
    haptic
  };
}
