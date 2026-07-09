import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDebouncedValue } from "../hooks/useDebouncedValue";

describe("useDebouncedValue", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("keeps the initial value immediately", () => {
    const { result } = renderHook(() => useDebouncedValue("a", 300));
    expect(result.current).toBe("a");
  });

  it("updates after the delay elapses with no further changes", () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 300), {
      initialProps: { value: "a" },
    });

    rerender({ value: "z" });
    act(() => vi.advanceTimersByTime(300));
    expect(result.current).toBe("z");
  });

  it("cancels the previous pending timer when value changes again before it fires", () => {
    const clearSpy = vi.spyOn(globalThis, "clearTimeout");
    const { rerender } = renderHook(({ value }) => useDebouncedValue(value, 300), {
      initialProps: { value: "a" },
    });

    rerender({ value: "ab" });

    // Changing `value` again before the first timer's delay has elapsed
    // must cancel that pending timer -- otherwise it's still "live" and
    // will apply a value that was already superseded.
    expect(clearSpy).toHaveBeenCalled();
  });

  it("does not apply an intermediate value once it has been superseded", () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 300), {
      initialProps: { value: "a" },
    });

    rerender({ value: "ab" });
    act(() => vi.advanceTimersByTime(150)); // halfway through "ab"'s delay
    rerender({ value: "abc" });
    act(() => vi.advanceTimersByTime(150)); // "ab"'s original 300ms mark passes here

    // "ab" was superseded by "abc" before its own timer could fire, so it
    // must never be applied -- not even transiently.
    expect(result.current).not.toBe("ab");

    act(() => vi.advanceTimersByTime(150)); // "abc"'s delay elapses
    expect(result.current).toBe("abc");
  });
});
