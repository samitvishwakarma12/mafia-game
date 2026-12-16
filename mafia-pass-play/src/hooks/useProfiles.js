import { useCallback, useEffect, useState } from "react";
import {
  deleteProfile,
  getProfiles,
  saveProfile,
  subscribeProfiles
} from "../utils/profiles";

export function useProfiles() {
  const [profiles, setProfiles] = useState(() => getProfiles());

  useEffect(() => {
    return subscribeProfiles(setProfiles);
  }, []);

  const upsertProfile = useCallback((profile) => {
    return saveProfile(profile);
  }, []);

  const removeProfile = useCallback((id) => {
    return deleteProfile(id);
  }, []);

  return {
    profiles,
    upsertProfile,
    removeProfile
  };
}
