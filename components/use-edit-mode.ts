"use client";

import { useCallback, useEffect, useState } from "react";

export function useEditMode() {
  const [edit, setEdit] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(() => {
    fetch("/api/auth/status")
      .then((r) => r.json())
      .then((d: { edit?: boolean }) => setEdit(!!d.edit))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { edit, loaded, refresh };
}
