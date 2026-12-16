import { useCallback, useEffect, useState } from "react";
import {
  getPreferences,
  subscribePreferences,
  updatePreferences
} from "../utils/preferences";

export function usePreferences() {
  const [prefs, setPrefs] = useState(() => getPreferences());

  useEffect(() => {
    return subscribePreferences(setPrefs);
  }, []);

  const setWebsiteStyle = useCallback((websiteStyle) => {
    updatePreferences({ websiteStyle });
  }, []);

  const setHudStyle = useCallback((hudStyle) => {
    updatePreferences({ hudStyle });
  }, []);

  return {
    ...prefs,
    setWebsiteStyle,
    setHudStyle
  };
}
