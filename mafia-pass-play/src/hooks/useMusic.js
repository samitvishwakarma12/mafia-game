import { useCallback, useEffect, useState } from "react";
import {
  getMusicEnabled,
  setMusicEnabled,
  subscribeMusic
} from "../utils/music";

export function useMusic() {
  const [enabled, setEnabled] = useState(() => getMusicEnabled());

  useEffect(() => {
    return subscribeMusic(setEnabled);
  }, []);

  const toggle = useCallback(() => {
    setMusicEnabled(!getMusicEnabled());
  }, []);

  return { enabled, toggle };
}
