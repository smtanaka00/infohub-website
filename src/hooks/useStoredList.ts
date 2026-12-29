"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const STORAGE_EVENT = "infohub-university-storage";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

/**
 * localStorage-backed list with same-tab and cross-tab synchronisation.
 * `fallback` must be a stable reference (module-level constant).
 *
 * `isValid` guards against stale or tampered values whose JSON parses but has
 * the wrong shape (for example an old storage format), so consumers always
 * receive a usable list instead of crashing on `.find()`/`.includes()`.
 */
export function useStoredList<T>(
  key: string,
  fallback: T,
  isValid?: (value: unknown) => value is T
): readonly [T, (updater: T | ((previous: T) => T)) => void] {
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return window.localStorage.getItem(key) ?? "";
      } catch {
        return "";
      }
    },
    () => ""
  );

  const value = useMemo(() => {
    if (!raw) return fallback;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (isValid && !isValid(parsed)) return fallback;
      return parsed as T;
    } catch {
      return fallback;
    }
  }, [raw, fallback, isValid]);

  const setValue = useCallback(
    (updater: T | ((previous: T) => T)) => {
      const next =
        typeof updater === "function"
          ? (updater as (previous: T) => T)(value)
          : updater;

      try {
        window.localStorage.setItem(key, JSON.stringify(next));
        window.dispatchEvent(new Event(STORAGE_EVENT));
      } catch {
        // Private/locked-down browsers: keep the in-memory value usable.
      }
    },
    [key, value]
  );

  return [value, setValue] as const;
}
