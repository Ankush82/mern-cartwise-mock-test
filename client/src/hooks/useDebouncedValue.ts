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

    // BUG: no cleanup. Every keystroke schedules another timer, but the
    // previous timer is never cancelled, so a burst of N rapid changes
    // fires N separate updates instead of one -- defeating the point of
    // debouncing (each intermediate keystroke value gets applied in turn,
    // and anything downstream that reacts to `debounced` -- e.g. a fetch --
    // fires once per keystroke instead of once after typing settles).
  }, [value, delay]);

  return debounced;
}
