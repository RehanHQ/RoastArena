"use client";

import { useCallback } from "react";

export function useSoundHooks() {
  const trigger = useCallback((name: "hit" | "crowd" | "win" | "boo") => {
    window.dispatchEvent(new CustomEvent("roast-arena:sound", { detail: { name } }));
  }, []);

  return { trigger };
}
