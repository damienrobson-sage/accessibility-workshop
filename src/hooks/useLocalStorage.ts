import { useState, useEffect, useCallback } from "react";
import { updateLocalStorage } from "./localStorageTransaction";

const STORAGE_SYNC_EVENT = "local-storage-sync";

function readValue<T>(key: string, initialValue: T): T {
  if (typeof window === "undefined") return initialValue;
  try {
    const item = window.localStorage.getItem(key);
    return item === null ? initialValue : (JSON.parse(item) as T) ?? initialValue;
  } catch (error) {
    console.warn(`Error reading localStorage key "${key}":`, error);
    return initialValue;
  }
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState(() => readValue(key, initialValue));

  const setValue = useCallback(
    async (value: T | ((prev: T) => T)) => {
      try {
        await updateLocalStorage(key, initialValue, value);
        window.dispatchEvent(new CustomEvent(STORAGE_SYNC_EVENT, { detail: { key } }));
        return true;
      } catch (error) {
        console.warn(`Error setting localStorage key "${key}":`, error);
        return false;
      }
    },
    [initialValue, key],
  );

  useEffect(() => {
    const refresh = () => setStoredValue(readValue(key, initialValue));
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === key || event.key === null) refresh();
    };
    const handleCustomSync = (event: Event) => {
      if ((event as CustomEvent<{ key: string }>).detail?.key === key) refresh();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener(STORAGE_SYNC_EVENT, handleCustomSync);
    refresh();
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener(STORAGE_SYNC_EVENT, handleCustomSync);
    };
  }, [initialValue, key]);

  return [storedValue, setValue] as const;
}
