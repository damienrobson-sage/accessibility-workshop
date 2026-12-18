import { useEffect, useRef } from "react";

interface UseDocumentTitleOptions {
  restoreOnUnmount?: boolean;
}

export function useDocumentTitle(
  title: string,
  options: UseDocumentTitleOptions = {},
): void {
  const { restoreOnUnmount = false } = options;
  const previousTitleRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof document === "undefined") return;

    if (previousTitleRef.current === null) {
      previousTitleRef.current = document.title;
    }
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;

    document.title = title;
  }, [title]);

  useEffect(() => {
    if (!restoreOnUnmount || typeof document === "undefined") return;

    return () => {
      if (previousTitleRef.current !== null) {
        document.title = previousTitleRef.current;
      }
    };
  }, [restoreOnUnmount]);
}
