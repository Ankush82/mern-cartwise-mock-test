import { useEffect, useState } from "react";

/**
 * Debounces a fast-changing `value`: `debounced` only updates to `value`
 * once `value` has stopped changing for `delay` ms.
 *
 * Requirement: if `value` changes again before the delay elapses, the
 * PENDING timer from the previous change must be cancelled -- only the
 * final value in a burst of changes should ever cause a downstream effect
 * (e.g. a network request) to fire.
 */
export function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const handle = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handle);
  }, [value, delay]);

  return debounced;
}
