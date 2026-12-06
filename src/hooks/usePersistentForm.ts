import { useCallback, useEffect, useRef, useState } from 'react';

function readDraft<T>(storageKey: string): T | null {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function usePersistentForm<T extends Record<string, unknown>>(
  formKey: string,
  defaultValues: T,
  userId?: string
) {
  const storageKey = `ck_draft_${userId || 'guest'}_${formKey}`;
  const defaultsRef = useRef(defaultValues);
  defaultsRef.current = defaultValues;

  const [values, setValues] = useState<T>(() => {
    const saved = readDraft<T>(storageKey);
    return saved ? { ...defaultValues, ...saved } : defaultValues;
  });

  const [restoredFromDraft, setRestoredFromDraft] = useState<boolean>(() => {
    return readDraft<T>(storageKey) !== null;
  });

  // Reload draft if the active user/storageKey changes
  const prevKeyRef = useRef(storageKey);
  useEffect(() => {
    if (prevKeyRef.current !== storageKey) {
      prevKeyRef.current = storageKey;
      const saved = readDraft<T>(storageKey);
      if (saved) {
        setValues({ ...defaultsRef.current, ...saved });
        setRestoredFromDraft(true);
      } else {
        setValues(defaultsRef.current);
        setRestoredFromDraft(false);
      }
    }
  }, [storageKey]);

  const persistValues = useCallback(
    (next: T) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Handle QuotaExceededError gracefully (e.g., strip oversized data URLs)
        try {
          const compact = { ...next } as Record<string, unknown>;
          for (const [k, v] of Object.entries(compact)) {
            if (typeof v === 'string' && v.startsWith('data:') && v.length > 50_000) {
              compact[k] = '';
            }
          }
          localStorage.setItem(storageKey, JSON.stringify(compact));
        } catch {
          // Ignore if storage is completely unavailable
        }
      }
    },
    [storageKey]
  );

  const setField = useCallback(
    <K extends keyof T>(field: K, value: T[K]) => {
      setValues((prev) => {
        const next = { ...prev, [field]: value };
        persistValues(next);
        return next;
      });
    },
    [persistValues]
  );

  const setAllFields = useCallback(
    (updater: (prev: T) => T) => {
      setValues((prev) => {
        const next = updater(prev);
        persistValues(next);
        return next;
      });
    },
    [persistValues]
  );

  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
    setValues(defaultsRef.current);
    setRestoredFromDraft(false);
  }, [storageKey]);

  return {
    values,
    setField,
    setAllFields,
    clearDraft,
    restoredFromDraft,
  };
}
